# `.claude/hooks/` — hook surface README

This directory holds the deterministic hooks the Claude Code harness fires at lifecycle events. The files are installed into `$REPO/.claude/hooks/` by `node project-claude/install.cjs`; the source-of-truth lives here under `project-claude/hooks/` (the `.claude/` directory itself is gitignored — never edit `.claude/hooks/X` and expect the change to survive an `install.cjs` run; edit `project-claude/hooks/X` instead).

This README is the entry point for: lifecycle reference, edit policy (per ADR 0001), origin map (vendored vs locally authored), and the small defensive-hook catalogue.

## 1. Hook lifecycle reference

The Claude Code harness exposes ~26 lifecycle events. The ones this repository subscribes to (or has scripts authored for, even if not yet wired) are:

| Event | When it fires | Subscribed in `settings.json`? |
|-------|---------------|--------------------------------|
| `SessionStart` | New session opens; before any user prompt is processed | yes (5 hooks today) |
| `SessionEnd` | Session closes; before the harness exits | yes (2 hooks today) |
| `PreToolUse` | Just before the harness invokes a tool (Bash, Write, Edit, Read, etc.); a non-zero exit blocks the tool call | yes (6 hooks today; matchers gate which tools each hook fires for) |
| `PostToolUse` | Just after a tool call returns | yes (6 hooks today) |
| `PreCompact` | Just before the harness compacts the context window | NO — `pre-compact-snapshot.cjs` exists on disk but is unregistered (per OGA-013, OGA-051; ADR 0002 wires it up) |
| `PostCompact` | Just after compaction completes | NO — `post-compact-recovery.cjs` exists on disk but is unregistered (same tickets) |
| `Notification` | Harness emits a notification | NO — `notification-logger.cjs` exists on disk but is unregistered |
| `Stop` | User or harness halts a running tool sequence | NO — `task-completed-gate.sh` and `teammate-idle-gate.sh` exist on disk but are unregistered |
| `SubagentStop` | A subagent finishes | NO |
| `UserPromptSubmit` | User submits a prompt before any tool runs | NO |
| `PermissionDenied` | Permission check fails for a tool call | NO — `permission-recovery.cjs` exists on disk but is unregistered |
| `FileChanged` | A file in the workspace changes outside the harness's own tool calls | NO — `external-change-tracker.cjs` exists on disk but is unregistered |

The 22-of-26 unwired event slots are tracked by OGA-017. Wave 1 of milestone v1.49.576 (Phase 822) brings several of them online.

### Matchers

`PreToolUse` and `PostToolUse` registrations may carry a `matcher` field — a pipe-delimited list of tool names that gates which tool calls trigger the hook. Examples in current use: `"Bash"`, `"Write|Edit"`, `"Write|Edit|MultiEdit"`, `"Bash|Edit|Write|MultiEdit|Agent|Task"`, `"Read"`. Absence of `matcher` means "fire on every tool call for this event."

### Schema fragment

```jsonc
{
  "hooks": {
    "<EventName>": [
      {
        "matcher": "<ToolName>|<ToolName>",   // optional
        "hooks": [
          { "type": "command",
            "command": "<shell-string>",
            "timeout": <integer-seconds>      // optional
          }
        ]
      }
    ]
  }
}
```

## 2. Edit policy (per ADR 0001)

Every file in this directory is in one of three states. The state is recorded in the file's header comment block.

### State A — upstream-unmodified vendor copy

```
# gsd-hook-version: 1.38.3
# local-modified: false
```

The file came from upstream `gsd-build/get-shit-done@1.38.3` and has not been edited since. `gsd update` may overwrite it without warning.

### State B — locally-forked vendor copy

```
# gsd-hook-version: 1.38.3
# local-modified: true
# local-modified-since: gsd-skill-creator/v1.49.x
```

The file came from upstream but has been locally edited. `gsd update` must refuse to overwrite without `--force`. The first edit must atomically flip `local-modified: false` → `true` and add the `local-modified-since` line in the same commit as the substantive change.

### State C — locally authored

```
# gsd-skill-creator-hook-version: v1.49.x
```

The file was written here, never came from upstream. Different stamp name (`gsd-skill-creator-hook-version` rather than `gsd-hook-version`) so a stamp-grep can distinguish vendored from locally-authored in O(1). `gsd update` must never touch this file.

### Editing protocol summary

1. Editing a state-A file: flip the boolean to `true` and add `local-modified-since` in the same commit. The file moves to state B.
2. Editing a state-B file: bump `local-modified-since` to the current version.
3. Authoring a new file: stamp it with `gsd-skill-creator-hook-version` immediately. Never use `gsd-hook-version` for a file that did not actually come from upstream.
4. Re-vendoring (intentional re-sync that abandons the local fork): replace the file wholesale with the new upstream copy and reset the marker to state A. Document the decision in the commit body.

See `docs/adr/0001-vendoring-policy.md` for the full policy rationale.

## 3. Origin map

This table is the post-C2 (Phase 823) authoritative classification. Every file is in exactly one of the three ADR 0001 states. The four dual-implementation rows from ADR 0002 (OGA-048, OGA-049, OGA-050, OGA-051) are split across two rows each — the vendored `.sh`/`.js` half in state A, the locally-authored `.cjs` half in state C.

### Dual-implementation pairs (ADR 0002)

| Pair | Vendored half | State | Local half | State | Authority (settings.json) |
|------|---------------|-------|------------|-------|---------------------------|
| OGA-048 validate-commit | `gsd-validate-commit.sh` | A (unmodified vendor) | `validate-commit.cjs` | C (locally authored) | `.cjs` only — PreToolUse:Bash |
| OGA-049 phase-boundary | `gsd-phase-boundary.sh` | A (unmodified vendor) | `phase-boundary-check.cjs` | C (locally authored) | `.cjs` only — PostToolUse:Write\|Edit (matcher widened from `Write` per ADR 0002) |
| OGA-050 session-state | `gsd-session-state.sh` | A (unmodified vendor) | `session-state.cjs` | C (locally authored) | `.cjs` only — SessionStart (single state-bootstrap entry per OGA-020 consolidation) |
| OGA-051 snapshot/recovery (triple) | `gsd-snapshot-session.js` | A (unmodified vendor) | `pre-compact-snapshot.cjs` + `post-compact-recovery.cjs` | C (locally authored) | all three wired — SessionEnd / PreCompact / PostCompact respectively (per ADR 0002 OGA-051; closes OGA-013) |

The vendored halves in the first three rows are present on disk but unregistered in `settings.json`. They stay on disk so `gsd update` can continue to track upstream lineage; deleting them would orphan the vendor record. Per ADR 0001 state A, `gsd update` may overwrite them without warning (no local fork to preserve).

### Other vendored files (state A)

These carry `gsd-hook-version: 1.38.3` and are unmodified since vendoring:

- `gsd-statusline.js`

### Locally authored files (state C)

These were written for this project, never came from upstream, and carry the `gsd-skill-creator-hook-version` stamp (or are pending stamping in a future hardening pass):

- `validate-commit.cjs` (authoritative for OGA-048 per ADR 0002)
- `phase-boundary-check.cjs` (authoritative for OGA-049 per ADR 0002)
- `session-state.cjs` (authoritative for OGA-050 per ADR 0002)
- `pre-compact-snapshot.cjs` (PreCompact half of the OGA-051 triple per ADR 0002; closes OGA-013)
- `post-compact-recovery.cjs` (PostCompact half of the OGA-051 triple per ADR 0002; closes OGA-013)
- `observe-tool-trace.cjs`
- `external-change-tracker.cjs`
- `notification-logger.cjs`
- `permission-recovery.cjs`
- `task-completed-gate.sh`
- `teammate-idle-gate.sh`
- `worktree-init.cjs`
- `worktree-cleanup.sh`
- `lib/hook-output.cjs`
- `cue-memory-inject.cjs` — PreToolUse + SessionStart, advisory. Adds a fact to context when its cue (path glob, symbol, or event) fires, at most once per session; SessionStart (after compaction too) re-arms the session. Facts come only from the operator-owned registry `~/.claude/projects/<slug>/memory/cues.json` (or `$SC_CUES_FILE`), never from memory bodies or the dream; only records with `delivery: "inject"` fire. Record format: the header of the file and the cue record in the cue-anchored-memory skill.

A subsequent hardening pass should stamp each state-C file with `gsd-skill-creator-hook-version: v1.49.x` per ADR 0001 to make origin explicit. Until then, the absence of `gsd-hook-version` is treated as state-C-pending-confirmation by `gsd update`.

### Companion test files (no runtime hook surface)

- `gsd-inject-snapshot.test.ts`
- `gsd-restore-work-state.test.ts`
- `gsd-save-work-state.test.ts`
- `gsd-snapshot-session.test.ts`
- `tests/validate-commit.bats`

These are vitest / bats tests that ride alongside the hook scripts. They are not registered in `settings.json` and do not need an ADR 0001 stamp.

## 4. Defensive hooks (catalogue, by name only)

A small subset of hooks are explicitly defensive — they run security or integrity checks against tool input or output. **The contents of these hooks are intentionally not described in this README** (per the SC-SEC requirement of the security-hygiene skill). A reader who needs to understand what a defensive hook does should read its source directly; documenting the rules here would advertise the rules to any prompt-injection vector that reads documentation.

The five defensive hooks present in this directory are:

- `gsd-prompt-guard.js`
- `gsd-read-injection-scanner.js`
- `gsd-read-guard.js`
- `gsd-response-scan.cjs`
- `gsd-config-guard.js`

All five are listed in this README only so that contributors know they exist and know which event slots they currently occupy in `settings.json`. The mapping between hook and event slot is visible in `settings.json` itself; the rules each hook enforces are not documented here.

## 5. References

- `docs/adr/0001-vendoring-policy.md` — three-state vendoring marker policy
- `docs/adr/0002-dual-impl-decision-record.md` — per-pair authority decisions for OGA-048 / 049 / 050 / 051
- `.claude/skills/security-hygiene/SKILL.md` — SC-SEC requirement: defensive hook contents are not documented
- `.planning/missions/oops-gsd-alignment/m3/local-inventory.json` — full hook inventory with categories and probable triggers (gitignored)
- `.planning/missions/oops-gsd-alignment/m4/REPORT.md` — Part A findings including the dual-implementation pattern (gitignored)
