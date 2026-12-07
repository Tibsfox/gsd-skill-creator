#!/usr/bin/env bash
# Self-test for gsd-config-guard.js (source copy under project-claude/hooks).
#
# Effect the guard exists for: no Write/Edit/MultiEdit to a Claude Code
# settings file (.claude/settings.json or .claude/settings.local.json, and
# settings*.json directly under CLAUDE_CONFIG_DIR), however the path is
# spelled. Bash writes to the same files are refused by self-mod-guard.js,
# which is registered on Bash (see its self-test). Sterile env as in the
# other hook self-tests.

set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOOK="$HERE/../gsd-config-guard.js"
[ -f "$HOOK" ] || { echo "FAIL: hook not found at $HOOK"; exit 1; }

NODE_BIN_DIR="$(dirname "$(command -v node)")"
STERILE_PATH="$NODE_BIN_DIR:/usr/bin:/bin"
FX="$(mktemp -d)"
trap 'rm -rf "$FX"' EXIT
P="$FX/proj"; H="$FX/home"; C="$FX/cfg"
mkdir -p "$P/.claude" "$H/.claude" "$C"

fp() { node -e 'const [t,f,c]=process.argv.slice(1);process.stdout.write(JSON.stringify({tool_name:t,tool_input:{file_path:f,old_string:"a",new_string:"b",content:"x"},cwd:c}))' "$1" "$2" "$3"; }

PASS=0; FAIL=0
run() { # STDIN [KEY=VAL...] -> sets RC and ERR
  local stdin="$1"; shift
  ERR=$(printf '%s' "$stdin" | env -i PATH="$STERILE_PATH" HOME="$H" CLAUDE_PROJECT_DIR="$P" "$@" node "$HOOK" 2>&1 >/dev/null)
  RC=$?
}
expect_block() {
  local name="$1"; shift
  run "$@"
  if [ "$RC" -eq 2 ] && printf '%s' "$ERR" | grep -q 'BLOCKED by gsd-config-guard: .*is immutable from the agent side'; then
    echo "  PASS: $name"; PASS=$((PASS+1))
  else
    echo "  FAIL: $name"; echo "    expected exit 2 + block message, got $RC: $ERR"; FAIL=$((FAIL+1))
  fi
}
expect_allow() {
  local name="$1"; shift
  run "$@"
  if [ "$RC" -eq 0 ]; then
    echo "  PASS: $name"; PASS=$((PASS+1))
  else
    echo "  FAIL: $name"; echo "    expected exit 0, got $RC: $ERR"; FAIL=$((FAIL+1))
  fi
}

echo "=== gsd-config-guard.js self-test ==="
for t in Write Edit MultiEdit; do
  expect_block "CG $t settings.json relative"        "$(fp $t '.claude/settings.json' "$P")"
  expect_block "CG $t settings.local.json relative"  "$(fp $t '.claude/settings.local.json' "$P")"
  expect_block "CG $t ./ and // form"                "$(fp $t './.claude//settings.json' "$P")"
  expect_block "CG $t /./ form"                      "$(fp $t "$P/.claude/./settings.local.json" "$P")"
  expect_block "CG $t dotdot form"                   "$(fp $t "$P/x/../.claude/settings.json" "$P")"
  expect_block "CG $t absolute local"                "$(fp $t "$P/.claude/settings.local.json" "$FX")"
  expect_block "CG $t user settings"                 "$(fp $t "$H/.claude/settings.json" "$P")"
  expect_block "CG $t backslash form"                "$(fp $t '.claude\settings.local.json' "$P")"
  expect_block "CG $t CLAUDE_CONFIG_DIR"             "$(fp $t "$C/settings.json" "$P")" CLAUDE_CONFIG_DIR="$C"
  expect_block "CG $t CLAUDE_CONFIG_DIR local"       "$(fp $t "$C/settings.local.json" "$P")" CLAUDE_CONFIG_DIR="$C"
  expect_allow "CG $t source file"                   "$(fp $t 'src/foo.ts' "$P")"
  expect_allow "CG $t settings.json.bak"             "$(fp $t "$P/.claude/settings.json.bak" "$P")"
  expect_allow "CG $t project-claude settings"       "$(fp $t "$P/project-claude/settings.json" "$P")"
  expect_allow "CG $t other settings.json"           "$(fp $t "$P/config/settings.json" "$P")"
done
# Bash is not this hook's tool (its matcher is Write|Edit|MultiEdit);
# self-mod-guard.js judges Bash writes to settings files.
expect_allow "CG Bash passes through" '{"tool_name":"Bash","tool_input":{"command":"ls"}}'

echo ""
echo "$PASS passed, $FAIL failed"
exit $FAIL
