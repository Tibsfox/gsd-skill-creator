use std::collections::HashMap;
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};

use tauri::{AppHandle, Emitter, Manager};
use tokio::sync::mpsc;

use super::session::{ClaudeSessionManager, ClaudeStatus};

/// Status change event emitted to webview.
#[derive(serde::Serialize, Clone)]
pub struct ClaudeStatusEvent {
    pub id: String,
    pub status: ClaudeStatus,
    pub timestamp: u64,
}

/// Start a background monitor that polls Claude session status.
///
/// Checks at `poll_interval_ms` intervals if tmux windows for tracked
/// sessions still exist. Emits "claude:status" events when status changes.
///
/// Returns a shutdown sender. Dropping it or sending () stops the monitor.
pub fn start_monitor(app_handle: AppHandle, poll_interval_ms: u64) -> mpsc::Sender<()> {
    let (shutdown_tx, mut shutdown_rx) = mpsc::channel::<()>(1);

    tauri::async_runtime::spawn(async move {
        let interval = tokio::time::Duration::from_millis(poll_interval_ms);
        loop {
            tokio::select! {
                _ = shutdown_rx.recv() => break,
                _ = tokio::time::sleep(interval) => {
                    check_sessions(&app_handle);
                }
            }
        }
    });

    shutdown_tx
}

/// The tmux session that holds the Claude windows (see `commands::claude`).
const TMUX_SESSION: &str = "gsd";

/// Windows of the `gsd` tmux session, by name, with tmux's last-activity
/// time for each (Unix seconds; `None` when tmux did not report one).
///
/// Claude sessions are windows (`new-window -t gsd -n claude-<ms>`), and a
/// window name is not a valid target for `has-session`, which resolves
/// session names only. So the window set is read from `list-windows` and
/// matched exactly. Returns `None` when the listing fails (no tmux server,
/// no `gsd` session, or a ProcessContext denial): every window is then gone.
fn list_gsd_windows() -> Option<HashMap<String, Option<u64>>> {
    let argv = [
        "list-windows",
        "-t",
        TMUX_SESSION,
        "-F",
        "#{window_name}\t#{window_activity}",
    ];
    crate::security::process_context::ensure_process_allowed(
        "claude/check_sessions",
        crate::security::process_context::ProcessOp::Output,
        "tmux",
        &argv,
    )
    .ok()?;
    let output = std::process::Command::new("tmux")
        .args(argv)
        .output()
        .ok()?;
    if !output.status.success() {
        return None;
    }
    Some(parse_window_list(&String::from_utf8_lossy(&output.stdout)))
}

/// Parse `list-windows -F '#{window_name}\t#{window_activity}'` output.
fn parse_window_list(stdout: &str) -> HashMap<String, Option<u64>> {
    stdout
        .lines()
        .filter(|line| !line.is_empty())
        .map(|line| match line.rsplit_once('\t') {
            Some((name, activity)) => (name.to_string(), activity.trim().parse::<u64>().ok()),
            None => (line.to_string(), None),
        })
        .collect()
}

/// Check all tracked sessions for status changes.
fn check_sessions(app_handle: &AppHandle) {
    let state = app_handle.try_state::<Mutex<ClaudeSessionManager>>();
    let Some(state) = state else { return };
    let mut mgr = match state.lock() {
        Ok(m) => m,
        Err(_) => return,
    };

    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs();

    // One listing of the gsd session's windows per poll. Detector shape: a
    // failed listing or a ProcessContext denial fails closed to "window
    // gone"; the audit record carries the denial signal.
    let windows = list_gsd_windows().unwrap_or_default();

    // Collect session IDs to check
    let session_ids: Vec<String> = mgr.sessions.keys().cloned().collect();

    for id in session_ids {
        let Some(session) = mgr.sessions.get(&id) else {
            continue;
        };
        let tmux_window = session.tmux_window.clone();

        let window_exists = windows.contains_key(&tmux_window);

        // Feed tmux's last-activity time for the window (output in any of
        // its panes) into the session, so Active/Paused reflect real output.
        if let Some(Some(activity)) = windows.get(&tmux_window) {
            mgr.update_activity(&id, *activity);
        }

        let Some(session) = mgr.sessions.get(&id) else {
            continue;
        };
        let old_status = session.status.clone();

        let new_status = if !window_exists {
            ClaudeStatus::Stopped
        } else {
            // Check activity: if last_activity is within 5 seconds, Active
            // If within 30 seconds, Paused
            // Otherwise, Idle
            let elapsed = now.saturating_sub(session.last_activity);
            if elapsed < 5 {
                ClaudeStatus::Active
            } else if elapsed < 30 {
                ClaudeStatus::Paused
            } else {
                ClaudeStatus::Idle
            }
        };

        if new_status != old_status {
            if let Some(s) = mgr.sessions.get_mut(&id) {
                s.status = new_status.clone();
            }
            let _ = app_handle.emit(
                "claude:status",
                ClaudeStatusEvent {
                    id: id.clone(),
                    status: new_status,
                    timestamp: now,
                },
            );
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_claude_status_event_serialization() {
        let event = ClaudeStatusEvent {
            id: "claude-123".into(),
            status: ClaudeStatus::Active,
            timestamp: 1707900000,
        };
        let json = serde_json::to_string(&event).unwrap();
        assert!(json.contains("\"active\""));
        assert!(json.contains("claude-123"));
        assert!(json.contains("1707900000"));
    }

    #[test]
    fn test_parse_window_list() {
        let windows = parse_window_list("main\t1707900000\nclaude-123\t1707900042\nodd name\t\n");
        assert_eq!(windows.get("claude-123"), Some(&Some(1707900042)));
        assert_eq!(windows.get("main"), Some(&Some(1707900000)));
        assert_eq!(windows.get("odd name"), Some(&None));
        // A window name is matched exactly, never as a prefix.
        assert!(!windows.contains_key("claude-12"));
        assert!(parse_window_list("").is_empty());
    }

    #[test]
    fn test_status_thresholds() {
        // Verify the status threshold logic:
        // < 5s = Active, 5-29s = Paused, >= 30s = Idle
        let now = 1000u64;

        // Active: last activity 3 seconds ago
        let elapsed = now.saturating_sub(997);
        assert_eq!(elapsed, 3);
        assert!(elapsed < 5); // Active

        // Paused: last activity 15 seconds ago
        let elapsed = now.saturating_sub(985);
        assert_eq!(elapsed, 15);
        assert!((5..30).contains(&elapsed)); // Paused

        // Idle: last activity 60 seconds ago
        let elapsed = now.saturating_sub(940);
        assert_eq!(elapsed, 60);
        assert!(elapsed >= 30); // Idle
    }
}
