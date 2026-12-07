---
name: hook-recipes
description: Curated collection of ready-to-use Claude Code hook recipes for safety, automation, formatting, logging, and context injection. Use when configuring hooks, setting up safety guards, automating workflows, or when user mentions 'hooks', 'PreToolUse', 'PostToolUse', 'guard', 'automation', 'claude hooks'.
type: skill
category: patterns
status: stable
origin: taches-cc-resources
modified: true
first_seen: 2026-02-07
first_path: examples/hook-recipes/SKILL.md
superseded_by: null
---
# Hook Recipes

Ready-to-use Claude Code hook configurations. Each recipe is a complete JSON snippet for `.claude/settings.json`, `.claude/settings.local.json` or `~/.claude/settings.json`. The recipes need `bash` and `jq` on the PATH.

## How a command hook works

| Rule | Detail |
|------|--------|
| Handler type | Every recipe here uses `"type": "command"`. The other handler types are `http`, `mcp_tool`, `prompt` and `agent`. |
| Input | Claude Code sends one JSON object on **stdin**: `session_id`, `cwd`, `hook_event_name` and the event's fields, such as `tool_name` and `tool_input` for the tool events. Read it with `jq`. There is no environment variable that carries the tool input. |
| Tool fields | `tool_input.command` for Bash; `tool_input.file_path` (always absolute) for Read, Write and Edit. |
| Exit 0 | Success. Silence is no decision. Plain stdout is added to Claude's context on a few events, such as SessionStart and UserPromptSubmit; on the tool events and Stop, return JSON (`additionalContext`, `decision`) instead. |
| Exit 2 | Blocks on events that can block (PreToolUse, Stop, UserPromptSubmit and others). stderr is the reason Claude sees. |
| Any other exit | A non-blocking error: the action proceeds. **A guard that exits 1 does not block.** |
| `timeout` | In **seconds**. The default is 600 for command hooks. A hook that times out makes no decision, so the tool call proceeds. |
| `onFailure: "block"` | Treats a crash, a timeout or any exit other than 0 and 2 as exit 2 (Claude Code v2.1.295 or later). It cannot see a script that exits 0 after a failed step, so each guard below also exits 2 itself when it cannot read its input (no `jq`, or input that is not JSON). |
| `$CLAUDE_PROJECT_DIR` | The project root. Use it for paths; the hook's working directory can differ. |

## Events used here

| Event | Fires | Used for |
|-------|-------|----------|
| `PreToolUse` | Before a tool call; can block it | Guards, context before edits |
| `PostToolUse` | After a tool call succeeds | Formatting, logging |
| `PostToolUseFailure` | After a tool call fails | Logging |
| `SessionStart` | At startup, resume, `/clear` and compaction | Injecting context |
| `Stop` | When Claude is about to finish its turn; can make it continue | Checklists, notifications |

A tool matcher is an exact tool name or a `|`-separated list (`Read|Write|Edit`); `*` matches every tool. Matchers are case-sensitive.

## Safety hooks

These guards are best-effort text matches on the command or path. Claude Code's permission rules (`permissions.deny`) are the stronger control; use the hooks for patterns those rules cannot express. Known gaps:
- Shell text can say the same thing in other ways: aliases, variables, scripts, `sh -c`, other spellings (`git push origin +main` force-pushes without `--force`).
- A Read/Write/Edit guard does not see files that a Bash command reads or writes, nor files attached with an `@` mention.
- The Bash guards do not see PowerShell tool calls; add a `PowerShell` matcher where that tool is in use.

### Block Destructive Git Commands

Blocks force pushes (`--force`, `-f`; `--force-with-lease` is allowed), `reset --hard`, `clean -f`, and `checkout`/`restore` of the whole tree.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "cmd=$(jq -r '.tool_input.command // empty') || { echo 'Blocked by hook: could not read the hook input (is jq installed?)' >&2; exit 2; }; if printf '%s' \"$cmd\" | grep -Eq 'git[[:space:]]+(push[[:space:]]+([^;&|]*[[:space:]])?(--force|-f)([[:space:]]|$)|reset[[:space:]]+--hard|clean[[:space:]]+([^;&|]*[[:space:]])?-[a-zA-Z]*f|checkout[[:space:]]+(--[[:space:]]+)?\\.([[:space:]]|$)|restore[[:space:]]+([^;&|]*[[:space:]])?\\.([[:space:]]|$))'; then echo 'Blocked by hook: destructive git command (force push, hard reset, clean -f, or checkout/restore of the whole tree). Ask the user to run it.' >&2; exit 2; fi",
            "timeout": 10,
            "onFailure": "block"
          }
        ]
      }
    ]
  }
}
```

**When to use:** Almost always. A foundational guard for any repository.

### Block Database Destructive Operations

Blocks `DROP TABLE|DATABASE|SCHEMA`, `TRUNCATE` of a table, and `DELETE FROM <table>` with no `WHERE`, in Bash commands (case-insensitive).

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "cmd=$(jq -r '.tool_input.command // empty') || { echo 'Blocked by hook: could not read the hook input (is jq installed?)' >&2; exit 2; }; if printf '%s' \"$cmd\" | grep -Eiq 'drop[[:space:]]+(table|database|schema)[[:space:]]|truncate[[:space:]]+table[[:space:]]|truncate[[:space:]]+[[:alnum:]_.\"]+[[:space:]]*;|delete[[:space:]]+from[[:space:]]+[[:alnum:]_.\"]+[[:space:]]*([^[:alpha:][:space:]]|$)'; then echo 'Blocked by hook: destructive SQL (DROP, TRUNCATE, or DELETE without WHERE).' >&2; exit 2; fi",
            "timeout": 10,
            "onFailure": "block"
          }
        ]
      }
    ]
  }
}
```

**When to use:** Projects whose shell commands reach a database (`psql -c`, `sqlite3`, migration tools).

### Block Secret File Access

Blocks Read, Write and Edit on `.env` files (including `.env.example`), `credentials`, `secrets.json`, private keys and `.pem`/`.key` files.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Read|Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "f=$(jq -r '.tool_input.file_path // empty') || { echo 'Blocked by hook: could not read the hook input (is jq installed?)' >&2; exit 2; }; if printf '%s' \"$f\" | grep -Eiq '(^|/)\\.env(\\.[^/]*)?$|(^|/)credentials(\\.[^/]*)?$|(^|/)secrets\\.json$|private[_-]?key|\\.(pem|key)$'; then echo \"Blocked by hook: $f looks like a secrets file.\" >&2; exit 2; fi",
            "timeout": 10,
            "onFailure": "block"
          }
        ]
      }
    ]
  }
}
```

**When to use:** Projects with secrets on disk. Pair it with `permissions.deny` rules for the same paths, since Bash can still read them.

### Block Force Install and Audit Fix

Blocks `npm audit fix --force`, `npm install|i|ci|update --force` and `--legacy-peer-deps`.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "cmd=$(jq -r '.tool_input.command // empty') || { echo 'Blocked by hook: could not read the hook input (is jq installed?)' >&2; exit 2; }; if printf '%s' \"$cmd\" | grep -Eq 'npm[[:space:]]+(audit[[:space:]]+fix|install|i|ci|update)([[:space:]][^;&|]*)?[[:space:]]--force([[:space:]]|$)|--legacy-peer-deps'; then echo 'Blocked by hook: npm --force or --legacy-peer-deps.' >&2; exit 2; fi",
            "timeout": 10,
            "onFailure": "block"
          }
        ]
      }
    ]
  }
}
```

**When to use:** Node.js projects where dependency integrity matters.

## Formatting hooks

### Auto-Format on File Write

Runs Prettier on a file after Claude writes or edits it. Errors are ignored.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "f=$(jq -r '.tool_input.file_path // empty'); case \"$f\" in *.ts|*.tsx|*.js|*.jsx|*.json|*.css|*.md) npx prettier --write \"$f\" >/dev/null 2>&1 ;; esac; exit 0",
            "timeout": 60
          }
        ]
      }
    ]
  }
}
```

**When to use:** Projects with Prettier configured.

### Auto-Lint on File Write

Runs `eslint --fix` on a written file.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "f=$(jq -r '.tool_input.file_path // empty'); case \"$f\" in *.ts|*.tsx|*.js|*.jsx) npx eslint --fix \"$f\" >/dev/null 2>&1 ;; esac; exit 0",
            "timeout": 60
          }
        ]
      }
    ]
  }
}
```

**When to use:** Projects with ESLint configured. Pairs with the Prettier hook; both run in parallel when they share an event, so put them in one script if their order matters.

## Logging hooks

### Audit Log of All Tool Usage

Appends one JSON line per tool call, and one per failed call, to `.claude/tool-audit.jsonl`. Input is cut to 200 characters.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "*",
        "hooks": [
          {
            "type": "command",
            "command": "jq -c '{ts: (now | todate), event: .hook_event_name, tool: .tool_name, input: (.tool_input | tostring | .[0:200])}' >> \"$CLAUDE_PROJECT_DIR/.claude/tool-audit.jsonl\"; exit 0",
            "timeout": 5
          }
        ]
      }
    ],
    "PostToolUseFailure": [
      {
        "matcher": "*",
        "hooks": [
          {
            "type": "command",
            "command": "jq -c '{ts: (now | todate), event: .hook_event_name, tool: .tool_name, interrupted: (.is_interrupt // false)}' >> \"$CLAUDE_PROJECT_DIR/.claude/tool-audit.jsonl\"; exit 0",
            "timeout": 5
          }
        ]
      }
    ]
  }
}
```

**When to use:** Debugging hook setups, or keeping an audit trail. Add the log file to `.gitignore`.

### Log Only Write Operations

Appends the target of each Write, Edit and Bash call to `.claude/mutations.jsonl`.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit|Bash",
        "hooks": [
          {
            "type": "command",
            "command": "jq -c '{ts: (now | todate), tool: .tool_name, target: ((.tool_input.file_path // .tool_input.command // \"\") | .[0:200])}' >> \"$CLAUDE_PROJECT_DIR/.claude/mutations.jsonl\"; exit 0",
            "timeout": 5
          }
        ]
      }
    ]
  }
}
```

**When to use:** Tracking what changed without the noise of reads.

## Context injection hooks

### Inject Project Context on Session Start

Prints a project context file at session start; SessionStart stdout is added to Claude's context. Keep the file under 10,000 characters (longer output is replaced by a file path and a preview) and write it as facts, not commands.

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|resume|clear|compact",
        "hooks": [
          {
            "type": "command",
            "command": "cat \"$CLAUDE_PROJECT_DIR/.claude/project-context.md\" 2>/dev/null; exit 0",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

**When to use:** Conventions Claude should always know about.

### Inject Recent Git Context Before Edits

Before Write or Edit on an existing file, adds its last three commits to Claude's context through `additionalContext`.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "f=$(jq -r '.tool_input.file_path // empty'); [ -f \"$f\" ] || exit 0; log=$(git -C \"$CLAUDE_PROJECT_DIR\" log --oneline -3 -- \"$f\" 2>/dev/null); [ -n \"$log\" ] || exit 0; jq -n --arg c \"Recent commits touching $f: $log\" '{hookSpecificOutput: {hookEventName: \"PreToolUse\", additionalContext: $c}}'",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

**When to use:** When Claude should see recent changes to a file before modifying it.

## Stop hooks

A Stop hook that blocks makes Claude continue. Each recipe returns early when `stop_hook_active` is `true` (Claude is already continuing because of a Stop hook), so it asks at most once per stop. Claude Code also caps Stop blocks at eight in a row.

### Enforce Checklist Before Stopping

Asks Claude once to run through a checklist before finishing.

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "[ \"$(jq -r '.stop_hook_active')\" = true ] && exit 0; jq -n '{decision: \"block\", reason: \"Before finishing, check: 1) the tests pass 2) there are no lint errors 3) the changes are committed or listed 4) a summary is given.\"}'",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

**When to use:** When you want consistent completion behaviour.

### Enforce Test Run Before Stopping

Asks Claude to confirm the tests before finishing, unless `.claude/tests-passed` exists. The SessionStart hook deletes the flag at the start of each session, so a pass from an earlier session does not count. Claude creates the flag itself (for example `npm test && touch .claude/tests-passed`), so this is a reminder with a record, not proof that the tests ran.

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|clear",
        "hooks": [
          {
            "type": "command",
            "command": "rm -f \"$CLAUDE_PROJECT_DIR/.claude/tests-passed\"; exit 0",
            "timeout": 5
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "[ \"$(jq -r '.stop_hook_active')\" = true ] && exit 0; [ -f \"$CLAUDE_PROJECT_DIR/.claude/tests-passed\" ] && exit 0; echo 'The tests have not been confirmed this session. Run them, and when they pass create .claude/tests-passed, before finishing.' >&2; exit 2",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

**When to use:** TDD workflows where the tests should be green before a session ends.

## Notification hooks

### Desktop Notification on Completion

Sends a desktop notification each time Claude finishes a turn, with `notify-send` (Linux) or `osascript` (macOS).

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "notify-send 'Claude Code' 'Task completed' 2>/dev/null || osascript -e 'display notification \"Task completed\" with title \"Claude Code\"' 2>/dev/null || true",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

**When to use:** Long tasks you are not watching. For permission prompts and idle waits, the `Notification` event (matchers such as `permission_prompt` and `idle_prompt`) is the more targeted choice.

## Composing hooks

Several handlers can share an event and matcher:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "…git guard command…",
            "timeout": 10,
            "onFailure": "block"
          },
          {
            "type": "command",
            "command": "…npm guard command…",
            "timeout": 10,
            "onFailure": "block"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "…prettier command…",
            "timeout": 60
          },
          {
            "type": "command",
            "command": "…mutation log command…",
            "timeout": 5
          }
        ]
      }
    ]
  }
}
```

**Execution:** Hooks that match the same event run **in parallel**, not in array order. When several PreToolUse hooks decide, the strictest wins (`deny` over `ask` over `allow`), but the side effects of the others still happen. A handler that appears in more than one settings file runs once.

## Testing hooks

Pipe a sample event into the command and read the exit code:

```bash
echo '{"tool_name":"Bash","tool_input":{"command":"git status"}}' | bash -c "$HOOK_COMMAND"
echo "exit: $?"   # 2 = blocked, 0 = allowed
```

Copy the command from the recipe into `HOOK_COMMAND` (single-quote it in your shell). Test each guard with a blocked input and a harmless one; a guard tested only on the harmless case proves nothing.

### Common problems

| Problem | Cause | Fix |
|---------|-------|-----|
| Hook never fires | Matcher does not match the tool name | Check spelling and case; try `*` |
| Guard never blocks | It exits 1, or reads an environment variable instead of stdin | Exit 2 on a match; read the input with `jq` from stdin |
| Hook blocks everything | Pattern too broad, or `jq` missing (the guards then block every call) | Narrow the pattern; install `jq` |
| Stop loop | No `stop_hook_active` check | Return early when it is `true` |
| Timeouts | Command too slow, or `timeout` written in milliseconds | Timeouts are seconds; keep hooks under a second or two |
| Output not seen by Claude | Plain stdout on an event that does not read it | Use `additionalContext` JSON, or SessionStart |

## Anti-patterns

| Anti-pattern | Problem | Fix |
|--------------|---------|-----|
| Exit 1 to block | Non-blocking error; the call proceeds | Exit 2, or `permissionDecision: "deny"` |
| Stop hook with no escape | Repeated continuation | Check `stop_hook_active` |
| Overly broad guards | Blocks legitimate work | Specific patterns, tested both ways |
| Hooks as the only control | Text matching can be evaded | Permission deny rules first |
| Secrets in hook commands | Exposed in config files | Environment variables |
| Heavy work in hooks | Slows every tool call | Keep hooks fast; move work elsewhere |
| Writing files in PreToolUse | Side effects before the call is decided | Use PostToolUse |

## Recommended starter set

1. **Block destructive git commands** (safety)
2. **Auto-format on file write** (consistency)
3. **Audit log of all tool usage** (visibility)

Fewer well-tested hooks are better than many untested ones.
