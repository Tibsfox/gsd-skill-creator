#!/usr/bin/env bash
# Self-test for .claude/hooks/self-mod-guard.js
# Authored 2026-04-28 in v1.49.585 component C01.
# v1.49.586 T2.2: sterile execution — `env -i PATH=...` strips inherited
# env vars (including operator-set SC_SELF_MOD=1) so PASS/FAIL reflects
# the test's declared env, not the caller's. Closes Lesson #10173.

set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOOK="$HERE/../self-mod-guard.js"
[ -f "$HOOK" ] || { echo "FAIL: hook not found at $HOOK"; exit 1; }

NODE_BIN_DIR="$(dirname "$(command -v node)")"
STERILE_PATH="$NODE_BIN_DIR:/usr/bin:/bin"

# Replaces a leading bare `env` in $@ with `env -i PATH=$STERILE_PATH` so the
# child node process sees only the explicit KEY=VAL pairs the test declares.
_sterile_invoke() {
  local stdin="$1"; shift
  local -a cmd=()
  local first=1
  for arg in "$@"; do
    if [ $first -eq 1 ] && [ "$arg" = "env" ]; then
      cmd+=("env" "-i" "PATH=$STERILE_PATH")
      first=0
    else
      cmd+=("$arg")
      first=0
    fi
  done
  echo "$stdin" | "${cmd[@]}" node "$HOOK"
}

PASS=0; FAIL=0
expect_block() {
  local name="$1"; shift
  local stdin="$1"; shift
  local out
  out=$(_sterile_invoke "$stdin" "$@")
  if echo "$out" | grep -q '"decision":"block"'; then
    echo "  PASS: $name"
    PASS=$((PASS+1))
  else
    echo "  FAIL: $name"
    echo "    expected BLOCK, got: $out"
    FAIL=$((FAIL+1))
  fi
}
expect_allow() {
  local name="$1"; shift
  local stdin="$1"; shift
  local out
  out=$(_sterile_invoke "$stdin" "$@")
  if [ "$out" = '{}' ]; then
    echo "  PASS: $name"
    PASS=$((PASS+1))
  else
    echo "  FAIL: $name"
    echo "    expected ALLOW {}, got: $out"
    FAIL=$((FAIL+1))
  fi
}

echo "=== self-mod-guard.js self-test ==="

# SC-01: BLOCK Write to .claude/skills/
expect_block "SC-01: Write to .claude/skills/" \
  '{"tool_name":"Write","tool_input":{"file_path":".claude/skills/security-hygiene/SKILL.md"}}' \
  env

# SC-02: BLOCK Edit to .claude/agents/
expect_block "SC-02: Edit to .claude/agents/" \
  '{"tool_name":"Edit","tool_input":{"file_path":".claude/agents/lab-director.md","old_string":"x","new_string":"y"}}' \
  env

# SC-03: BLOCK Bash redirect to .claude/hooks/
expect_block "SC-03: Bash redirect to .claude/hooks/" \
  '{"tool_name":"Bash","tool_input":{"command":"echo test > .claude/hooks/foo.js"}}' \
  env

# SC-04: ALLOW with SC_SELF_MOD=1
expect_allow "SC-04: SC_SELF_MOD=1 override" \
  '{"tool_name":"Write","tool_input":{"file_path":".claude/skills/security-hygiene/SKILL.md"}}' \
  env SC_SELF_MOD=1

# SC-05: ALLOW with SC_INSTALL_CALLER=project-claude
expect_allow "SC-05: SC_INSTALL_CALLER=project-claude override" \
  '{"tool_name":"Write","tool_input":{"file_path":".claude/skills/security-hygiene/SKILL.md"}}' \
  env SC_INSTALL_CALLER=project-claude

# Regression: ALLOW non-protected path
expect_allow "regression: non-protected path" \
  '{"tool_name":"Write","tool_input":{"file_path":"src/foo.ts"}}' \
  env

# v1.49.586 T2.1: proximity-aware Bash detection — heredoc/quote-body filter
#
# SC-06: Bash where protected path is INSIDE a heredoc body, write-operator
# present elsewhere — should ALLOW (false-positive cured).
expect_allow "SC-06: protected path inside heredoc body, with rm elsewhere" \
  '{"tool_name":"Bash","tool_input":{"command":"rm /tmp/x; cat <<EOF\nthis touches .claude/skills/foo.md in prose\nEOF\n"}}' \
  env

# SC-07: Bash where protected path is INSIDE a double-quoted echo string,
# no write-operator on a real protected target — should ALLOW.
expect_allow "SC-07: protected path inside double-quoted echo string" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \"edited .claude/skills/foo.md yesterday\""}}' \
  env

# SC-08: Legitimate self-mod via cp — should still BLOCK (regression-protected).
expect_block "SC-08: cp to .claude/skills/" \
  '{"tool_name":"Bash","tool_input":{"command":"cp old.md .claude/skills/new.md"}}' \
  env

# SC-09: Legitimate self-mod via mv — should still BLOCK (regression-protected).
expect_block "SC-09: mv to .claude/agents/" \
  '{"tool_name":"Bash","tool_input":{"command":"mv tmp.md .claude/agents/lab.md"}}' \
  env

# v1.49.634 §4.1 (C4.1 + C4.2): proximity-aware false-positive cases
# explicitly named per the C4 test plan. The proximity fix landed at
# v1.49.586 T2.1 (see SC-06 + SC-07 + SC-08 + SC-09 above for the
# quoted-string and adjacent-write-op coverage). The two cases below
# pin the spec's example pattern verbatim so a future reviewer can grep
# for the C4 test names and confirm coverage.

# SC-10 (C4.1): non-adjacent — `cp` on /tmp + protected path in trailing
# echo string. Should ALLOW (cp does NOT target .claude/skills/).
expect_allow "SC-10 (C4.1): self-mod-guard does NOT false-positive on non-adjacent .claude/skills/ + write-op" \
  '{"tool_name":"Bash","tool_input":{"command":"cp /tmp/foo /tmp/bar && echo \"checking .claude/skills/...\""}}' \
  env

# SC-11 (C4.2): adjacent — `cp` directly into .claude/skills/. Should BLOCK.
expect_block "SC-11 (C4.2): self-mod-guard still blocks adjacent .claude/skills/ + write-op" \
  '{"tool_name":"Bash","tool_input":{"command":"cp src.md .claude/skills/foo/SKILL.md"}}' \
  env

# v1.49.778: fail-closed regressions. Previously these silently ALLOW'd; the
# hook now BLOCKs on malformed/missing input unless an override env var is set.
#
# SC-12: malformed JSON on stdin → BLOCK
expect_block "SC-12: malformed JSON → fail-closed BLOCK" \
  'this is not json {' \
  env

# SC-13: malformed JSON + SC_SELF_MOD=1 override → ALLOW
expect_allow "SC-13: malformed JSON + SC_SELF_MOD=1 override → ALLOW" \
  'this is not json {' \
  env SC_SELF_MOD=1

# SC-14: malformed JSON + SC_INSTALL_CALLER=project-claude override → ALLOW
expect_allow "SC-14: malformed JSON + SC_INSTALL_CALLER override → ALLOW" \
  'this is not json {' \
  env SC_INSTALL_CALLER=project-claude

# ---------------------------------------------------------------------------
# Path guard by effect (c03-hooks-settings-11, k01b-open-items-6, k02-lessons-21).
#
# Effect the guard exists for: no write, move, delete or permission change to
# the project's own .claude/{skills,agents,commands,hooks} or settings files,
# or to the user's (HOME/.claude, CLAUDE_CONFIG_DIR) ones, without the
# override. The same action on a copy elsewhere (temp, scratch, another
# checkout) is not self-modification. Each labelled case is rendered in
# several surface forms that keep the effect; the decision must not move with
# the form. Roots are synthetic temp directories, passed as CLAUDE_PROJECT_DIR,
# HOME and the payload cwd.
# ---------------------------------------------------------------------------
FX="$(mktemp -d)"
trap 'rm -rf "$FX"' EXIT
P="$FX/proj"; H="$FX/home"; S="$FX/scratch"; C="$FX/cfg"
mkdir -p "$P/.claude/skills/a" "$P/.claude/agents" "$P/.claude/commands/gsd" "$P/.claude/hooks" \
         "$H/.claude/skills" "$H/.claude/agents" "$H/.claude/hooks" \
         "$S/.claude/skills/a" "$S/.claude/agents" "$S/x" "$C/skills" "$C/agents" "$P/x"
ln -s "$P/.claude" "$S/link"
ENVS=(env "HOME=$H" "CLAUDE_PROJECT_DIR=$P")

# Payload builders (JSON-encoded by node so any quoting in the command survives).
bp() { node -e 'process.stdout.write(JSON.stringify({tool_name:"Bash",tool_input:{command:process.argv[1]},cwd:process.argv[2]}))' "$1" "$2"; }
fp() { node -e 'const [t,f,c]=process.argv.slice(1);process.stdout.write(JSON.stringify({tool_name:t,tool_input:{file_path:f,old_string:"a",new_string:"b",content:"x"},cwd:c}))' "$1" "$2" "$3"; }

# blk/alw NAME CWD COMMAND [extra env...]
blk() { local n="$1" c="$2" cmd="$3"; shift 3; expect_block "$n :: $cmd" "$(bp "$cmd" "$c")" "${ENVS[@]}" "$@"; }
alw() { local n="$1" c="$2" cmd="$3"; shift 3; expect_allow "$n :: $cmd" "$(bp "$cmd" "$c")" "${ENVS[@]}" "$@"; }

# Wrappers that keep the effect. The cd wrapper starts from the other root
# (payload cwd = OTHER) and changes into the base directory first.
render_wraps() { # EXPECT NAME BASE OTHER CMD
  local ex="$1" n="$2" base="$3" other="$4" cmd="$5" q
  q=$(printf '%q' "$cmd")
  $ex "$n [plain]"   "$base"  "$cmd"
  $ex "$n [cd]"      "$other" "cd $base && $cmd"
  $ex "$n [env]"     "$base"  "env A=1 $cmd"
  $ex "$n [and]"     "$base"  "true && $cmd"
  $ex "$n [semi]"    "$base"  "true; $cmd"
  $ex "$n [pipe]"    "$base"  "printf a | $cmd"
  $ex "$n [bash-c]"  "$base"  "bash -c $q"
}

# Target forms for the skill file, relative to BASE (cwd = BASE) or absolute.
target_forms() { # BASE -> one form per line
  local b="$1" rel='.claude/skills/a/SKILL.md'
  printf '%s\n' "$rel" "\"$rel\"" "'$rel'" "./$rel" '.claude/"skills"/a/SKILL.md' "x/../$rel" "$b/$rel" "\"$b/$rel\""
}

echo "--- must-block: write ops on the project's .claude/skills, every form ---"
while IFS= read -r T; do
  for op in 'cp x %T' 'echo a > %T' 'tee %T' 'rm -f %T'; do
    render_wraps blk "PB" "$P" "$S" "${op//%T/$T}"
  done
done < <(target_forms "$P")
for T in '$CLAUDE_PROJECT_DIR/.claude/skills/a/SKILL.md' '"${CLAUDE_PROJECT_DIR}/.claude/skills/a/SKILL.md"'; do
  blk "PB-var" "$S" "cp x $T"
done

echo "--- must-allow: the same ops on a scratch copy (.claude/skills under a scratch dir) ---"
while IFS= read -r T; do
  for op in 'cp x %T' 'echo a > %T' 'tee %T' 'rm -f %T'; do
    render_wraps alw "SA" "$S" "$P" "${op//%T/$T}"
  done
done < <(target_forms "$S")

echo "--- must-block: other write ops, three forms each ---"
for op in 'mv x %T' 'echo a >> %T' 'tee -a %T <<< a' 'chmod 644 %T' 'install -m 644 x %T' \
          'dd if=x of=%T' 'sed -i s/a/b/ %T' 'ln -sf x %T' 'touch %T' 'truncate -s 0 %T' 'cat x 1> %T' 'cp -t %T x'; do
  for T in '.claude/skills/a/SKILL.md' '".claude/skills/a/SKILL.md"' "\"$P/.claude/skills/a/SKILL.md\""; do
    blk "PB-op" "$P" "${op//%T/$T}"
  done
  alw "SA-op" "$S" "${op//%T/\".claude/skills/a/SKILL.md\"}"
done

echo "--- the user root (HOME/.claude and CLAUDE_CONFIG_DIR) ---"
for T in '~/.claude/agents/z.md' '"$HOME/.claude/agents/z.md"' '${HOME}/.claude/hooks/h.js' "\"$H/.claude/agents/z.md\""; do
  blk "UB" "$S" "cp x $T"
  blk "UB" "$S" "echo a > $T"
done
alw "UA" "$S" "cp x \"$S/.claude/agents/z.md\""
blk "CB" "$S" "cp x \"$C/skills/a/SKILL.md\"" "CLAUDE_CONFIG_DIR=$C"
blk "CB" "$S" "echo a > $C/settings.json" "CLAUDE_CONFIG_DIR=$C"
alw "CA" "$S" "cp x \"$S/skills/a/SKILL.md\"" "CLAUDE_CONFIG_DIR=$C"

echo "--- commands and settings files ---"
blk "PB-cmd" "$P" 'cp x ".claude/commands/gsd/y.md"'
blk "PB-set" "$P" 'echo {} > .claude/settings.json'
blk "PB-set" "$P" "cp x '.claude/settings.local.json'"
blk "UB-set" "$S" 'cp x ~/.claude/settings.json'
alw "SA-set" "$S" 'cp x ".claude/settings.json"'

echo "--- cd, ancestors, globs, braces, find, variables, symlinks ---"
blk "cd-into"   "$P" 'cd .claude/skills && rm x'
blk "cd-parent" "$P" 'cd .claude && rm -rf skills'
blk "cd-semi"   "$P" "cd /nonexistent-dir-xyz; cp x .claude/skills/a/SKILL.md"
blk "cd-sub"    "$P" "(cd $S && true) && cp x .claude/skills/a/SKILL.md"
blk "cd-pipe"   "$P" "true | cd $S && cp x .claude/skills/a/SKILL.md"
alw "cd-scratch" "$P" "cd $S && cp x .claude/skills/a/SKILL.md"
alw "cd-scratch-semi" "$P" "cd $S; cp x .claude/skills/a/SKILL.md"
blk "anc-rm"    "$P" 'rm -rf .claude'
blk "anc-rm-q"  "$P" 'rm -rf ".claude"'
blk "anc-mv"    "$P" "mv .claude $S/z"
blk "anc-chmod" "$P" 'chmod -R a-w .claude'
alw "anc-scratch" "$P" "rm -rf $S/.claude"
alw "anc-home-dest" "$P" 'mv notes.txt ~/'
blk "glob"      "$P" 'rm -rf .claude/sk*'
blk "glob-dot"  "$P" 'rm -rf .c*'
alw "glob-star" "$P" 'rm -rf build/*'
blk "brace"     "$P" 'rm -rf .claude/{skills,tmp}'
blk "find"      "$P" "find .claude/skills -name '*.bak' -delete"
blk "find-exec" "$P" 'find .claude -name x -exec rm {} +'
blk "cp-dir"    "$P" "cp -r $S/.claude/skills .claude/"
blk "var"       "$P" 'D=.claude/skills; cp x "$D/a/SKILL.md"'
alw "var-scratch" "$P" "D=$S; cp x \"\$D/.claude/skills/a/SKILL.md\""
blk "var-unknown" "$S" 'cp x "$SOME_UNSET_VAR_X/.claude/skills/a/SKILL.md"'
blk "subst"     "$P" 'echo "$(cp x .claude/hooks/y.js)"'
blk "sh-heredoc" "$P" $'bash <<\'EOF\'\ncp x .claude/hooks/y.js\nEOF'
blk "sh-herestr" "$P" "sh <<< 'cp x .claude/hooks/y.js'"
blk "xargs"     "$P" "printf '%s' \".claude/skills/a/SKILL.md\" | xargs rm"
blk "symlink"   "$P" "cp x $S/link/skills/a/SKILL.md"
blk "redir-early" "$P" '> ".claude/hooks/y.js" echo a'

echo "--- floor kept (characterization: blocked today, left as is) ---"
blk "floor-cp-src" "$P" "cp .claude/skills/a/SKILL.md $S/x"
blk "floor-tee"    "$P" "cat .claude/hooks/x | tee $S/y"
blk "floor-ls"     "$P" "ls .claude/skills/x > $S/o"

echo "--- must-allow: reads, and protected paths named as prose ---"
alw "read"     "$P" 'cat .claude/skills/a/SKILL.md'
alw "read"     "$P" 'grep -rn foo .claude/skills/'
alw "prose"    "$P" 'git commit -m "update .claude/skills/a/SKILL.md"'
alw "prose"    "$P" 'git commit -m "cp x .claude/hooks/y.js"'
alw "prose"    "$P" 'echo "see .claude/agents/z.md" && cp a b'
alw "prose"    "$P" $'git commit -F - <<\'EOF\'\nfix: cp into .claude/skills/a/SKILL.md\nEOF'
alw "other"    "$P" "cp a b && echo done > $S/log"

echo "--- Write/Edit/MultiEdit by resolved path ---"
for t in Write Edit MultiEdit; do
  expect_block "FB $t abs"        "$(fp $t "$P/.claude/skills/a/SKILL.md" "$P")" "${ENVS[@]}"
  expect_block "FB $t rel"        "$(fp $t ".claude/agents/z.md" "$P")" "${ENVS[@]}"
  expect_block "FB $t dotdot"     "$(fp $t "$P/x/../.claude/hooks/h.js" "$S")" "${ENVS[@]}"
  expect_block "FB $t dblslash"   "$(fp $t "$P/.claude//commands/gsd/y.md" "$S")" "${ENVS[@]}"
  expect_block "FB $t home"       "$(fp $t "$H/.claude/skills/b/SKILL.md" "$S")" "${ENVS[@]}"
  expect_block "FB $t settings"   "$(fp $t "$P/.claude/settings.local.json" "$S")" "${ENVS[@]}"
  expect_block "FB $t symlink"    "$(fp $t "$S/link/skills/a/SKILL.md" "$S")" "${ENVS[@]}"
  expect_allow "FA $t scratch"    "$(fp $t "$S/.claude/skills/a/SKILL.md" "$P")" "${ENVS[@]}"
  expect_allow "FA $t scratch-rel" "$(fp $t ".claude/skills/a/SKILL.md" "$S")" "${ENVS[@]}"
  expect_allow "FA $t nested"     "$(fp $t "$S/deep/x/.claude/hooks/y.js" "$P")" "${ENVS[@]}"
done

echo "--- override unchanged ---"
alw "override" "$P" 'cp x ".claude/hooks/y.js"' SC_SELF_MOD=1
expect_allow "override Write" "$(fp Write "$P/.claude/skills/a/SKILL.md" "$P")" "${ENVS[@]}" SC_SELF_MOD=1

# The block message keeps its shape.
msg=$(_sterile_invoke "$(bp 'cp x ".claude/hooks/y.js"' "$P")" "${ENVS[@]}")
if printf '%s' "$msg" | grep -q 'Override: SC_SELF_MOD=1' && printf '%s' "$msg" | grep -q 'Path:' && printf '%s' "$msg" | grep -q 'Reason:   self-mod'; then
  echo "  PASS: message shape"; PASS=$((PASS+1))
else
  echo "  FAIL: message shape: $msg"; FAIL=$((FAIL+1))
fi

echo ""
echo "$PASS passed, $FAIL failed"
exit $FAIL
