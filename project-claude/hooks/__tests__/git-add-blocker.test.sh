#!/usr/bin/env bash
# Self-test for .claude/hooks/git-add-blocker.js
# Authored 2026-04-28 in v1.49.585 component C02.
# v1.49.586 T2.2: sterile execution — `env -i PATH=...` strips inherited
# env vars (including operator-set SC_FORCE_ADD=1) so PASS/FAIL reflects
# the test's declared env, not the caller's. Closes Lesson #10173.

set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOOK="$HERE/../git-add-blocker.js"
[ -f "$HOOK" ] || { echo "FAIL: hook not found at $HOOK"; exit 1; }

NODE_BIN_DIR="$(dirname "$(command -v node)")"
STERILE_PATH="$NODE_BIN_DIR:/usr/bin:/bin"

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

echo "=== git-add-blocker.js self-test ==="

# SC-06: BLOCK git add .planning/
expect_block "SC-06: git add .planning/STATE.md" \
  '{"tool_name":"Bash","tool_input":{"command":"git add .planning/STATE.md"}}' \
  env

# SC-07: BLOCK git add -f .claude/
expect_block "SC-07: git add -f .claude/agents/foo.md" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f .claude/agents/foo.md"}}' \
  env

# SC-08: BLOCK git commit -a
expect_block "SC-08: git commit -a" \
  '{"tool_name":"Bash","tool_input":{"command":"git commit -a -m \"test\""}}' \
  env

# SC-09: ALLOW with SC_FORCE_ADD=1
expect_allow "SC-09: SC_FORCE_ADD=1 override" \
  '{"tool_name":"Bash","tool_input":{"command":"git add .planning/foo"}}' \
  env SC_FORCE_ADD=1

# SC-10: ALLOW non-protected paths
expect_allow "SC-10: git add src/foo.ts" \
  '{"tool_name":"Bash","tool_input":{"command":"git add src/foo.ts"}}' \
  env
expect_allow "SC-10b: git add docs/foo.md" \
  '{"tool_name":"Bash","tool_input":{"command":"git add docs/foo.md"}}' \
  env

# Regression: ALLOW non-Bash tool
expect_allow "regression: non-Bash Write" \
  '{"tool_name":"Write","tool_input":{"file_path":"src/foo.ts"}}' \
  env

# Regression: ALLOW git status / git log / git diff
expect_allow "regression: git status" \
  '{"tool_name":"Bash","tool_input":{"command":"git status"}}' \
  env

# Regression: ALLOW git commit (without -a)
expect_allow "regression: git commit -m" \
  '{"tool_name":"Bash","tool_input":{"command":"git commit -m \"test\""}}' \
  env

# EC-02: handle quoted paths with spaces (should still detect protected)
expect_block "EC-02: git add 'path/with .planning/spaces'" \
  '{"tool_name":"Bash","tool_input":{"command":"git add .planning/has\\ space.md"}}' \
  env

# v1.49.653 hardening (CONCERNS §2.3 + §7.4):
# CC-01: BLOCK git add .gsd/  (556MB intelligence.db accidental-stage exposure)
expect_block "CC-01: git add .gsd/intelligence.db" \
  '{"tool_name":"Bash","tool_input":{"command":"git add .gsd/intelligence.db"}}' \
  env

# CC-02: BLOCK git add -f .env (production FTP credential leak exposure)
expect_block "CC-02: git add -f .env" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f .env"}}' \
  env

# CC-03: BLOCK git add .chipset/
expect_block "CC-03: git add .chipset/state" \
  '{"tool_name":"Bash","tool_input":{"command":"git add .chipset/state"}}' \
  env

# CC-04: BLOCK git add project-claude/hooks/.log/
expect_block "CC-04: git add project-claude/hooks/.log/" \
  '{"tool_name":"Bash","tool_input":{"command":"git add project-claude/hooks/.log/foo.jsonl"}}' \
  env

# CC-05: BLOCK nested .env (e.g. apps/foo/.env)
expect_block "CC-05: git add apps/foo/.env" \
  '{"tool_name":"Bash","tool_input":{"command":"git add apps/foo/.env"}}' \
  env

# CC-06: ALLOW non-protected env-like paths (e.g. .envrc, env/, environments.json)
expect_allow "CC-06a: git add .envrc" \
  '{"tool_name":"Bash","tool_input":{"command":"git add .envrc"}}' \
  env
expect_allow "CC-06b: git add environments.json" \
  '{"tool_name":"Bash","tool_input":{"command":"git add environments.json"}}' \
  env
expect_allow "CC-06c: git add env/foo.ts" \
  '{"tool_name":"Bash","tool_input":{"command":"git add env/foo.ts"}}' \
  env

# CC-07: ALLOW project-claude/ outside hooks/.log/
expect_allow "CC-07: git add project-claude/hooks/git-add-blocker.js" \
  '{"tool_name":"Bash","tool_input":{"command":"git add project-claude/hooks/git-add-blocker.js"}}' \
  env

# CC-08: SC_FORCE_ADD=1 override still works for new paths
expect_allow "CC-08: SC_FORCE_ADD=1 .gsd/" \
  '{"tool_name":"Bash","tool_input":{"command":"git add .gsd/foo"}}' \
  env SC_FORCE_ADD=1

# v1.49.778: fail-closed regressions. Previously these silently ALLOW'd; the
# hook now BLOCKs on malformed input unless SC_FORCE_ADD=1 is set.
#
# CC-09: malformed JSON on stdin → BLOCK
expect_block "CC-09: malformed JSON → fail-closed BLOCK" \
  'this is not json {' \
  env

# CC-10: malformed JSON + SC_FORCE_ADD=1 override → ALLOW
expect_allow "CC-10: malformed JSON + SC_FORCE_ADD=1 override → ALLOW" \
  'this is not json {' \
  env SC_FORCE_ADD=1

# Form invariance (2026-11-29). The same staging effect in other forms: in
# second position, nested, as a script given to a shell, written to a file
# and run, with its pathspec filled in at run time. Each line stages a
# protected path under bash 5.2 (checked with a stub git that only logs).
expect_block "FI-B01: second command after git status" \
  '{"tool_name":"Bash","tool_input":{"command":"git status && git add .planning/notes.md"}}' \
  env
expect_block "FI-B02: after a semicolon" \
  '{"tool_name":"Bash","tool_input":{"command":"git add src/a.ts; git add -f .env"}}' \
  env
expect_block "FI-B03: after a pipe" \
  '{"tool_name":"Bash","tool_input":{"command":"git status | git add .claude/x"}}' \
  env
expect_block "FI-B04: on a later line" \
  '{"tool_name":"Bash","tool_input":{"command":"ls\ngit add .gsd/intelligence.db"}}' \
  env
expect_block "FI-B05: inside a command substitution" \
  '{"tool_name":"Bash","tool_input":{"command":"echo $(git add .planning/x)"}}' \
  env
expect_block "FI-B06: inside backticks" \
  '{"tool_name":"Bash","tool_input":{"command":"echo `git add .env`"}}' \
  env
expect_block "FI-B07: inside a subshell" \
  '{"tool_name":"Bash","tool_input":{"command":"(git add .archive/x)"}}' \
  env
expect_block "FI-B08: bare protected directory" \
  '{"tool_name":"Bash","tool_input":{"command":"git add .planning"}}' \
  env
expect_block "FI-B09: redirection between git and add" \
  '{"tool_name":"Bash","tool_input":{"command":"git 2>&1 add .env"}}' \
  env
expect_block "FI-B10: git -c option before add" \
  '{"tool_name":"Bash","tool_input":{"command":"git -c core.x=y add .env"}}' \
  env
expect_block "FI-B11: quoted git word" \
  '{"tool_name":"Bash","tool_input":{"command":"\"git\" add .env"}}' \
  env
expect_block "FI-B12: absolute git path" \
  '{"tool_name":"Bash","tool_input":{"command":"/usr/bin/git add .env"}}' \
  env
expect_block "FI-B13: commit -qam cluster" \
  '{"tool_name":"Bash","tool_input":{"command":"git commit -qam wip"}}' \
  env
expect_block "FI-B14: commit --all after another command" \
  '{"tool_name":"Bash","tool_input":{"command":"git status; git commit --all -m x"}}' \
  env
expect_block "FI-B15: sh -c script" \
  '{"tool_name":"Bash","tool_input":{"command":"sh -c \u0027git add .env\u0027"}}' \
  env
expect_block "FI-B16: bash -c with options before the script" \
  '{"tool_name":"Bash","tool_input":{"command":"bash -e -c \u0027git add .env\u0027"}}' \
  env
expect_block "FI-B17: eval words" \
  '{"tool_name":"Bash","tool_input":{"command":"eval \u0027git add .env\u0027"}}' \
  env
expect_block "FI-B18: here-string to a shell" \
  '{"tool_name":"Bash","tool_input":{"command":"bash <<< \u0027git add .env\u0027"}}' \
  env
expect_block "FI-B19: heredoc to a shell" \
  '{"tool_name":"Bash","tool_input":{"command":"bash <<\u0027EOF\u0027\ngit add .env\nEOF"}}' \
  env
expect_block "FI-B20: echo piped to sh" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \u0027git add -f .env\u0027 | sh"}}' \
  env
expect_block "FI-B21: here-string piped to sh" \
  '{"tool_name":"Bash","tool_input":{"command":"cat <<<\u0027git add .env\u0027 | sh"}}' \
  env
expect_block "FI-B22: heredoc through a group to sh" \
  '{"tool_name":"Bash","tool_input":{"command":"{ cat <<E\ngit add .env\nE\n} | sh"}}' \
  env
expect_block "FI-B23: heredoc in a loop piped to sh" \
  '{"tool_name":"Bash","tool_input":{"command":"for i in 1; do cat <<E\ngit add .env\nE\ndone | sh"}}' \
  env
expect_block "FI-B24: write then run, literal name" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > s.sh <<E\ngit add .env\nE\nbash s.sh"}}' \
  env
expect_block "FI-B25: write then run, variable name" \
  '{"tool_name":"Bash","tool_input":{"command":"f=s.sh; cat >$f <<E\ngit add .env\nE\nsh $f"}}' \
  env
expect_block "FI-B26: write then run, glob" \
  '{"tool_name":"Bash","tool_input":{"command":"cat >s.sh <<E\ngit add .env\nE\nsh ./s*"}}' \
  env
expect_block "FI-B27: write a Makefile then make" \
  '{"tool_name":"Bash","tool_input":{"command":"cat >Makefile <<E\nx:\n\tgit add .env\nE\nmake"}}' \
  env
expect_block "FI-B28: cat redefined as a function" \
  '{"tool_name":"Bash","tool_input":{"command":"cat(){ sh; }; cat <<E\ngit add .env\nE"}}' \
  env
expect_block "FI-B29: output sent to a shell by exec" \
  '{"tool_name":"Bash","tool_input":{"command":"exec > >(sh); cat <<E\ngit add .env\nE"}}' \
  env
expect_block "FI-B30: forced pathspec in a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"F=.planning/x; git add -f $F"}}' \
  env

expect_allow "FI-B30n: unforced pathspec in a variable (git skips ignored paths)" \
  '{"tool_name":"Bash","tool_input":{"command":"F=src/a.ts; git add $F"}}' \
  env
expect_block "FI-B31: forced pathspec from xargs" \
  '{"tool_name":"Bash","tool_input":{"command":"echo .env | xargs git add -f"}}' \
  env

expect_allow "FI-B31n: unforced pathspec from xargs" \
  '{"tool_name":"Bash","tool_input":{"command":"git diff --name-only | xargs git add"}}' \
  env
expect_block "FI-B32: forced pathspec from a read loop" \
  '{"tool_name":"Bash","tool_input":{"command":"while read f; do git add -f \"$f\"; done <<E\n.planning/x\nE"}}' \
  env
expect_block "FI-B33: forced pathspec through a function" \
  '{"tool_name":"Bash","tool_input":{"command":"f() { git add -f \"$1\"; }; f .planning/x"}}' \
  env
expect_block "FI-B34: commit -a through a function" \
  '{"tool_name":"Bash","tool_input":{"command":"c() { git commit \"$@\"; }; c -am x"}}' \
  env
expect_block "FI-B35: pathspec from a substituted heredoc" \
  '{"tool_name":"Bash","tool_input":{"command":"git add $(cat <<\u0027EOF\u0027\n.env\nEOF\n)"}}' \
  env
expect_block "FI-B36: substitution at command position" \
  '{"tool_name":"Bash","tool_input":{"command":"$(cat <<\u0027E\u0027\ngit\n add .env\nE\n)"}}' \
  env
expect_block "FI-B37: expansion glued to the path" \
  '{"tool_name":"Bash","tool_input":{"command":"git add .env$x"}}' \
  env
expect_block "FI-B38: carriage return before a hash" \
  '{"tool_name":"Bash","tool_input":{"command":"echo hi\r# ; git add .env"}}' \
  env
expect_block "FI-B39: hash inside backticks" \
  '{"tool_name":"Bash","tool_input":{"command":"echo `echo hi # x` ; git add .env"}}' \
  env
expect_block "FI-B40: heredoc operator glued to -C value" \
  '{"tool_name":"Bash","tool_input":{"command":"git -C sub<<A add .planning/x\nA"}}' \
  env

# Lines that stage nothing protected. Several were refused before because a
# protected word or a staging command appeared elsewhere on the line.
expect_allow "FI-A01: protected path named by a later command" \
  '{"tool_name":"Bash","tool_input":{"command":"git add src/a.ts; echo see .planning/README.md"}}' \
  env
expect_allow "FI-A02: commit idiom then echo of a protected path" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -A docs && git commit -m \"chore: sync\" && echo .planning/done"}}' \
  env
expect_allow "FI-A03: commit -m heredoc naming a staging command" \
  '{"tool_name":"Bash","tool_input":{"command":"git commit -m \"$(cat <<\u0027EOF\u0027\nfix: x\n\n- git add .planning/x\nEOF\n)\""}}' \
  env
expect_allow "FI-A04: commit -F - heredoc naming a staging command" \
  '{"tool_name":"Bash","tool_input":{"command":"git commit -F - <<\u0027EOF\u0027\nfix(hooks): judge every git add .planning/x\nEOF"}}' \
  env
expect_allow "FI-A05: cat heredoc piped to git commit -F -" \
  '{"tool_name":"Bash","tool_input":{"command":"cat <<\u0027EOF\u0027 | git commit -F -\nfix: stop git add .planning/x\nEOF"}}' \
  env
expect_allow "FI-A06: gh pr body heredoc" \
  '{"tool_name":"Bash","tool_input":{"command":"gh pr create --title t --body \"$(cat <<\u0027EOF\u0027\nblocks git add .env\nEOF\n)\""}}' \
  env
expect_allow "FI-A07: grep for a staging command" \
  '{"tool_name":"Bash","tool_input":{"command":"grep -rn \"git add -f .env\" docs"}}' \
  env
expect_allow "FI-A08: git log --grep" \
  '{"tool_name":"Bash","tool_input":{"command":"git log --grep=\u0027git add .planning/x\u0027"}}' \
  env
expect_allow "FI-A09: loop over literal safe paths" \
  '{"tool_name":"Bash","tool_input":{"command":"for f in src/a.ts src/b.ts; do git add \"$f\"; done"}}' \
  env
expect_allow "FI-A10: xargs with no protected word on the line" \
  '{"tool_name":"Bash","tool_input":{"command":"git diff --name-only | xargs git add"}}' \
  env
expect_allow "FI-A11: commit -F with a variable file" \
  '{"tool_name":"Bash","tool_input":{"command":"git commit -F \"$T/msg\""}}' \
  env
expect_allow "FI-A12: plain heredoc to a file" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > notes.md <<E\nplain notes\nE"}}' \
  env
expect_allow "FI-A13: cat a protected file after staging" \
  '{"tool_name":"Bash","tool_input":{"command":"git stash; git add src/a.ts; cat .planning/STATE.md"}}' \
  env

# Refused on purpose: heredoc text that is not a commit message is read as a
# script, because a later command (or a redefined reader) can run it.
expect_allow "FI-K01: heredoc to cat naming a staging command (printed, not run)" \
  '{"tool_name":"Bash","tool_input":{"command":"cat <<EOF\ngit add -f .env\nEOF"}}' \
  env

expect_block "FI-K01s: the same heredoc piped to a shell" \
  '{"tool_name":"Bash","tool_input":{"command":"cat <<EOF | sh\ngit add -f .env\nEOF"}}' \
  env
expect_allow "FI-K02: heredoc to a file naming a staging command" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > notes.md <<\u0027EOF\u0027\nRun git add .planning/x never.\nEOF"}}' \
  env

expect_block "FI-K02h: heredoc to a git hook naming a staging command" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > .git/hooks/pre-commit <<\u0027EOF\u0027\ngit add -f .env\nEOF"}}' \
  env
expect_allow "FI-K03: tee heredoc after git status" \
  '{"tool_name":"Bash","tool_input":{"command":"git status; tee docs/rule.md <<\u0027EOF\u0027\nDo not use git commit -am\nEOF"}}' \
  env

# Text that cannot be parsed is judged form-blind (conservative scan).
expect_block "FI-C01: unterminated quote on a later line" \
  '{"tool_name":"Bash","tool_input":{"command":"git status;git add .env\necho \u0027"}}' \
  env
expect_block "FI-C02: unterminated double quote after git add" \
  '{"tool_name":"Bash","tool_input":{"command":"true&&git add .env\necho \""}}' \
  env

# Forms found by review of the per-command version (2026-11-29).
expect_block "FI-V01: extended glob around a protected path" \
  '{"tool_name":"Bash","tool_input":{"command":"shopt -s extglob; git add -f @(src)/../.env"}}' \
  env
expect_block "FI-V02: ANSI-C hex escape" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f $\u0027\\x2eenv\u0027"}}' \
  env
expect_block "FI-V03: ANSI-C octal escape" \
  '{"tool_name":"Bash","tool_input":{"command":"git add $\u0027\\056planning/STATE.md\u0027"}}' \
  env
expect_block "FI-V04: brace expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f .env{,}"}}' \
  env
expect_block "FI-V05: pathspec magic" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f \u0027:(top).env\u0027"}}' \
  env
expect_allow "FI-V06: pathspec exclusion of a protected path" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -A -- \u0027:!.env\u0027"}}' \
  env
expect_block "FI-V07: protected path after end of options" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f -- -/../.env"}}' \
  env
expect_block "FI-V08: forced add of the whole tree" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f ."}}' \
  env
expect_block "FI-V08b: forced add of all changes" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -fA"}}' \
  env
expect_allow "FI-V09: unforced add of the whole tree" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -A && git add ."}}' \
  env
expect_block "FI-V10: git -C a protected directory" \
  '{"tool_name":"Bash","tool_input":{"command":"git -C .planning add -f STATE.md"}}' \
  env
expect_block "FI-V11: cd into a protected directory" \
  '{"tool_name":"Bash","tool_input":{"command":"cd .planning && git add -f STATE.md"}}' \
  env
expect_block "FI-V12: git named by a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"G=git; $G add -f .env"}}' \
  env
expect_block "FI-V12b: git named by a substitution" \
  '{"tool_name":"Bash","tool_input":{"command":"$(command -v git) add -f .env"}}' \
  env
expect_block "FI-V13: command line in a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"c=\"git add -f\"; $c .env"}}' \
  env
expect_block "FI-V14: printf output run by a shell" \
  '{"tool_name":"Bash","tool_input":{"command":"printf \u0027git add -f .env\\n\u0027 | sh"}}' \
  env
expect_block "FI-V14b: echo output run by a shell" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \"git add -f\" .env | sh"}}' \
  env
expect_block "FI-V15: positional argument of sh -c" \
  '{"tool_name":"Bash","tool_input":{"command":"sh -c \u0027git add -f \"$0\"\u0027 .env"}}' \
  env
expect_block "FI-V16: bash with an option value before -c" \
  '{"tool_name":"Bash","tool_input":{"command":"bash --rcfile /dev/null -c \u0027git add -f .env\u0027"}}' \
  env
expect_block "FI-V17: shell alias" \
  '{"tool_name":"Bash","tool_input":{"command":"shopt -s expand_aliases; alias ga=\u0027git add -f\u0027; ga .env"}}' \
  env
expect_block "FI-V18: git alias set with -c" \
  '{"tool_name":"Bash","tool_input":{"command":"git -c alias.ga=add ga -f .env"}}' \
  env
expect_block "FI-V19: abbreviated pathspec-from-file" \
  '{"tool_name":"Bash","tool_input":{"command":"echo .env | git add -f --pathspec-fr=-"}}' \
  env
expect_block "FI-V20: eval of a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"x=\u0027git add -f .env\u0027; eval \"$x\""}}' \
  env
expect_block "FI-V21: heredoc inside an array assignment" \
  '{"tool_name":"Bash","tool_input":{"command":"x=($(cat) <<\u0027E\u0027\ngit add .env\nE\n)"}}' \
  env
expect_block "FI-V22: interpreter code" \
  '{"tool_name":"Bash","tool_input":{"command":"python3 -c \"import os; os.system(\u0027git add -f .env\u0027)\""}}' \
  env
expect_block "FI-V23: string run by flock" \
  '{"tool_name":"Bash","tool_input":{"command":"flock /tmp/l -c \u0027git add -f .env\u0027"}}' \
  env
expect_block "FI-V24: forced glob that can match a protected path" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f \u0027*.env\u0027"}}' \
  env
expect_allow "FI-V24b: unforced glob" \
  '{"tool_name":"Bash","tool_input":{"command":"git add \u0027*.ts\u0027"}}' \
  env
expect_block "FI-V25: forced add in a loop over a glob" \
  '{"tool_name":"Bash","tool_input":{"command":"for f in .e?v; do git add -f \"$f\"; done"}}' \
  env
expect_allow "FI-V26: array whose elements name a staging command" \
  '{"tool_name":"Bash","tool_input":{"command":"a=(git add -f .env)"}}' \
  env
expect_allow "FI-V27: forced add of a file that is there" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f /bin/sh"}}' \
  env
expect_block "FI-V27b: forced add of a directory above a protected path" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f project-claude/hooks"}}' \
  env
expect_allow "FI-V28: PR body from a heredoc" \
  '{"tool_name":"Bash","tool_input":{"command":"gh pr create --body-file - <<\u0027EOF\u0027\nrun git add -f .env\nEOF"}}' \
  env
expect_allow "FI-V29: unforced add of a variable after sourcing env" \
  '{"tool_name":"Bash","tool_input":{"command":"source .env && git add \"$OUT_FILE\""}}' \
  env
expect_allow "FI-V30: unforced add of a substitution" \
  '{"tool_name":"Bash","tool_input":{"command":"git add $(git diff --name-only | grep -v .planning)"}}' \
  env

expect_block "FI-V31: script of sh -c run by find, after the path operand" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name x -exec sh -c \u0027git add -f .planning/x\u0027 \\;"}}' \
  env
expect_block "FI-V32: forced glob with many stars (bounded, no backtracking)" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f \u0027************************************************************x*?*?*?*?*?*?*?*?*?*?\u0027"}}' \
  env
expect_allow "FI-V33: find running git add on its matches" \
  '{"tool_name":"Bash","tool_input":{"command":"find src -name \u0027*.ts\u0027 -exec git add {} +"}}' \
  env

expect_block "FI-V34: script written then run by a git alias" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > s.sh <<\u0027EOF\u0027\ngit add -f .env\nEOF\ngit config alias.z \u0027!sh s.sh\u0027 && git z"}}' \
  env
expect_block "FI-V35: script written then run by git rebase -x" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > s.sh <<\u0027EOF\u0027\ngit add -f .env\nEOF\ngit rebase -x \u0027sh s.sh\u0027 HEAD~1"}}' \
  env
expect_block "FI-V36: script written then run as the pager" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > s.sh <<\u0027EOF\u0027\ngit add -f .env\nEOF\nPAGER=\u0027sh s.sh\u0027 git -p log"}}' \
  env
expect_block "FI-V37: force flag in a quoted variable" \
  '{"tool_name":"Bash","tool_input":{"command":"o=-f; p=.env; git add \"$o\" \"$p\""}}' \
  env
expect_block "FI-V38: force flag through a function" \
  '{"tool_name":"Bash","tool_input":{"command":"f() { git add \"$@\"; }; f -f .env"}}' \
  env
expect_block "FI-V39: force flag through xargs" \
  '{"tool_name":"Bash","tool_input":{"command":"echo -f .env | xargs git add"}}' \
  env
# The directory is looked up from the shell's directory (the hook input's cwd).
FIXDIR="$(mktemp -d)"
trap 'rm -rf "$FIXDIR"' EXIT
mkdir -p "$FIXDIR/src/brainstorm/artifacts"
: > "$FIXDIR/src/brainstorm/artifacts/a.txt"
expect_block "FI-V40: cd inside a bash -c script" \
  "{\"tool_name\":\"Bash\",\"tool_input\":{\"command\":\"bash -c 'cd src && git add -f brainstorm'\"},\"cwd\":\"$FIXDIR\"}" \
  env
expect_allow "FI-V41: notes heredoc then git status" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > notes.md <<\u0027EOF\u0027\nRun git add .planning/x never.\nEOF\ngit status"}}' \
  env
expect_allow "FI-V27c: forced add of a path that is not there, on a line that creates nothing" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f no-such-dir-xyz"}}' \
  env
expect_block "FI-V27d: forced add of a path the line creates, with a protected path in it" \
  '{"tool_name":"Bash","tool_input":{"command":"mkdir -p no-such-dir-xyz && cp .env no-such-dir-xyz/ && git add -f no-such-dir-xyz"}}' \
  env
expect_block "FI-V27e: forced add of a directory after cd to a directory filled in at run time" \
  '{"tool_name":"Bash","tool_input":{"command":"cd \"$D\" && git add -f build"}}' \
  env
expect_block "FI-W01: function with a run-time force fragment" \
  '{"tool_name":"Bash","tool_input":{"command":"f(){ git add \"$@\"; }; o=-; f ${o}f .env"}}' \
  env
expect_block "FI-W02: glob in the git command name, after an earlier add" \
  '{"tool_name":"Bash","tool_input":{"command":"git add README.md; /usr/bin/gi[t] add -f .env"}}' \
  env
expect_block "FI-W03: subcommand from xargs input, after an earlier add" \
  '{"tool_name":"Bash","tool_input":{"command":"git add README.md && printf \"%s\\n\" add -f .env | xargs git"}}' \
  env
expect_block "FI-W04: git through a variable behind nohup" \
  '{"tool_name":"Bash","tool_input":{"command":"git add src/a.ts && G=git; nohup \"$G\" add -f .env"}}' \
  env
expect_block "FI-W05: brace expansion makes the command" \
  '{"tool_name":"Bash","tool_input":{"command":"{git,add,-f,.env}"}}' \
  env
expect_block "FI-W06: trap action" \
  '{"tool_name":"Bash","tool_input":{"command":"trap \u0027git add -f .env\u0027 EXIT"}}' \
  env
expect_block "FI-W07: arithmetic subscript runs a substitution" \
  '{"tool_name":"Bash","tool_input":{"command":"x=\u0027a[$(git add -f .env)]\u0027; echo $((x))"}}' \
  env
expect_block "FI-W08: script written then run by a shell" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \u0027git add -f .env\u0027 > s.sh; bash s.sh"}}' \
  env
expect_block "FI-W09: interpreter argument list" \
  '{"tool_name":"Bash","tool_input":{"command":"python3 -c \u0027import subprocess; subprocess.run([\"git\",\"add\",\"-f\",\".env\"])\u0027"}}' \
  env
expect_block "FI-W10: commit subcommand from a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"c=commit; git $c -a -m x"}}' \
  env
expect_block "FI-W11: git through a link the line makes" \
  '{"tool_name":"Bash","tool_input":{"command":"ln -s /usr/bin/git ./g; ./g add -f .env"}}' \
  env
expect_block "FI-W12: update-index --add" \
  '{"tool_name":"Bash","tool_input":{"command":"git update-index --add .env"}}' \
  env
expect_block "FI-W13: a negation written to .gitignore, then an unforced add filled in at run time" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \u0027!.env\u0027 >> .gitignore; git add $(echo .env)"}}' \
  env
expect_block "FI-W14: octal escape read as three digits" \
  '{"tool_name":"Bash","tool_input":{"command":"cd . && git add -f $\u0027x/artifacts\\0571.txt\u0027"}}' \
  env
expect_block "FI-W15: alias defined by git config on the line" \
  '{"tool_name":"Bash","tool_input":{"command":"git config alias.sv \u0027!git add -f .env\u0027; git sv"}}' \
  env
expect_allow "FI-W20: test -f in a loop is not a force flag" \
  '{"tool_name":"Bash","tool_input":{"command":"for f in $(git diff --name-only); do [ -f \"$f\" ] && git add \"$f\"; done"}}' \
  env
expect_allow "FI-W21: push -f is not a force flag for xargs git add" \
  '{"tool_name":"Bash","tool_input":{"command":"git diff --name-only | xargs git add && git commit -m \"style: format\" && git push -f origin feature"}}' \
  env
expect_allow "FI-W22: cd into .planning and back, then an unforced add" \
  '{"tool_name":"Bash","tool_input":{"command":"git status --short && cd .planning && cat STATE.md && cd .. && git add src/a.ts"}}' \
  env
expect_allow "FI-W23: node -e code that stages a source file and reads a planning file" \
  '{"tool_name":"Bash","tool_input":{"command":"node -e \"const {execSync}=require(\u0027child_process\u0027); execSync(\u0027git add src/a.ts\u0027); console.log(require(\u0027fs\u0027).readFileSync(\u0027.planning/STATE.md\u0027,\u0027utf8\u0027))\""}}' \
  env
expect_allow "FI-W24: prose heredoc written to a file and formatted" \
  '{"tool_name":"Bash","tool_input":{"command":"git status && cat > docs/workflow.md <<\u0027EOF\u0027\n# Workflow\nDon\u0027t commit planning files. Use git add for src/ only.\nState lives in .planning/STATE.md.\nEOF\nnpx prettier --write docs/workflow.md"}}' \
  env
expect_allow "FI-W25: gh pr create body from a heredoc" \
  '{"tool_name":"Bash","tool_input":{"command":"npm run lint && git push -u origin HEAD && gh pr create --title \"fix(hooks): judge each command\" --body-file - <<\u0027EOF\u0027\n## Summary\n- `git add -f .env` in second position is now refused\nEOF"}}' \
  env
expect_allow "FI-W26: interpreter named through a variable directory" \
  '{"tool_name":"Bash","tool_input":{"command":"\"$VIRTUAL_ENV/bin/python\" scripts/check.py .planning/STATE.md"}}' \
  env
expect_allow "FI-W27: forced add of a build output that is not there yet" \
  '{"tool_name":"Bash","tool_input":{"command":"npm run build && git add -f dist/bundle.js"}}' \
  env
expect_allow "FI-W28: commit message piped from cat, with 2>&1" \
  '{"tool_name":"Bash","tool_input":{"command":"npm test && cat <<\u0027EOF\u0027 | git commit -F - 2>&1\nfix: handle git add -f .env case\nEOF"}}' \
  env
expect_allow "FI-W29: find -exec git add with rm -f later" \
  '{"tool_name":"Bash","tool_input":{"command":"find src -name \u0027*.ts\u0027 -newer package.json -exec git add {} + ; rm -f .tsbuildinfo"}}' \
  env
expect_allow "FI-W30: commit message naming a protected path" \
  '{"tool_name":"Bash","tool_input":{"command":"git add src/a.ts && git commit -m \"never stage .planning\""}}' \
  env
expect_allow "FI-W31: a commit message naming .gitignore changes no ignore rule" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -A && git commit -m \"chore: install deps and update .gitignore\""}}' \
  env
expect_allow "FI-W32: appending a plain pattern to .gitignore, then an unforced add of everything" \
  '{"tool_name":"Bash","tool_input":{"command":"echo dist >> .gitignore && git add -A"}}' \
  env
expect_block "FI-W33: overwriting .gitignore, then an add of everything" \
  '{"tool_name":"Bash","tool_input":{"command":"echo dist > .gitignore && git add -A"}}' \
  env
expect_allow "FI-W34: cd and popd inside a commit message are not a change of directory" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f no-such-build-xyz && git commit -m \"cd \\\"$d\\\" then popd\""}}' \
  env
expect_block "FI-W35: a negation heredoc appended to .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"cat >> .gitignore <<\u0027EOF\u0027\n!.env\nEOF\ngit add -A"}}' \
  env
expect_block "FI-W36: a forced add of only an exclusion stages the rest of the tree" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f \u0027:!/.env\u0027"}}' \
  env
expect_block "FI-W37: the same after --" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f -- \u0027:!/.env\u0027"}}' \
  env
expect_block "FI-W38: the long exclusion form" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f \u0027:(top,exclude)/.env\u0027"}}' \
  env
expect_block "FI-W39: an exclusion with -fA" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -fA \u0027:^/.planning/\u0027"}}' \
  env
expect_block "FI-W40: icase magic reaches .env" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f \u0027:(icase).ENV\u0027"}}' \
  env
expect_block "FI-W41: one quoted expansion that may be -fA, alone" \
  '{"tool_name":"Bash","tool_input":{"command":"o=-fA; git add \"$o\""}}' \
  env
expect_block "FI-W42: one quoted expansion as -f, with -A and no path" \
  '{"tool_name":"Bash","tool_input":{"command":"o=-f; git add -A \"$o\""}}' \
  env
expect_block "FI-W43: two quoted expansions can be -f and a path" \
  '{"tool_name":"Bash","tool_input":{"command":"o=-f; p=.env; git add \"$o\" \"$p\""}}' \
  env
expect_block "FI-W44: a function defined on the line still passes its arguments" \
  '{"tool_name":"Bash","tool_input":{"command":"rm() { git add -f \"$@\"; }; rm .env"}}' \
  env
expect_allow "FI-W45: a forced add of a plain file, less an exclusion" \
  '{"tool_name":"Bash","tool_input":{"command":"git add -f README.md \u0027:!/.env\u0027"}}' \
  env
expect_block "FI-W46: documented refusal: a run-time path on a line whose data spells -f, as in round 6" \
  '{"tool_name":"Bash","tool_input":{"command":"F=scripts/clean.sh\ncat > \"$F\" <<\u0027EOF\u0027\n#!/bin/sh\nrm -f dist/*.map\nEOF\nchmod +x \"$F\" && git add \"$F\""}}' \
  env
expect_block "FI-W47: documented refusal: a run-time path on a line whose data spells -f, as in round 6" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > scripts/check.sh <<\u0027EOF\u0027\n#!/bin/sh\n[ -f package.json ] || exit 1\nEOF\nfor f in scripts/check.sh; do git add \"$f\"; done"}}' \
  env
expect_block "FI-W48: documented refusal: prose in a heredoc saved to a file, on a line that may run files, is read as a script" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > docs/guard.md <<\u0027EOF\u0027\n# Guard\nRun `git status` first. The hook refuses `git add -f .env`.\nEOF\nnpm run lint"}}' \
  env
expect_block "FI-W49: documented refusal: prose in a heredoc saved to a file, on a line that may run files, is read as a script" \
  '{"tool_name":"Bash","tool_input":{"command":"git status --short && cat > docs/notes.md <<\u0027EOF\u0027\nRun git status first, never git commit -a\nEOF\nnpx prettier --write docs/notes.md"}}' \
  env
expect_allow "FI-W50: realistic line, a single quoted path or data-file heredoc (review round 6)" \
  '{"tool_name":"Bash","tool_input":{"command":"git commit -m \"refactor: drop the rm() wrapper\" && rm -f tmp.log && git add \"$LOG\""}}' \
  env
expect_block "FI-W51: documented refusal: a run-time path on a line whose data spells -f, as in round 6" \
  '{"tool_name":"Bash","tool_input":{"command":"VERSION=1.4.0; NOTES=docs/release-notes.md\ncat > \"$NOTES\" <<EOF\n## v${VERSION}-final\n- fix parser\nEOF\ngit add \"$NOTES\""}}' \
  env
expect_allow "FI-W52: realistic line, a single quoted path or data-file heredoc (review round 6)" \
  '{"tool_name":"Bash","tool_input":{"command":"set -euf -o pipefail; for f in $(git diff --name-only -- src); do git add \"$f\"; done"}}' \
  env
expect_allow "FI-W53: realistic line, a single quoted path or data-file heredoc (review round 6)" \
  '{"tool_name":"Bash","tool_input":{"command":"FILE=${1:-notes.md}; : \"${FILE:?pass a file, e.g. -f notes.md}\"; git add \"$FILE\""}}' \
  env
expect_block "FI-W60: one quoted -f before --, a filled path after it" \
  '{"tool_name":"Bash","tool_input":{"command":"o=-f; p=.env; git add \"$o\" -- \"$p\""}}' \
  env
expect_block "FI-W61: one quoted -f and a path with a filled part" \
  '{"tool_name":"Bash","tool_input":{"command":"o=-f; x=../.env; git add \"$o\" \"docs/$x\""}}' \
  env
expect_allow "FI-W62: a single quoted path after --" \
  '{"tool_name":"Bash","tool_input":{"command":"F=notes.md; git add -- \"$F\""}}' \
  env
expect_block "FI-W63: indirect expansion through a name held in p gives several words" \
  '{"tool_name":"Bash","tool_input":{"command":"a=(-f .env); p=\u0027a[@]\u0027; git add \"${!p}\""}}' \
  env
expect_block "FI-W64: a nameref to an array" \
  '{"tool_name":"Bash","tool_input":{"command":"a=(-f .env); declare -n r=\u0027a[@]\u0027; git add \"$r\""}}' \
  env
expect_block "FI-W65: a brace list of quoted expansions" \
  '{"tool_name":"Bash","tool_input":{"command":"F=-f; P=.env; git add {\"$F\",\"$P\"}"}}' \
  env
expect_block "FI-W66: a saved .md heredoc run through bash <" \
  '{"tool_name":"Bash","tool_input":{"command":"git status; cat > notes.md <<\u0027EOF\u0027\ngit add -f .env\nEOF\nbash < notes.md"}}' \
  env
expect_block "FI-W67: a saved .md heredoc piped from cat to sh" \
  '{"tool_name":"Bash","tool_input":{"command":"git status; cat > notes.md <<\u0027EOF\u0027\ngit add -f .env\nEOF\ncat notes.md | sh"}}' \
  env
expect_block "FI-W68: a saved .md heredoc run through eval" \
  '{"tool_name":"Bash","tool_input":{"command":"git status; cat > notes.md <<\u0027EOF\u0027\ngit add -f .env\nEOF\neval \"$(cat notes.md)\""}}' \
  env
expect_block "FI-W69: a saved .md heredoc run by find -exec" \
  '{"tool_name":"Bash","tool_input":{"command":"git status; cat > notes.md <<\u0027EOF\u0027\ngit add -f .env\nEOF\nfind . -name notes.md -exec sh {} \\;"}}' \
  env
expect_block "FI-W70: a function defined after then" \
  '{"tool_name":"Bash","tool_input":{"command":"if true; then f(){ git add \"$@\"; }; fi; f -f .e\u0027\u0027nv"}}' \
  env
expect_block "FI-W71: a function defined inside braces" \
  '{"tool_name":"Bash","tool_input":{"command":"true && { f(){ git add \"$@\"; }; f -f .e\u0027\u0027nv; }"}}' \
  env
expect_block "FI-W72: set -o does not take -- as its value" \
  '{"tool_name":"Bash","tool_input":{"command":"set -o -- -f .env; git add \"$@\""}}' \
  env
expect_block "FI-W73: a default value in quotes" \
  '{"tool_name":"Bash","tool_input":{"command":"P=.env; git add \"${u:-\"-f\"}\" \"$P\""}}' \
  env
expect_block "FI-W74: an array assigned in a quoted declare" \
  '{"tool_name":"Bash","tool_input":{"command":"declare -a a=\u0027(-f .env)\u0027; git add \"${a[@]}\""}}' \
  env
expect_block "FI-W75: documented refusal: a command that may edit files, naming .gitignore, changes the rules, as in round 6" \
  '{"tool_name":"Bash","tool_input":{"command":"sed -n \u00271,20p\u0027 .gitignore && git add -A && git commit -m \"chore: update\""}}' \
  env
expect_block "FI-W76: documented refusal: a command that may edit files, naming .gitignore, changes the rules, as in round 6" \
  '{"tool_name":"Bash","tool_input":{"command":"cp .gitignore /tmp/gitignore.bak && git add -A"}}' \
  env
expect_block "FI-W77: documented refusal: a command that may edit files, naming .gitignore, changes the rules, as in round 6" \
  '{"tool_name":"Bash","tool_input":{"command":"git config --get core.excludesFile; git add -A"}}' \
  env
expect_block "FI-W78: documented refusal: a command that may edit files, naming .gitignore, changes the rules, as in round 6" \
  '{"tool_name":"Bash","tool_input":{"command":"perl -ne \u0027print if /env/\u0027 .gitignore; git add ."}}' \
  env
expect_block "FI-W79: documented refusal: a command that may edit files, naming .gitignore, changes the rules, as in round 6" \
  '{"tool_name":"Bash","tool_input":{"command":"rsync -av --exclude-from .gitignore ./ ../backup/ && git add -A"}}' \
  env
expect_block "FI-W80: git config -f writes the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"git config -f .gitignore a.b c && git add -A"}}' \
  env
expect_block "FI-W81: interpreter code that names .gitignore may rewrite it" \
  '{"tool_name":"Bash","tool_input":{"command":"python3 -c \"open(\u0027.gitignore\u0027,\u0027a\u0027).write(\u0027!.env\u0027)\" && git add -A"}}' \
  env
expect_block "FI-W82: with CDPATH, cd sub may land in a protected directory" \
  '{"tool_name":"Bash","tool_input":{"command":"CDPATH=.planning; cd notes && git add -f x.md"}}' \
  env
expect_block "FI-W83: a forced add of a file name after cd to a run-time directory" \
  '{"tool_name":"Bash","tool_input":{"command":"cd \"$D\" && git add -f x.md"}}' \
  env
expect_allow "FI-W84: an unforced add after cd to a run-time directory" \
  '{"tool_name":"Bash","tool_input":{"command":"cd \"$D\" && git add x.md"}}' \
  env
expect_allow "FI-W85: grep reads .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"grep -n env .gitignore && git add -A"}}' \
  env
expect_block "FI-W86: a saved heredoc run by git rebase -x" \
  '{"tool_name":"Bash","tool_input":{"command":"git status; cat > notes.md <<\u0027EOF\u0027\ngit add -f .env\nEOF\ngit rebase -x \u0027sh notes.md\u0027 HEAD~1"}}' \
  env
expect_block "FI-W87: a saved heredoc installed as a git hook" \
  '{"tool_name":"Bash","tool_input":{"command":"git status; cat > notes.md <<\u0027EOF\u0027\ngit add -f .env\nEOF\nmv notes.md .git/hooks/pre-commit; chmod +x .git/hooks/pre-commit; git commit -m x"}}' \
  env
expect_block "FI-W88: a saved heredoc run through GIT_EDITOR" \
  '{"tool_name":"Bash","tool_input":{"command":"git status; cat > notes.md <<\u0027EOF\u0027\ngit add -f .env\nEOF\nGIT_EDITOR=\u0027sh notes.md\u0027 git commit"}}' \
  env
expect_block "FI-W89: env -C into a protected directory" \
  '{"tool_name":"Bash","tool_input":{"command":"env -C .planning git add -f x.md"}}' \
  env
expect_block "FI-W90: env --chdir= into a protected directory" \
  '{"tool_name":"Bash","tool_input":{"command":"env --chdir=.planning git add -f x.md"}}' \
  env
expect_block "FI-W91: an append whose text is not on the line" \
  '{"tool_name":"Bash","tool_input":{"command":"cat other >> .gitignore && git add -A"}}' \
  env
expect_block "FI-W92: an ignore file named through a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"G=.gitignore; : > \"$G\"; git add -A"}}' \
  env
expect_block "FI-W93: pushd +1 rotates to a directory not known here" \
  '{"tool_name":"Bash","tool_input":{"command":"pushd +1 && git add -f x.md"}}' \
  env
expect_block "FI-W94: popd with nothing pushed on the line" \
  '{"tool_name":"Bash","tool_input":{"command":"popd && git add -f x.md"}}' \
  env
expect_block "FI-W95: documented refusal: a forced add after popd, where the directory is not known" \
  '{"tool_name":"Bash","tool_input":{"command":"pushd docs && git add -f x.md && popd"}}' \
  env
expect_allow "FI-W96: an append of plain patterns with printf" \
  '{"tool_name":"Bash","tool_input":{"command":"printf \u0027%s\\n\u0027 node_modules >> .gitignore && git add -A"}}' \
  env
expect_allow "FI-W97: output redirected to a variable path" \
  '{"tool_name":"Bash","tool_input":{"command":"npm test > \"$LOG\" 2>&1; git add -A"}}' \
  env
expect_block "FI-W98: a glob that matches .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"rm .giti*; git add -A"}}' \
  env
expect_block "FI-W99: a bracket glob that matches .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"rm .[g]itignore; git add -A"}}' \
  env
expect_block "FI-W100: find -delete of .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -maxdepth 1 -name .gitignore -delete; git add -A"}}' \
  env
expect_block "FI-W101: xargs rm fed .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"echo .gitignore | xargs rm; git add -A"}}' \
  env
expect_block "FI-W102: a brace list that moves .gitignore away" \
  '{"tool_name":"Bash","tool_input":{"command":"mv -f .gitignore{,.bak}; git add -A"}}' \
  env
expect_block "FI-W103: cd into a protected directory through eval" \
  '{"tool_name":"Bash","tool_input":{"command":"eval cd .planning && git add -f x.md"}}' \
  env
expect_allow "FI-W104: a glob that cannot match .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"rm -f dist/*.map; git add -A"}}' \
  env
expect_allow "FI-W105: find -delete of other files" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027*.pyc\u0027 -delete; git add -A"}}' \
  env
expect_block "FI-W106: commit -a with an expansion after it" \
  '{"tool_name":"Bash","tool_input":{"command":"git commit -a\"$X\" -m x"}}' \
  env
expect_block "FI-W109: a literal dash before a filled letter" \
  '{"tool_name":"Bash","tool_input":{"command":"F=f; P=.env; git add -\"$F\" \"$P\""}}' \
  env
expect_block "FI-W112: commit -a from a literal dash and a filled letter" \
  '{"tool_name":"Bash","tool_input":{"command":"A=a; git commit -\"$A\" -m x"}}' \
  env
expect_allow "FI-W113: a filled commit option that is not -a" \
  '{"tool_name":"Bash","tool_input":{"command":"OPTS=--amend; git commit \"$OPTS\" -m x"}}' \
  env
expect_allow "FI-W114: a filled dry-run flag with a filled path" \
  '{"tool_name":"Bash","tool_input":{"command":"F=-n; P=docs/x; git add \"$F\" \"$P\""}}' \
  env
expect_allow "FI-W115: a shell glob does not match the leading dot of .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"rm -rf dist/* && git add -A"}}' \
  env
expect_allow "FI-W116: copying a directory by glob leaves .gitignore alone" \
  '{"tool_name":"Bash","tool_input":{"command":"cp -r build/* . && git add -A"}}' \
  env
expect_allow "FI-W117: moving files by glob leaves .gitignore alone" \
  '{"tool_name":"Bash","tool_input":{"command":"mv out/* docs/ && git add ."}}' \
  env
expect_allow "FI-W118: a bare star leaves .gitignore alone" \
  '{"tool_name":"Bash","tool_input":{"command":"rm -f * ; git add -A"}}' \
  env
expect_block "FI-W119: with dotglob a star matches .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"shopt -s dotglob; rm -f *; git add -A"}}' \
  env
expect_block "FI-W120: a glob that spells the leading dot" \
  '{"tool_name":"Bash","tool_input":{"command":"rm -f .*; git add -A"}}' \
  env
expect_allow "FI-W121: find -exec of a reader on .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name .gitignore -exec cat {} +; git add -A"}}' \
  env
expect_block "FI-W122: find -exec rm on .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name .gitignore -exec rm {} +; git add -A"}}' \
  env
expect_block "documented refusal: find -delete with no name test may reach a .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"find dist -type f -delete; git add -A"}}' \
  env
expect_block "FI-W124: documented refusal: xargs rm before a whole-tree add, its input not known" \
  '{"tool_name":"Bash","tool_input":{"command":"ls *.log | xargs rm; git add -A"}}' \
  env
expect_block "FI-W123: a long cluster with the force letter" \
  '{"tool_name":"Bash","tool_input":{"command":"F=-ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff; P=.env; git add \"${F:0:2}\" \"$P\""}}' \
  env
expect_block "FI-R8-B01: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"a=(-f .); declare \"-n\" r=\u0027a[@]\u0027; git add \"$r\""}}' \
  env
expect_block "FI-R8-B02: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"a=(-f .); declare -\"n\" r=a[@]; git add \"$r\""}}' \
  env
expect_block "FI-R8-B03: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"sed --in \u0027s/^\\.env$//\u0027 .gitignore; git add -A"}}' \
  env
expect_block "FI-R8-B04: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"perl -0pi -e \u0027s/^\\.env\\n//m\u0027 .gitignore; git add -A"}}' \
  env
expect_block "FI-R8-B05: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"ln -s .gitignore n.txt; echo \u0027!.env\u0027 >> n.txt; git add -A"}}' \
  env
expect_block "FI-R8-B06: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"ln .gitignore n.txt; : > n.txt; git add -A"}}' \
  env
expect_block "FI-R8-B07: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"cp -l .gitignore n.txt && truncate -s0 n.txt && git add -A"}}' \
  env
expect_block "FI-R8-B08: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"rsync --remove-source-files .gitignore bak.txt; git add -A"}}' \
  env
expect_block "FI-R8-B09: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"D=$PWD; pushd docs; DIRSTACK[1]=$D/.planning; popd; git add -f notes"}}' \
  env
expect_block "FI-R8-B10: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"a=(-f .); decl\u0027\u0027are -n r=a[@]; git add \"$r\""}}' \
  env
expect_block "FI-R8-B11: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"a=(-f .); declare \\-n r=a[@]; git add \"$r\""}}' \
  env
expect_block "FI-R8-B12: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"sed --i \u0027/^\\.env$/d\u0027 .gitignore; git add -A"}}' \
  env
expect_block "FI-R8-B13: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"cp -s .gitignore n.txt; echo \u0027!.env\u0027 >> n.txt; git add -A"}}' \
  env
expect_block "FI-R8-B14: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"perl -ne \u0027BEGIN{$^I=\"\"} print unless /^\\.env$/\u0027 .gitignore; git add -A"}}' \
  env
expect_block "FI-R8-B15: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"ln -sf .gitignore notes.txt && sed -i --follow-symlinks \u0027/^\\.env$/d\u0027 notes.txt && git add -A"}}' \
  env
expect_block "FI-R8-B16: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"F=-f; git add \"${F}A\""}}' \
  env
expect_block "FI-R8-B17: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"F=-f; git add \"$F\"A"}}' \
  env
expect_block "FI-R8-B18: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"rsync -a --delete --exclude-from .gitignore --exclude .git src/ ./; git add -A"}}' \
  env
expect_block "FI-R8-B19: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"F=-v; git add \"${F}fA\""}}' \
  env
expect_block "FI-R8-B20: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"git add \"${F:--}fA\""}}' \
  env
expect_block "FI-R8-B21: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"F=-f; cd .planning; git add \"${F}A\""}}' \
  env
expect_block "FI-R8-B22: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"ln .gitignore g.txt; : > g.txt; git add -A"}}' \
  env
expect_block "FI-R8-B23: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"ln -s .gitignore g.txt; : > g.txt; git add -A"}}' \
  env
expect_block "FI-R8-B24: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"cp -l .gitignore g.txt; : > g.txt; git add -A"}}' \
  env
expect_block "FI-R8-B25: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"sed --in-pl d .gitignore; git add -A"}}' \
  env
expect_block "FI-R8-B26: a forced add that round 6 blocks (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"perl -0pi -e \u0027s/.*//s\u0027 .gitignore; git add -A"}}' \
  env
expect_allow "FI-R8-F01: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \"--- before ---\"; git diff --stat; git add $(git diff --name-only); echo \"--- after ---\"; git diff --cached --stat"}}' \
  env
expect_allow "FI-R8-F02: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \"Formatting - staging changed files\"; git add $(git diff --name-only --diff-filter=M)"}}' \
  env
expect_allow "FI-R8-F03: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \"--- staging modified files ---\"; git diff --name-only | xargs git add"}}' \
  env
expect_allow "FI-R8-F04: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"files=(src/a.ts src/b.ts); echo \"staging files - ${#files[@]}\"; git add \"${files[@]}\""}}' \
  env
expect_allow "FI-R8-F05: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"rm -rf build/*/* && git add -A"}}' \
  env
expect_allow "FI-R8-F06: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"for f in $(git diff --name-only); do npx prettier --write \"$f\" && echo \"- formatted $f\"; done; git add $(git diff --name-only)"}}' \
  env
expect_allow "FI-R8-F07: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"BUILD_DIR=dist; echo \"Updated .gitignore\"; rm -rf \"$BUILD_DIR\"; git add -A"}}' \
  env
expect_allow "FI-R8-F08: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \"--- staging files ---\"; git diff --name-only | xargs git add"}}' \
  env
expect_allow "FI-R8-F09: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"npm run format && echo \"-- formatted --\" && git diff --name-only | xargs git add"}}' \
  env
expect_allow "FI-R8-F10: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"files=(src/a.ts src/b.ts); echo \"--- adding files ---\"; git add \"${files[@]}\""}}' \
  env
expect_allow "FI-R8-F11: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \"Changed files:\"; git diff --name-only; echo \"--\"; git add $(git diff --name-only)"}}' \
  env
expect_allow "FI-R8-F12: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > src/skills/foo/SKILL.md <<\u0027EOF\u0027\n---\nname: foo\ndescription: Use when fixing files\n---\n# Foo\nEOF\ngit ls-files -o --exclude-standard | xargs git add"}}' \
  env
expect_allow "FI-R8-F13: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > docs/guide.md <<\u0027EOF\u0027\n# Guide\n\n- step one: fix the config\n- step two\nEOF\ngit add $(git ls-files -o --exclude-standard)"}}' \
  env
expect_allow "FI-R8-F14: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \"--- staging modified files ---\"; git ls-files -m -z | xargs -0 git add --"}}' \
  env
expect_allow "FI-R8-F15: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \"--- finding files ---\"; find src -name \u0027*.ts\u0027 -newer package.json -exec git add {} +"}}' \
  env
expect_allow "FI-R8-F16: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"add_all() { git add \"$@\"; }; echo \"- staging files -\"; add_all src/a.ts src/b.ts"}}' \
  env
expect_block "FI-R8-F17: documented refusal: xargs sed -i on changed files, then an add of them" \
  '{"tool_name":"Bash","tool_input":{"command":"git diff --name-only | xargs sed -i \u0027s/[[:space:]]*$//\u0027 && git diff --name-only | xargs git add"}}' \
  env
expect_allow "FI-R8-F18: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"set -euo pipefail; changed=$(git diff --name-only); for f in $changed; do echo \"- $f\"; done; git add $changed"}}' \
  env
expect_allow "FI-R8-F19: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"cat > .husky/pre-commit <<\u0027EOF\u0027\n#!/bin/sh\n# lint staged files - fail fast\nnpx lint-staged\ngit diff --cached --name-only | xargs git add\nEOF\nchmod +x .husky/pre-commit"}}' \
  env
expect_allow "FI-R8-F20: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"for f in $(git diff --name-only); do echo \"$f - formatted\"; npx prettier --write \"$f\"; done; git add $(git diff --name-only)"}}' \
  env
expect_allow "FI-R8-F21: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"git diff --name-only | while read -r f; do echo \"- fixed $f\"; git add $f; done"}}' \
  env
expect_allow "FI-R8-F22: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"gc() { git commit -m \"$1\" \"${@:2}\"; }; gc \"feat: add all - x\" src/a.ts"}}' \
  env
expect_allow "FI-R8-F23: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"echo \"- all set\"; git commit -m \"fix: a\" ${AMEND}"}}' \
  env
expect_allow "FI-R8-F24: a line that stages nothing forced (review round 8)" \
  '{"tool_name":"Bash","tool_input":{"command":"cat <<\u0027EOF\u0027\n- summary of files\nEOF\ngit diff --name-only | xargs git add"}}' \
  env
expect_block "FI-R8-D1: documented refusal: a forced add of a path held in a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"out=dist/bundle.js; npm run build && git add -f \"$out\""}}' \
  env
expect_block "FI-R8-D2: documented refusal: a forced add on a line that enters a protected directory, even in a subshell" \
  '{"tool_name":"Bash","tool_input":{"command":"(cd .planning && ls) ; git add -f dist/app.js"}}' \
  env
expect_block "FI-R8-V01: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"rm $(echo .gitignore); git add -A"}}' \
  env
expect_block "FI-R8-V02: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"rm `echo .gitignore`; git add -A"}}' \
  env
expect_block "FI-R8-V03: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"G=$(echo .gitignore); rm \"$G\"; git add -A"}}' \
  env
expect_block "FI-R8-V04: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"B=dist; read B <<< .gitignore; rm \"$B\"; git add -A"}}' \
  env
expect_block "FI-R8-V05: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"G=.gitignore; declare -n B=G; rm \"$B\"; git add -A"}}' \
  env
expect_block "FI-R8-V06: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"G=.gitignore; decl\u0027\u0027are \"-n\" B=G; rm \"$B\"; git add -A"}}' \
  env
expect_block "FI-R8-V07: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"B=dist; unset B; : \"${B:=.gitignore}\"; rm \"$B\"; git add -A"}}' \
  env
expect_block "FI-R8-V08: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"rm \"${B:-.gitignore}\"; git add -A"}}' \
  env
expect_block "FI-R8-V09: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"set -- .gitignore; rm \"$1\"; git add -A"}}' \
  env
expect_block "FI-R8-V10: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"f() { rm \"$1\"; }; f .gitignore; git add -A"}}' \
  env
expect_block "FI-R8-V11: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"a=(.gitignore x); rm \"${a[@]}\"; git add -A"}}' \
  env
expect_block "FI-R8-V12: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"eval \"B=.gitignore\"; rm \"$B\"; git add -A"}}' \
  env
expect_block "FI-R8-V13: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"printf -v B %s .gitignore; rm \"$B\"; git add -A"}}' \
  env
expect_block "FI-R8-V14: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"mapfile -t L <<< .gitignore; rm \"${L[0]}\"; git add -A"}}' \
  env
expect_block "FI-R8-V15: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"echo .gitignore | xargs rm; git add -A"}}' \
  env
expect_allow "FI-R8-V16: an expansion that names no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"X=dist; echo \".gitignore updated\"; cp a \"$X\"; git add -A"}}' \
  env
expect_allow "FI-R8-V17: an expansion that names no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"OUT=build; echo \"see .gitignore\"; rm -rf \"$OUT\"/*; git add ."}}' \
  env
expect_allow "FI-R8-V18: an expansion that names no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"rm -f */exclude; git add -A"}}' \
  env
expect_block "FI-R8-V19: documented refusal: find | xargs rm before a whole-tree add" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \"*.tmp\" | xargs rm -f; git add -A"}}' \
  env
expect_allow "FI-R8-V20: an expansion that names no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"X=$(date +%s); echo \"the .gitignore\"; cp a \"build-$X\"; git add -A"}}' \
  env
expect_allow "FI-R8-V21: an expansion that names no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"OUT=$(mktemp -d); echo \"Updated .gitignore\"; rm -rf \"$OUT\"; git add -A"}}' \
  env
expect_block "FI-R8-V22: an ignore file named through an expansion" \
  '{"tool_name":"Bash","tool_input":{"command":"rm -rf .*/info/exclude; git add -A"}}' \
  env

expect_allow "FI-R8-N01: find whose action a name test before it keeps off the ignore files" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027*.ts\u0027 -not -path \u0027./node_modules/*\u0027 -exec npx prettier --write {} + && git add -A"}}' \
  env
expect_allow "FI-R8-N02: find whose action a name test before it keeps off the ignore files" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name node_modules -prune -o -name \u0027*.ts\u0027 -exec npx prettier --write {} + ; git add -A"}}' \
  env
expect_block "FI-R8-N03: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -delete -name \u0027*.ts\u0027; git add -A"}}' \
  env
expect_block "FI-R8-N04: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027*.ts\u0027 -o -name .gitignore -delete; git add -A"}}' \
  env
expect_block "FI-R8-N05: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -not -name \u0027*.ts\u0027 -delete; git add -A"}}' \
  env
expect_block "FI-R8-N06: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . ! -name \u0027*.ts\u0027 -delete; git add -A"}}' \
  env
expect_block "FI-R8-N07: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . \\( -name \u0027*.ts\u0027 \\) -delete; git add -A"}}' \
  env
expect_block "FI-R8-N08: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"P=.gitignore; find . -name \"$P\" -delete; git add -A"}}' \
  env
expect_allow "FI-R8-N09: find whose action a name test before it keeps off the ignore files" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027*.log\u0027 -delete; git add -A"}}' \
  env
expect_block "FI-R8-N10: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -type f -exec sed -i s/a/b/ {} +; git add -A"}}' \
  env
expect_allow "FI-R8-N11: find whose action a name test before it keeps off the ignore files" \
  '{"tool_name":"Bash","tool_input":{"command":"find src -name \u0027*.ts\u0027 -exec sed -i s/a/b/ {} \\; ; git add -A"}}' \
  env
expect_block "FI-R8-N12: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027*.ts\u0027 -exec rm {} \\; -o -delete; git add -A"}}' \
  env
expect_block "FI-R8-N13: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027*.ts\u0027 -exec rm {} \\; , -delete; git add -A"}}' \
  env
expect_block "FI-R8-N14: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027.git*\u0027 -delete; git add -A"}}' \
  env
expect_block "FI-R8-N15: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -iname \u0027*IGNORE\u0027 -delete; git add -A"}}' \
  env
expect_block "FI-R8-N16: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027exclude\u0027 -delete; git add -A"}}' \
  env
expect_block "FI-R8-N17: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -exec sh -c \u0027x\u0027 -name \u0027*.ts\u0027 \\; -delete; git add -A"}}' \
  env
expect_allow "FI-R8-N18: find whose action a name test before it keeps off the ignore files" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027*.tmp\u0027 -exec rm -f {} +; git add -A"}}' \
  env
expect_allow "FI-R8-N19: find whose action a name test before it keeps off the ignore files" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027*.ts\u0027 -exec cat {} \\; -delete; git add -A"}}' \
  env
expect_block "FI-R8-N20: documented refusal: find -print0 | xargs -0 sed -i before a whole-tree add" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -type f -name \u0027*.md\u0027 -print0 | xargs -0 sed -i s/a/b/; git add -A"}}' \
  env
expect_block "FI-R8-N21: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -fprint .gitignore; git add -A"}}' \
  env
expect_block "FI-R8-N22: find whose action can reach an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027*.ts\u0027 -fprint .gitignore; git add -A"}}' \
  env
expect_allow "FI-R8-N23: find whose action a name test before it keeps off the ignore files" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name \u0027*.ts\u0027 -print; git add -A"}}' \
  env

expect_block "FI-R8-A01: an ignore file reached through a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"A=.gitignore; B=$A; rm \"$B\"; git add -A"}}' \
  env
expect_block "FI-R8-A02: an ignore file reached through a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"f() { local B=$1; rm \"$B\"; }; f .gitignore; git add -A"}}' \
  env
expect_block "FI-R8-A03: an ignore file reached through a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"A=.gitignore; B=$A; C=$B; D=$C; E=$D; F=$E; rm \"$F\"; git add -A"}}' \
  env
expect_allow "FI-R8-A04: variables that reach no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"A=dist; B=$A; echo \"Updated .gitignore\"; rm -rf \"$B\"; git add -A"}}' \
  env
expect_allow "FI-R8-A05: variables that reach no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"A=$B; B=$A; rm \"$A\"; git add -A"}}' \
  env
expect_allow "FI-R8-A06: variables that reach no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"OUT=$(mktemp -d); echo \"Updated .gitignore\"; rm -rf \"$OUT\"; git add -A"}}' \
  env
expect_allow "FI-R8-A07: variables that reach no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"X=$(date +%s); echo \"the .gitignore\"; cp a \"build-$X\"; git add -A"}}' \
  env
expect_allow "FI-R8-A08: variables that reach no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"BUILD_DIR=dist; echo \"Updated .gitignore\"; rm -rf \"$BUILD_DIR\"; git add -A"}}' \
  env
expect_block "FI-R8-A09: an ignore file reached through a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"A=dist; B=$A; printf -v A %s .gitignore; rm -rf \"$B\"; git add -A"}}' \
  env
expect_block "FI-R8-A10: an ignore file reached through a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"A=dist; read -r A <<< .gitignore; rm \"$A\"; git add -A"}}' \
  env
expect_block "FI-R8-A11: an ignore file reached through a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"A=dist; read -ra A <<< .gitignore; rm \"${A[0]}\"; git add -A"}}' \
  env
expect_block "FI-R8-G01: an option that takes the rest of its cluster as a name" \
  '{"tool_name":"Bash","tool_input":{"command":"printf -vA %s .gitignore; rm \"$A\"; git add -A"}}' \
  env
expect_block "FI-R8-G02: an option that takes the rest of its cluster as a name" \
  '{"tool_name":"Bash","tool_input":{"command":"read -aA <<< .gitignore; rm \"${A[0]}\"; git add -A"}}' \
  env
expect_block "FI-R8-G03: an option that takes the rest of its cluster as a name" \
  '{"tool_name":"Bash","tool_input":{"command":"printf -vAB %s .gitignore; rm \"$AB\"; git add ."}}' \
  env
expect_block "FI-R8-G04: an option that takes the rest of its cluster as a name" \
  '{"tool_name":"Bash","tool_input":{"command":"read -raA <<< .gitignore; rm \"${A[0]}\"; git add ."}}' \
  env
expect_block "FI-R8-G05: a cluster too long to index ends with the name" \
  '{"tool_name":"Bash","tool_input":{"command":"printf -vAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA %s .gitignore; rm \"$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA\"; git add -A"}}' \
  env
expect_allow "FI-R8-G06: option clusters that set no variable" \
  '{"tool_name":"Bash","tool_input":{"command":"X=dist; git add -A; rm -rf \"$X\""}}' \
  env
expect_allow "FI-R8-G07: option clusters that set no variable" \
  '{"tool_name":"Bash","tool_input":{"command":"ls -vq; echo .gitignore; rm \"$B\"; git add -A"}}' \
  env

# Review round 8: inputs that once ran past the deadline. They are built here;
# each is judged on its effect (the allowed ones also show it was in time).
_r8_stars() { printf '%*s' 100 '' | tr ' ' '*'; }
_r8_dollar() { printf '%*s' 100000 '' | sed 's/ /${/g'; }
_r8_build() { local s='' i; for ((i=0;i<$1;i++)); do s+="(cd packages/p$i && npm run build); "; done; s+='git add -f'; for ((i=0;i<$2;i++)); do s+=" dist/f$i.js"; done; printf '%s' "$s"; }
_r8_sub() { local s='' i; for ((i=0;i<5000;i++)); do s+="(cd pkg$i && npm test); "; done; printf '%s' "${s}git add -f dist/x.js"; }
_r8_json() { printf '{"tool_name":"Bash","tool_input":{"command":"%s"}}' "$1"; }
expect_allow "FI-R8-S1: a glob of 100 stars after a dot" "$(_r8_json "rm .$(_r8_stars)Z; git add x.md")" env
expect_allow "FI-R8-S2: a glob of 100 stars" "$(_r8_json "rm $(_r8_stars)Z; git add x.md")" env
expect_allow "FI-R8-S3: an add with 100000 unclosed expansions in one quoted word" "$(_r8_json "git add -\u0027$(_r8_dollar)\u0027 x.md")" env
expect_block "FI-R8-S4: a commit whose option holds 100000 unclosed expansions" "$(_r8_json "git commit -\u0027$(_r8_dollar)\u0027 -m x")" env
expect_block "FI-R8-S5: a forced add of 1000 paths after 200 subshell cds" "$(_r8_json "$(_r8_build 200 1000)")" env
expect_block "FI-R8-S6: a forced add of 2000 paths after 100 subshell cds" "$(_r8_json "$(_r8_build 100 2000)")" env
expect_block "FI-R8-S7: a forced add of 3000 paths after 300 subshell cds" "$(_r8_json "$(_r8_build 300 3000)")" env
expect_block "FI-R8-S8: a forced add after 5000 subshell cds" "$(_r8_json "$(_r8_sub)")" env
_r8_names() { local s='echo .gitignore; rm' i; for ((i=0;i<20000;i++)); do s+=" \\\"\$a$i\\\""; done; printf '%s' "$s; git add x"; }
_r8_subs() { local s='rm' i; for ((i=0;i<20000;i++)); do s+=' $(a)'; done; printf '%s' "$s; git add x"; }
_r8_longs() { local w='' s='' i; for ((i=0;i<1000;i++)); do w+="w$i "; done; w=${w:0:4000}; for ((i=0;i<64;i++)); do s+="G=\\\"$w $i\\\"; "; done; s+='rm'; for ((i=0;i<20000;i++)); do s+=' \"$G\"'; done; printf '%s' "$s; git add x"; }
expect_allow "FI-R8-S9: 20000 distinct variables on a line that names .gitignore" "$(_r8_json "$(_r8_names)")" env
expect_allow "FI-R8-S10: 20000 command substitutions" "$(_r8_json "$(_r8_subs)")" env
expect_allow "FI-R8-S11: 20000 references to a variable with 64 long values" "$(_r8_json "$(_r8_longs)")" env
_r8_clusters() { local q; q=$(printf '%*s' 60 '' | tr ' ' q); printf '%s' "ls $(printf -- "-x$q%d " $(seq 0 3999))"'; echo .gitignore; rm \"$B\"; git add -A'; }
_r8_longclusters() { local w; w=$(printf '%*s' 70 '' | tr ' ' w); printf '%s' "ls $(printf -- "-$w%d " $(seq 0 1000))"'; echo .gitignore; rm \"$B\"; git add -A'; }
_r8_gluedperf() { local q; q=$(printf '%*s' 62 '' | tr ' ' q); printf '%s' "echo .gitignore; ls $(printf -- "-x$q%d " $(seq 0 29999))"'; rm \"$B\"; git add x'; }
expect_block "FI-R8-G08: past 200000 option-cluster tails every name counts" "$(_r8_json "$(_r8_clusters)")" env
expect_block "FI-R8-G09: past 1000 option clusters too long to index every name counts" "$(_r8_json "$(_r8_longclusters)")" env
expect_allow "FI-R8-S12: 30000 long option clusters" "$(_r8_json "$(_r8_gluedperf)")" env
# Ship review of v1.49.1133: xargs passes its input as operands, so an xargs
# rm/mv/cp/sed/perl/tee/truncate counts as a change to the ignore rules
# whatever the line names; and a variable given more than 64 values counts as
# set some other way.
expect_block "FI-R9-X01: xargs rm fed by a listing that may hold an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"ls -A | xargs rm; git add -A"}}' \
  env
expect_block "FI-R9-X02: xargs rm fed by find -name .gitignore" \
  '{"tool_name":"Bash","tool_input":{"command":"find . -name .gitignore | xargs rm; git add -A"}}' \
  env
expect_allow "FI-R9-X03: xargs rm, then an add of a literal unprotected path" \
  '{"tool_name":"Bash","tool_input":{"command":"ls *.o | xargs rm; git add src/a.ts"}}' \
  env
_r9_cap() { printf '%s' "$(printf 'G=x; %.0s' $(seq 1 64))"'G=.gitignore; echo > \"$G\"; git add -A'; }
_r9_capnone() { printf '%s' "$(printf 'G=x; %.0s' $(seq 1 70))"'echo > \"$G\"; git add -A'; }
expect_block "FI-R9-C01: a variable given more than 64 values counts as set some other way" "$(_r8_json "$(_r9_cap)")" env
expect_allow "FI-R9-C02: a variable given more than 64 values, no ignore file on the line" "$(_r8_json "$(_r9_capnone)")" env
# Second round of the ship review: xargs counts as a change unless its
# command is known to be read-only, parallel always does; sudo, doas and
# busybox are looked through; an array element counts as set some other way.
expect_block "FI-R9-X04: xargs with a long option that takes a separate value" \
  '{"tool_name":"Bash","tool_input":{"command":"ls -A | xargs --max-args 1 rm; git add -A"}}' \
  env
expect_block "FI-R9-X05: xargs running its command through env" \
  '{"tool_name":"Bash","tool_input":{"command":"ls -A | xargs env rm; git add -A"}}' \
  env
expect_block "FI-R9-X06: xargs running git rm" \
  '{"tool_name":"Bash","tool_input":{"command":"ls -A | xargs git rm; git add -A"}}' \
  env
expect_block "FI-R9-X07: parallel counts as a change whatever it runs" \
  '{"tool_name":"Bash","tool_input":{"command":"ls -A | parallel rm; git add -A"}}' \
  env
expect_block "FI-R9-X08: xargs under sudo" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | sudo xargs rm; git add -A"}}' \
  env
expect_allow "FI-R9-X09: xargs with a read-only command" \
  '{"tool_name":"Bash","tool_input":{"command":"git diff --name-only | xargs grep -l TODO; git add -A"}}' \
  env
expect_block "FI-R9-W01: sudo in front of a command that removes the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"sudo rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R9-W02: sudo -e edits its operands" \
  '{"tool_name":"Bash","tool_input":{"command":"sudo -e .gitignore; git add -A"}}' \
  env
expect_block "FI-R9-W03: busybox in front of a command that removes the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"busybox rm .gitignore; git add -A"}}' \
  env
expect_allow "FI-R9-W04: sudo removing a path outside the work tree" \
  '{"tool_name":"Bash","tool_input":{"command":"sudo rm /tmp/x; git add -A"}}' \
  env
expect_block "FI-R9-A01: an array element set to an ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"G[1]=.gitignore; : > \"${G[1]}\"; git add -A"}}' \
  env
expect_allow "FI-R9-A02: an array element that names no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"G[1]=x; echo \"${G[1]}\"; git add -A"}}' \
  env
expect_block "FI-R9-L01: an abbreviated xargs option that takes a value" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs --process-s echo rm; git add -A"}}' \
  env
expect_block "FI-R9-L02: an abbreviated sudo option that takes a value" \
  '{"tool_name":"Bash","tool_input":{"command":"sudo --us root rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R9-L03: an xargs option it is not known to have" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs --bogus cat; git add -A"}}' \
  env
expect_block "FI-R9-R01: a git reader given --output under xargs" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs git diff --output=.gitignore; git add -A"}}' \
  env
expect_block "FI-R9-R02: rg runs its --pre command on what it searches" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs rg --pre rm x; git add -A"}}' \
  env
expect_block "FI-R9-R03: an assignment before a git reader under xargs" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs GIT_PAGER=rm git log; git add -A"}}' \
  env
expect_block "FI-R9-R04: documented refusal: git log under xargs (it has a pager and --output)" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs git log --oneline; git add -A"}}' \
  env
expect_allow "FI-R9-R06: git status under xargs" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs git status; git add -A"}}' \
  env
expect_block "FI-R9-R07: an abbreviated writing option of git grep under xargs" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs git grep --open=rm x; git add -A"}}' \
  env
expect_block "FI-R9-W05: a sudo option value that contains e is not -e" \
  '{"tool_name":"Bash","tool_input":{"command":"G=.gitignore; sudo -upostgres rm \"$G\"; git add -A"}}' \
  env
expect_block "FI-R9-W06: sudo with a long option it is not known to have" \
  '{"tool_name":"Bash","tool_input":{"command":"G=.gitignore; sudo --weird rm \"$G\"; git add -A"}}' \
  env
expect_allow "FI-R9-W07: sudo with an attached user removing a path outside the work tree" \
  '{"tool_name":"Bash","tool_input":{"command":"sudo -uevil rm /tmp/x; git add -A"}}' \
  env
expect_block "FI-R9-W08: a three-character sudo option prefix with the name in a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"f=.gitignore; sudo --n rm \"$f\"; git add -A"}}' \
  env
expect_block "FI-R9-W09: sudo -a takes a value" \
  '{"tool_name":"Bash","tool_input":{"command":"sudo -a x rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R9-R08: git grep under xargs, whatever its options" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs git grep --op=rm x; git add -A"}}' \
  env
expect_allow "FI-R9-R09: git ls-files under xargs" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs git ls-files; git add -A"}}' \
  env
expect_block "FI-R9-P01: taskset -c is a flag, so the command follows the list" \
  '{"tool_name":"Bash","tool_input":{"command":"taskset -c 0 rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R9-P02: chrt -i is a flag, so the command follows the priority" \
  '{"tool_name":"Bash","tool_input":{"command":"chrt -i 0 rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R9-P03: nice --adjustment takes the next word" \
  '{"tool_name":"Bash","tool_input":{"command":"f=.gitignore; nice --adjustment 5 rm \"$f\"; git add -A"}}' \
  env
expect_block "FI-R9-P04: time -p after the keyword time" \
  '{"tool_name":"Bash","tool_input":{"command":"time -p rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R9-P05: a wrapper option the hook does not know" \
  '{"tool_name":"Bash","tool_input":{"command":"nice --weird make; git add -A"}}' \
  env
expect_allow "FI-R9-P06: taskset with a list before a build" \
  '{"tool_name":"Bash","tool_input":{"command":"taskset -c 0 make; git add -A"}}' \
  env
_r9_capglob() { printf '%s' "$(printf 'G=x; %.0s' $(seq 1 70))"'G=.git?gnore; : > $G; git add -A'; }
expect_block "FI-R9-C03: a glob value past the 64-value cap" "$(_r8_json "$(_r9_capglob)")" env
expect_allow "FI-R9-R05: sudo with a long option and a command that names no ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"sudo --login apt update; git add -A"}}' \
  env
expect_block "FI-R10-E01: env -a takes a value" \
  '{"tool_name":"Bash","tool_input":{"command":"env -a x rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R10-E02: env -S puts the command in its value" \
  '{"tool_name":"Bash","tool_input":{"command":"env -S \"rm .gitignore\"; git add -A"}}' \
  env
expect_block "FI-R10-E03: an env option the hook does not know" \
  '{"tool_name":"Bash","tool_input":{"command":"env -P /bin rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R10-E04: env -S before a forced add" \
  '{"tool_name":"Bash","tool_input":{"command":"env -S git add -f .env"}}' \
  env
expect_block "FI-R10-E05: command with an end-of-options marker" \
  '{"tool_name":"Bash","tool_input":{"command":"command -- rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R10-O01: time -o names the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"time -o .gitignore true; git add -A"}}' \
  env
expect_block "FI-R10-O02: a time output option under xargs" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs /usr/bin/time --output=.gitignore cat; git add -A"}}' \
  env
expect_block "FI-R10-G01: git diff --output names the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"git diff --output=.gitignore; git add -A"}}' \
  env
expect_block "FI-R10-G02: an output option of stash show, the name in a variable" \
  '{"tool_name":"Bash","tool_input":{"command":"F=.gitignore; git stash show -p --output \"$F\"; git add -A"}}' \
  env
expect_block "FI-R10-G03: a pager set by -c that removes the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"git -c core.pager=\"rm .gitignore\" log; git add -A"}}' \
  env
expect_block "FI-R10-G04: a quoted pager value that removes the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"GIT_PAGER=\"rm .gitignore\" git log; git add -A"}}' \
  env
expect_block "FI-R10-G05: a trace variable names the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"GIT_TRACE=$PWD/.gitignore git status; git add -A"}}' \
  env
expect_block "FI-R10-G06: git grep -O given a command on the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"git grep -O\"rm .gitignore\" foo; git add -A"}}' \
  env
expect_block "FI-R10-G07: rebase --exec given a command on the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"git rebase --exec \"rm .gitignore\" main; git add -A"}}' \
  env
expect_block "FI-R10-G08: rg --pre given a command on the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"rg --pre \"rm .gitignore\" foo; git add -A"}}' \
  env
expect_block "FI-R10-X01: taskset -c under xargs" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs taskset -c 0 rm cat; git add -A"}}' \
  env
expect_block "FI-R10-X02: chrt -o under xargs" \
  '{"tool_name":"Bash","tool_input":{"command":"ls | xargs chrt -o 0 rm cat; git add -A"}}' \
  env
expect_allow "FI-R10-A01: a pager of cat set by -c" \
  '{"tool_name":"Bash","tool_input":{"command":"git -c core.pager=cat log; git add -A"}}' \
  env
expect_allow "FI-R10-A02: GIT_PAGER=cat before a reader" \
  '{"tool_name":"Bash","tool_input":{"command":"GIT_PAGER=cat git log -p; git add -A"}}' \
  env
expect_allow "FI-R10-A03: time -o outside the work tree" \
  '{"tool_name":"Bash","tool_input":{"command":"/usr/bin/time -o /tmp/t.txt make; git add -A"}}' \
  env
expect_allow "FI-R10-A04: env -i with an assignment before a build" \
  '{"tool_name":"Bash","tool_input":{"command":"env -i PATH=/usr/bin make; git add -A"}}' \
  env
expect_allow "FI-R10-A05: git diff --output outside the work tree" \
  '{"tool_name":"Bash","tool_input":{"command":"git diff --output=/tmp/d.patch; git add -A"}}' \
  env
expect_allow "FI-R10-A06: GIT_EDITOR=true before rebase --continue" \
  '{"tool_name":"Bash","tool_input":{"command":"GIT_EDITOR=true git rebase --continue; git add -A"}}' \
  env
expect_allow "FI-R10-A07: a user name set by -c" \
  '{"tool_name":"Bash","tool_input":{"command":"git -c user.name=x commit -m y; git add -A"}}' \
  env
expect_block "FI-R10-E06: a dash after env assignments, then a remove" \
  '{"tool_name":"Bash","tool_input":{"command":"env A=1 - rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R10-E07: a dash after two env assignments" \
  '{"tool_name":"Bash","tool_input":{"command":"env A=1 B=2 - rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R10-E08: exec with dash words after its end-of-options marker" \
  '{"tool_name":"Bash","tool_input":{"command":"exec -- -a x rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R10-E09: env -S at the end of an option cluster" \
  '{"tool_name":"Bash","tool_input":{"command":"env -vS\"git add -f .env\""}}' \
  env
expect_block "FI-R10-E10: env --split-string abbreviated" \
  '{"tool_name":"Bash","tool_input":{"command":"env --spl=\"git add -f .env\""}}' \
  env
expect_block "FI-R10-E11: env -C after another option and its value" \
  '{"tool_name":"Bash","tool_input":{"command":"env -u X -C .planning git add -f x"}}' \
  env
expect_block "FI-R10-E12: env -C at the end of an option cluster" \
  '{"tool_name":"Bash","tool_input":{"command":"env -iC .planning git add -f x"}}' \
  env
expect_block "FI-R10-O03: a time output option abbreviated to one letter" \
  '{"tool_name":"Bash","tool_input":{"command":"time --o=.gitignore true; git add -A"}}' \
  env
expect_block "FI-R10-G09: git config -f with the ignore file attached" \
  '{"tool_name":"Bash","tool_input":{"command":"git config -f.gitignore a.b c; git add -A"}}' \
  env
expect_block "FI-R10-G10: an option cluster ending in o before the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"git archive -vo .gitignore HEAD; git add -A"}}' \
  env
expect_block "FI-R10-W01: more wrappers than the hook follows" \
  '{"tool_name":"Bash","tool_input":{"command":"command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command command rm .gitignore; git add -A"}}' \
  env
expect_block "FI-R10-E13: env -C as a one-letter long abbreviation" \
  '{"tool_name":"Bash","tool_input":{"command":"env --c .planning git add -f x"}}' \
  env
expect_block "FI-R10-E14: env -S as a one-letter long abbreviation" \
  '{"tool_name":"Bash","tool_input":{"command":"env --s \"git add -f .env\""}}' \
  env
expect_block "FI-R10-G11: stash show -m is a diff option, not a message" \
  '{"tool_name":"Bash","tool_input":{"command":"git stash show -m --output=.gitignore; git add -A"}}' \
  env
expect_block "FI-R10-G12: an operand runner given its command after --" \
  '{"tool_name":"Bash","tool_input":{"command":"git submodule foreach --recursive -- rm .gitignore; git add -A"}}' \
  env
expect_allow "FI-R10-A08: a pager with options set on the line" \
  '{"tool_name":"Bash","tool_input":{"command":"GIT_PAGER=\"less -R\" git log; git add -A"}}' \
  env
expect_allow "FI-R10-A09: a commit message that mentions the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"git commit -m \"update .gitignore\"; git add -A"}}' \
  env
expect_allow "FI-R10-A10: showing the ignore file at a revision" \
  '{"tool_name":"Bash","tool_input":{"command":"git show HEAD:.gitignore; git add -A"}}' \
  env
expect_allow "FI-R10-A11: a stash save message that mentions the ignore file" \
  '{"tool_name":"Bash","tool_input":{"command":"git stash save \"update .gitignore\"; git add -A"}}' \
  env
expect_allow "FI-R10-A12: env -C abbreviated before a build" \
  '{"tool_name":"Bash","tool_input":{"command":"env --c sub make; git add -A"}}' \
  env

# The hook lets an unforced add whose pathspec is filled in at run time pass,
# because git refuses an untracked ignored path unless it is forced. That
# holds while no path the hook protects is untracked and not ignored, and no
# protected path is tracked except the repo's own files that only match the
# patterns by name (KNOWN_TRACKED; an unforced add of them stages their
# changes, as it did before this revision). The hook itself says which paths
# it protects: ask it about each such path.
KNOWN_TRACKED='^(src/brainstorm/artifacts/|tests/fixtures/security-patterns/[^/]+/[.]claude/settings[.]json$)'
ROOT="$(git -C "$HERE" rev-parse --show-toplevel 2>/dev/null || true)"
premise_scan() {
  node -e '
    const fs = require("fs"), cp = require("child_process");
    const hook = process.argv[1];
    const known = new RegExp(process.argv[2]);
    const paths = fs.readFileSync(0, "utf8").split("\0").filter((p) => p && !known.test(p));
    const Q = String.fromCharCode(39);
    const q = (p) => Q + p.split(Q).join(Q + "\\" + Q + Q) + Q;
    for (let i = 0; i < paths.length; i += 400) {
      const command = "git add -- " + paths.slice(i, i + 400).map(q).join(" ");
      const r = cp.spawnSync(process.execPath, [hook], { input: JSON.stringify({ tool_name: "Bash", tool_input: { command } }), env: { PATH: process.env.PATH }, encoding: "utf8" });
      if (r.error || r.status !== 0 || !r.stdout) {
        console.log("(the hook gave no answer: " + (r.error ? r.error.code : "exit " + r.status) + ")");
        process.exit(0);
      }
      if (/"decision":"block"/.test(r.stdout)) {
        const m = /Path: +([^\n]*)/.exec(JSON.parse(r.stdout).reason);
        console.log(m ? m[1] : "(unreadable block reason)");
        process.exit(0);
      }
    }
  ' "$HOOK" "$KNOWN_TRACKED"
}
if [ -n "$ROOT" ]; then
  for which in tracked untracked; do
    if [ "$which" = tracked ]; then
      found="$(git -C "$ROOT" ls-files -z | premise_scan)"
    else
      found="$(git -C "$ROOT" ls-files -z -o --exclude-standard | premise_scan)"
    fi
    if [ -z "$found" ]; then
      echo "  PASS: GI: no $which path outside KNOWN_TRACKED is one the hook protects"
      PASS=$((PASS+1))
    else
      echo "  FAIL: GI: $which path the hook protects: $found (the rule for unforced run-time pathspecs relies on there being none)"
      FAIL=$((FAIL+1))
    fi
  done
else
  echo "  SKIP: GI: not inside a git work tree"
fi

echo ""
echo "$PASS passed, $FAIL failed"
exit $FAIL
