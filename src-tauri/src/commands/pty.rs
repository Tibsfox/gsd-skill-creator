use std::io::Read;
use std::sync::Mutex;

use portable_pty::{native_pty_system, CommandBuilder, PtySize};
use tauri::ipc::Channel;
use tokio::sync::mpsc;

use crate::pty::flow::split_utf8_safe;
use crate::pty::manager::PtyManager;
use crate::pty::session::PtySession;

/// Webview-controllable shell basenames. The PTY is interactive — once a
/// shell is running the user types anything anyway — so the only thing
/// worth gating is the binary that gets spawned. An untrusted webview
/// without this gate could call pty_open with `shell = "/bin/rm"` +
/// `args = ["-rf", "/"]` and never need a single keystroke.
const ALLOWED_SHELLS: &[&str] = &[
    "bash",
    "sh",
    "zsh",
    "fish",
    "dash",
    "ksh",
    "tcsh",
    "csh",
    "cmd.exe",
    "powershell.exe",
    "pwsh.exe",
    "pwsh",
];

fn shell_allowed(shell_path: &str) -> bool {
    // Split on both POSIX `/` and Windows `\` so that the basename check
    // works regardless of which platform we're compiled for.
    let basename = shell_path.rsplit(['/', '\\']).next().unwrap_or(shell_path);
    if basename.is_empty() {
        return false;
    }
    let lowered = basename.to_ascii_lowercase();
    ALLOWED_SHELLS.iter().any(|s| *s == lowered)
}

/// The spawn gate for `pty_open`: an allowlisted shell, or the one tmux
/// command `tmux_ensure_session` hands the frontend.
///
/// tmux is not in `ALLOWED_SHELLS` because `shell_allowed` ignores args and
/// tmux runs any command it is given (`tmux new -- <cmd>`). It is admitted
/// only as the bare name `tmux` (resolved on PATH, as `attach_command`
/// returns it) with args exactly `attach-session -t <name>`, where the name
/// passes `valid_session_name`.
fn spawn_allowed(shell_path: &str, args: Option<&[String]>) -> bool {
    if shell_allowed(shell_path) {
        return true;
    }
    match args {
        Some([sub, flag, name]) => {
            shell_path == "tmux"
                && sub == "attach-session"
                && flag == "-t"
                && crate::tmux::session::valid_session_name(name)
        }
        _ => false,
    }
}

/// Spawn a shell process inside a PTY and stream output via `on_data` channel.
///
/// The reader runs on `tokio::task::spawn_blocking` because portable-pty's
/// `read()` is blocking I/O. Flow control is handled via an mpsc channel:
/// sending `true` pauses reads, `false` resumes.
///
/// Environment variables TERM=xterm-256color and COLORTERM=truecolor are set
/// on the spawned command to enable full color and terminal capability support.
#[tauri::command]
pub async fn pty_open(
    state: tauri::State<'_, Mutex<PtyManager>>,
    id: String,
    shell: Option<String>,
    args: Option<Vec<String>>,
    cols: u16,
    rows: u16,
    on_data: Channel<Vec<u8>>,
) -> Result<(), String> {
    let pty_system = native_pty_system();
    let pair = pty_system
        .openpty(PtySize {
            rows,
            cols,
            pixel_width: 0,
            pixel_height: 0,
        })
        .map_err(|e| e.to_string())?;

    // v1.49.7 (PR #24 @PatrickRobotham): cross-platform shell fallback.
    // Windows: %COMSPEC% / cmd.exe; Unix: $SHELL / /bin/bash.
    let shell_path = shell.unwrap_or_else(|| {
        if cfg!(windows) {
            std::env::var("COMSPEC").unwrap_or_else(|_| "cmd.exe".into())
        } else {
            std::env::var("SHELL").unwrap_or_else(|_| "/bin/bash".into())
        }
    });
    if !spawn_allowed(&shell_path, args.as_deref()) {
        return Err(format!(
            "shell '{}' not in pty_open allowlist (bash, sh, zsh, fish, dash, ksh, tcsh, csh, cmd.exe, powershell.exe, pwsh, pwsh.exe, or tmux attach-session -t <name>)",
            shell_path,
        ));
    }
    // Second gate behind shell_allowed: the static allowlist screens the
    // shell NAME; the chokepoint audits the actual spawn with its argv.
    let extra_refs: Vec<&str> = args
        .as_ref()
        .map(|v| v.iter().map(|a| a.as_str()).collect())
        .unwrap_or_default();
    crate::security::process_context::ensure_process_allowed(
        "commands/pty_open",
        crate::security::process_context::ProcessOp::Spawn,
        &shell_path,
        &extra_refs,
    )
    .map_err(|e| e.to_string())?;
    let mut cmd = CommandBuilder::new(&shell_path);
    if let Some(ref extra_args) = args {
        for a in extra_args {
            cmd.arg(a);
        }
    }
    cmd.env("TERM", "xterm-256color");
    cmd.env("COLORTERM", "truecolor");

    let child = pair.slave.spawn_command(cmd).map_err(|e| e.to_string())?;
    // Drop the slave immediately after spawning -- it is not needed after this point.
    drop(pair.slave);

    let mut reader = pair.master.try_clone_reader().map_err(|e| e.to_string())?;
    let writer = pair.master.take_writer().map_err(|e| e.to_string())?;

    // Flow control channel: true = pause, false = resume
    let (flow_tx, mut flow_rx) = mpsc::channel::<bool>(16);

    // Spawn blocking reader thread for PTY output
    tokio::task::spawn_blocking(move || {
        let mut buf = [0u8; 4096];
        let mut remainder: Vec<u8> = Vec::new();
        let mut paused = false;

        loop {
            // Check flow control (non-blocking drain)
            while let Ok(should_pause) = flow_rx.try_recv() {
                paused = should_pause;
            }

            if paused {
                // Block until resume signal
                if let Some(should_pause) = flow_rx.blocking_recv() {
                    paused = should_pause;
                    if paused {
                        continue;
                    }
                } else {
                    break; // Channel closed
                }
            }

            match reader.read(&mut buf) {
                Ok(0) => break, // EOF -- process exited
                Ok(n) => {
                    // Prepend any remainder from the previous iteration
                    let data = if remainder.is_empty() {
                        &buf[..n]
                    } else {
                        remainder.extend_from_slice(&buf[..n]);
                        remainder.as_slice()
                    };

                    let (valid, rest) = split_utf8_safe(data);

                    if !valid.is_empty() && on_data.send(valid.to_vec()).is_err() {
                        break; // Channel closed (webview disconnected)
                    }

                    // Store remainder for next iteration
                    if rest.is_empty() {
                        remainder.clear();
                    } else {
                        let rest_owned = rest.to_vec();
                        remainder.clear();
                        remainder = rest_owned;
                    }
                }
                Err(_) => break, // Read error -- PTY closed
            }
        }
    });

    let session = PtySession {
        writer,
        child,
        master: pair.master,
        flow_tx,
    };

    let mut mgr = state.lock().map_err(|e| e.to_string())?;
    mgr.insert(id, session);

    Ok(())
}

/// Write user input (keystrokes) to the PTY.
#[tauri::command]
pub fn pty_write(
    state: tauri::State<'_, Mutex<PtyManager>>,
    id: String,
    data: String,
) -> Result<(), String> {
    let mut mgr = state.lock().map_err(|e| e.to_string())?;
    let session = mgr
        .get_mut(&id)
        .ok_or_else(|| format!("PTY session '{}' not found", id))?;
    session
        .write_input(data.as_bytes())
        .map_err(|e| e.to_string())
}

/// Resize the PTY to the given dimensions.
#[tauri::command]
pub fn pty_resize(
    state: tauri::State<'_, Mutex<PtyManager>>,
    id: String,
    cols: u16,
    rows: u16,
) -> Result<(), String> {
    let mgr = state.lock().map_err(|e| e.to_string())?;
    let session = mgr
        .get(&id)
        .ok_or_else(|| format!("PTY session '{}' not found", id))?;
    session.resize(cols, rows)
}

/// Pause PTY output by sending a pause signal to the reader thread.
///
/// The flow_tx sender is cloned under a short-lived Mutex lock, then the
/// async send happens outside the lock to avoid holding it across `.await`.
#[tauri::command]
pub async fn pty_pause(
    state: tauri::State<'_, Mutex<PtyManager>>,
    id: String,
) -> Result<(), String> {
    let flow_tx = {
        let mgr = state.lock().map_err(|e| e.to_string())?;
        let session = mgr
            .get(&id)
            .ok_or_else(|| format!("PTY session '{}' not found", id))?;
        session.flow_tx.clone()
    };
    flow_tx.send(true).await.map_err(|e| e.to_string())
}

/// Resume PTY output by sending a resume signal to the reader thread.
///
/// Same short-lock pattern as `pty_pause`.
#[tauri::command]
pub async fn pty_resume(
    state: tauri::State<'_, Mutex<PtyManager>>,
    id: String,
) -> Result<(), String> {
    let flow_tx = {
        let mgr = state.lock().map_err(|e| e.to_string())?;
        let session = mgr
            .get(&id)
            .ok_or_else(|| format!("PTY session '{}' not found", id))?;
        session.flow_tx.clone()
    };
    flow_tx.send(false).await.map_err(|e| e.to_string())
}

/// Close a PTY session: kill the child process, drop the session.
///
/// Returns Ok if the session was found and closed, Err if not found.
#[tauri::command]
pub fn pty_close(state: tauri::State<'_, Mutex<PtyManager>>, id: String) -> Result<(), String> {
    let mut mgr = state.lock().map_err(|e| e.to_string())?;
    let mut session = mgr
        .remove(&id)
        .ok_or_else(|| format!("PTY session '{}' not found", id))?;
    session.kill();
    // Session is dropped here, closing writer/reader/channel
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::{shell_allowed, spawn_allowed};
    use crate::tmux::session::attach_command;

    /// Verify that all 6 PTY command functions exist and are callable.
    /// This is a compilation test -- the real integration tests happen
    /// via TypeScript mockIPC in later plans.
    #[test]
    fn test_pty_commands_exist() {
        // These function references verify compilation of all 6 commands
        // with their #[tauri::command] attributes.
        let _ = super::pty_open as fn(_, _, _, _, _, _, _) -> _;
        let _ = super::pty_write as fn(_, _, _) -> _;
        let _ = super::pty_resize as fn(_, _, _, _) -> _;
        let _ = super::pty_pause as fn(_, _) -> _;
        let _ = super::pty_resume as fn(_, _) -> _;
        let _ = super::pty_close as fn(_, _) -> _;
    }

    #[test]
    fn shell_allowlist_accepts_common_shells() {
        assert!(shell_allowed("/bin/bash"));
        assert!(shell_allowed("/usr/bin/zsh"));
        assert!(shell_allowed("/usr/local/bin/fish"));
        assert!(shell_allowed("bash"));
        assert!(shell_allowed("sh"));
        assert!(shell_allowed("cmd.exe"));
        assert!(shell_allowed("C:\\Windows\\System32\\cmd.exe"));
        assert!(shell_allowed("powershell.exe"));
        assert!(shell_allowed("PowerShell.exe"));
    }

    #[test]
    fn shell_allowlist_rejects_arbitrary_executables() {
        assert!(!shell_allowed("/bin/rm"));
        assert!(!shell_allowed("/usr/bin/curl"));
        assert!(!shell_allowed("rm"));
        assert!(!shell_allowed(""));
        assert!(!shell_allowed("evil"));
        assert!(!shell_allowed("/bin/bash; rm -rf /"));
        assert!(!shell_allowed("bash.evil"));
    }

    fn owned(v: &[&str]) -> Vec<String> {
        v.iter().map(|s| s.to_string()).collect()
    }

    /// i01-desktop-tauri-1: the frontend passes attach_command()[0] as the
    /// shell and the rest as args; that exact shape must be admitted.
    #[test]
    fn spawn_gate_admits_the_tmux_attach_command() {
        let cmd = attach_command("gsd");
        assert!(spawn_allowed(&cmd[0], Some(&cmd[1..])));
        let cmd = attach_command("gsd-main_2");
        assert!(spawn_allowed(&cmd[0], Some(&cmd[1..])));
    }

    #[test]
    fn spawn_gate_rejects_other_tmux_shapes() {
        // tmux is not a shell: no other subcommand, no extra args, no path.
        assert!(!spawn_allowed("tmux", None));
        assert!(!spawn_allowed("tmux", Some(&owned(&[]))));
        assert!(!spawn_allowed(
            "tmux",
            Some(&owned(&["new-session", "-s", "gsd"]))
        ));
        assert!(!spawn_allowed(
            "tmux",
            Some(&owned(&["new", "--", "rm", "-rf", "/"]))
        ));
        assert!(!spawn_allowed(
            "tmux",
            Some(&owned(&["attach-session", "-t", "gsd", "extra"]))
        ));
        assert!(!spawn_allowed(
            "tmux",
            Some(&owned(&["attach-session", "-t"]))
        ));
        assert!(!spawn_allowed(
            "tmux",
            Some(&owned(&["attach-session", "-d", "gsd"]))
        ));
        assert!(!spawn_allowed(
            "tmux",
            Some(&owned(&["attach-session", "-t", "gsd:0"]))
        ));
        assert!(!spawn_allowed(
            "tmux",
            Some(&owned(&["attach-session", "-t", "-x"]))
        ));
        assert!(!spawn_allowed(
            "/tmp/tmux",
            Some(&owned(&["attach-session", "-t", "gsd"]))
        ));
        assert!(!spawn_allowed(
            "/usr/bin/tmux",
            Some(&owned(&["attach-session", "-t", "gsd"]))
        ));
        assert!(!spawn_allowed(
            "TMUX",
            Some(&owned(&["attach-session", "-t", "gsd"]))
        ));
    }

    #[test]
    fn spawn_gate_keeps_the_shell_allowlist() {
        assert!(spawn_allowed("/bin/bash", None));
        assert!(spawn_allowed("zsh", Some(&owned(&["-l"]))));
        assert!(!spawn_allowed("/bin/rm", Some(&owned(&["-rf", "/"]))));
    }
}
