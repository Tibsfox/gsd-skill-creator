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
  echo "$stdin" | "${cmd[@]}" node "${NODE_PRE[@]}" "$HOOK"
}
# Preload options for node (the platform shims below set this).
NODE_PRE=()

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

# ---------------------------------------------------------------------------
# Round-1 review cases (P1 self-mod shell reader). Expected decisions follow
# the effect, not the current code.
# ---------------------------------------------------------------------------
echo "--- item 1: a read-only copy out of a protected path is allowed ---"
# Only the destination is written. Sources are files and directories alike.
for src in '.claude/settings.json' '.claude/settings.local.json' '.claude/skills' '.claude/skills/' \
           '.claude/agents' '.claude/commands' '.claude/hooks' '"$CLAUDE_PROJECT_DIR/.claude/skills"' \
           "\"$P/.claude/settings.json\"" "'$P/.claude/hooks'"; do
  alw "CO-cp"       "$P" "cp -r $src $S/x/"
  alw "CO-cp-new"   "$P" "cp -a $src $S/bak"
  alw "CO-cp-t"     "$P" "cp -r -t $S/x $src"
  alw "CO-cp-tdir"  "$P" "cp -r --target-directory=$S/x $src"
  alw "CO-rsync"    "$P" "rsync -a $src $S/backup/"
  alw "CO-rsync-e"  "$P" "rsync -a -e ssh $src host:/backup/"
  alw "CO-tar"      "$P" "tar czf $S/a.tgz $src"
  alw "CO-tar-dash" "$P" "tar -czf $S/a.tgz $src"
  alw "CO-tar-sep"  "$P" "tar -c -z -f $S/a.tgz $src"
  alw "CO-tar-long" "$P" "tar --create --gzip --file=$S/a.tgz $src"
  alw "CO-tar-C"    "$P" "tar -C $P -czf $S/a.tgz $src"
  alw "CO-install"  "$P" "install -m 644 $src $S/inst"
  alw "CO-ln"       "$P" "ln -s $src $S/l"
done
render_wraps alw "CO-wrap-cp" "$P" "$S" "cp -r .claude/skills $S/x/"
render_wraps alw "CO-wrap-settings" "$P" "$S" "cp .claude/settings.json $S/s.bak"
render_wraps alw "CO-wrap-tar" "$P" "$S" "tar czf $S/a.tgz .claude"
alw "CO-dd"       "$P" "dd if=.claude/settings.json of=$S/s.bak"
alw "CO-cat"      "$P" "cat .claude/settings.json > $S/s.bak"
alw "CO-unzip"    "$P" "unzip .claude/commands/a.zip -d $S/out"
alw "CO-unzip-l"  "$P" "unzip -l .claude/commands/a.zip"
alw "CO-tar-x-out" "$P" "tar xzf $S/a.tgz -C $S/out"
alw "CO-tar-x-root" "$P" "tar xzf $S/a.tgz"
alw "CO-tar-t"    "$P" "tar tzf $S/a.tgz"
# The floor (a line that writes and names, outside quotes, a path strictly
# inside skills/agents/hooks) is kept: it decides the same for a file and a
# directory operand, and for every copy command.
for src in '.claude/skills/a/SKILL.md' '.claude/skills/a' '.claude/hooks/lib/' '.claude/agents/z.md'; do
  blk "CO-floor-cp"    "$P" "cp -r $src $S/x/"
  blk "CO-floor-rsync" "$P" "rsync -a $src $S/x/"
done
# tar and ln were never write operators of the floor: archiving or linking a
# file or a directory inside skills/agents/hooks elsewhere stays allowed.
for src in '.claude/skills/a/SKILL.md' '.claude/skills/a' '.claude/hooks/lib/' '.claude/agents/z.md'; do
  alw "CO-nofloor-tar"   "$P" "tar czf $S/a.tgz $src"
  alw "CO-nofloor-tar-c" "$P" "tar -c -f $S/a.tar $src"
  alw "CO-nofloor-ln"    "$P" "ln -s $src $S/l"
done

echo "--- item 1: the destination is still judged ---"
for T in '.claude/skills/a/SKILL.md' '".claude/hooks/y.js"' "$P/.claude/agents/z.md" '.claude/settings.json'; do
  blk "CD-cp"      "$P" "cp $S/x/f $T"
  blk "CD-cp-t"    "$P" "cp -t $T $S/x/f"
  blk "CD-cp-tdir" "$P" "cp --target-directory=$T $S/x/f"
  blk "CD-rsync"   "$P" "rsync -a $S/x/ $T"
  blk "CD-install" "$P" "install -m 644 $S/x/f $T"
  blk "CD-install-t" "$P" "install -t $T $S/x/f"
  blk "CD-ln"      "$P" "ln -sf $S/x/f $T"
  blk "CD-mv-dst"  "$P" "mv $S/x/f $T"
  blk "CD-mv-src"  "$P" "mv $T $S/x/"
  blk "CD-tar-c"   "$P" "tar czf $T $S/x"
  blk "CD-tar-c2"  "$P" "tar -c -f $T $S/x"
done
for D in '.claude/skills' '.claude/hooks' "$P/.claude/agents" '.claude/skills/a' '.claude' "$P/.claude"; do
  blk "CD-tar-x-C"   "$P" "tar xzf $S/a.tgz -C $D"
  blk "CD-tar-x-dir" "$P" "tar -x -z -f $S/a.tgz --directory=$D"
  blk "CD-tar-x-cd"  "$P" "cd $D && tar xf $S/a.tgz"
  blk "CD-unzip-d"   "$P" "unzip $S/a.zip -d $D"
  blk "CD-cp-into"   "$P" "cp -r $S/.claude/skills $D/"
done
blk "CD-tar-x-member" "$P" "tar xf $S/a.tgz -C $P .claude/skills/a/SKILL.md"
blk "CD-rsync-del"    "$P" "rsync -a --delete $S/x/ .claude/"
blk "CD-rsync-rm-src" "$P" "rsync -a --remove-source-files .claude/skills/ $S/x/"
blk "CD-ln-one"       "$P/.claude/skills" "ln -s $S/x/f"
blk "CD-install-d"    "$P" "install -d .claude/hooks/new"
blk "CD-dd-of"        "$P" "dd if=$S/x/f of=.claude/settings.json"

echo "--- item 2: declared variables and multi-call wrappers ---"
for decl in export declare typeset readonly 'declare -x' 'typeset -r' 'export A=1'; do
  blk "DECL"       "$P" "$decl X=.claude; rm -rf \$X/skills"
  blk "DECL-q"     "$P" "$decl X=\"$P/.claude/skills\" && rm -rf \"\$X\""
  blk "DECL-redir" "$P" "$decl X=.claude/hooks; echo a > \"\$X/y.js\""
  blk "DECL-brace" "$P" "$decl X=.claude; cp x \${X}/agents/z.md"
  alw "DECL-scratch" "$P" "$decl X=$S/.claude; rm -rf \$X/skills"
  alw "DECL-read"  "$P" "$decl X=.claude; ls \$X/skills"
done
blk "DECL-local"  "$P" 'f() { local X=.claude; rm -rf "$X/skills"; }; f'
blk "DECL-env"    "$P" "env X=.claude bash -c 'rm -rf \$X/skills'"
for w in busybox toybox /bin/busybox 'busybox --' ; do
  blk "MULTI"         "$P" "$w rm -rf .claude/skills"
  blk "MULTI-cp"      "$P" "$w cp x \".claude/hooks/y.js\""
  blk "MULTI-sh"      "$P" "$w sh -c 'rm -rf .claude/agents'"
  blk "MULTI-redir"   "$P" "$w echo a > .claude/settings.json"
  alw "MULTI-read"    "$P" "$w ls .claude/skills"
  alw "MULTI-scratch" "$P" "$w rm -rf $S/.claude/skills"
done

echo "--- item 5: xargs is judged on the items it is given ---"
for T in '.claude/skills/a/SKILL.md' "$P/.claude/agents/z.md" '.claude/settings.json'; do
  blk "XA-herestr"    "$P" "xargs -I{} rm {} <<< $T"
  blk "XA-herestr-q"  "$P" "xargs rm -f <<< \"$T\""
  blk "XA-heredoc"    "$P" $'xargs rm <<\'EOF\'\n'"$T"$'\nEOF'
  blk "XA-heredoc-n"  "$P" $'xargs -n1 rm -f <<EOF\n'"$S/zz $T"$'\nEOF'
  blk "XA-repl"       "$P" "xargs -I % cp $S/x/f % <<< '$T'"
  blk "XA-pipe"       "$P" "printf '%s\n' '$T' | xargs rm"
  blk "XA-pipe-app"   "$P" "printf '%s\n' '$T' | xargs rm -f $S/zz"
  blk "XA-pipe-cp"    "$P" "echo '$T' | xargs -I{} cp $S/x/f {}"
  blk "XA-pipe-heredoc" "$P" $'cat <<\'EOF\' | xargs rm\n'"$T"$'\nEOF'
done
blk "XA-anc"          "$P" "xargs rm -rf <<< .claude"
blk "XA-into-dir"     "$P" "echo .claude/hooks | xargs -I{} cp $S/x/f {}/y.js"
blk "XA-ls-files"     "$P" "git ls-files .claude/skills | xargs rm -f $S/zz"
blk "XA-group"        "$P" "(true; echo '.claude/hooks/y.js') | xargs rm"
# A producer that names a protected path, feeding xargs whose command does
# not take the items as a path (no placeholder, or a placeholder inside an
# unrelated directory), and a protected path named by an unrelated command.
alw "XA-noplace"      "$P" "git ls-files .claude/skills | xargs -I{} rm -f $S/zz"
alw "XA-noplace2"     "$P" "ls .claude/commands | xargs -I{} touch $S/stamp"
alw "XA-scratch-dir"  "$P" "ls .claude/commands | xargs -I{} rm -f $S/zz/{}"
alw "XA-copy-out"     "$P" "echo .claude/settings.json | xargs -I{} cp {} $S/x/"
alw "XA-herestr-noplace" "$P" "xargs -I{} rm $S/zz <<< '.claude/skills/a/SKILL.md'"
alw "XA-unrelated"    "$P" "git status '.claude/skills'; echo $S/zz | xargs rm"
alw "XA-read"         "$P" "git ls-files .claude/skills | xargs wc -l"
alw "XA-scratch"      "$P" "echo $S/.claude/skills/a/SKILL.md | xargs rm"
# A listing producer names a directory to search, not a path to delete: the
# items are what it lists, so the directory is not judged as an ancestor.
for base in "$P" "$H"; do
  alw "XA-find"       "$base" "find . -name '*.orig' | xargs rm"
  alw "XA-find0"      "$base" "find . -name '*.orig' -print0 | xargs -0 rm -f"
  alw "XA-grep"       "$base" "grep -rl tmpmarker . | xargs rm"
  alw "XA-find-mv"    "$base" "find . -name '*.log' | xargs mv -t $S/x"
  alw "XA-find-chmod" "$base" "find . -name '*.sh' | xargs chmod -R a+x"
done
blk "XA-shell-repl"   "$P" "xargs -I{} sh -c 'rm {}' <<< .claude/hooks/y.js"
blk "XA-shell-repl2"  "$P" "echo .claude/skills/a/SKILL.md | xargs -I % bash -c 'cp $S/x/f %'"
alw "XA-shell-repl-ok" "$P" "echo .claude/settings.json | xargs -I % bash -c 'cp % $S/x/'"
blk "XA-echo-anc"     "$P" "echo .claude | xargs rm -rf"
blk "XA-printf-anc"   "$P" "printf '%s\n' .claude/skills | xargs rm -rf"

echo "--- items 3 and 4: case-insensitive and Windows path forms ---"
printf '%s\n' "Object.defineProperty(process, 'platform', { value: 'darwin' });" > "$FX/plat-darwin.js"
printf '%s\n' "Object.defineProperty(process, 'platform', { value: 'win32' });"  > "$FX/plat-win32.js"
# On Linux (case-sensitive) a different case is a different directory.
alw "CASE-linux" "$P" 'rm -rf .Claude/skills'
alw "CASE-linux" "$P" 'cp x .claude/SKILLS/a/SKILL.md'
expect_allow "CASE-linux Write" "$(fp Write "$P/.CLAUDE/skills/a/SKILL.md" "$P")" "${ENVS[@]}"
NODE_PRE=(-r "$FX/plat-darwin.js")
for T in '.Claude/skills' '.CLAUDE/skills/x' '.claude/SKILLS' '".claude/Hooks/y.js"' "$P/.Claude/Agents/z.md" \
         '.claude/Settings.json' '.CLAUDE/sk*' '"$UNSET_VAR_Q/.Claude/Skills/a"'; do
  blk "CASE-darwin" "$P" "rm -rf $T"
  blk "CASE-darwin" "$P" "cp x $T"
done
blk "CASE-darwin-floor" "$P" "cat .CLAUDE/SKILLS/a/SKILL.md > $S/o"
blk "CASE-darwin-cmd"   "$P" 'RM -rf .claude/skills'
blk "CASE-darwin-home"  "$S" 'cp x ~/.Claude/agents/z.md'
alw "CASE-darwin-scratch" "$P" "rm -rf $S/.Claude/Skills"
alw "CASE-darwin-read"  "$P" 'cat .CLAUDE/settings.json'
for t in Write Edit; do
  expect_block "CASE-darwin $t" "$(fp $t "$P/.CLAUDE/Skills/a/SKILL.md" "$P")" "${ENVS[@]}"
  expect_block "CASE-darwin $t rel" "$(fp $t ".claude/settings.LOCAL.json" "$P")" "${ENVS[@]}"
  expect_allow "CASE-darwin $t scratch" "$(fp $t "$S/.Claude/skills/a/SKILL.md" "$P")" "${ENVS[@]}"
done
NODE_PRE=(-r "$FX/plat-win32.js")
WP='C:\proj'; WH='C:\Users\u'
WENVS=(env "HOME=$WH" "CLAUDE_PROJECT_DIR=$WP")
wblk() { expect_block "$1 :: $3" "$(bp "$3" "$2")" "${WENVS[@]}"; }
walw() { expect_allow "$1 :: $3" "$(bp "$3" "$2")" "${WENVS[@]}"; }
for t in Write Edit MultiEdit; do
  expect_block "WIN $t abs"      "$(fp $t 'C:\proj\.claude\skills\a\SKILL.md' "$WP")" "${WENVS[@]}"
  expect_block "WIN $t case"     "$(fp $t 'c:\PROJ\.Claude\Skills\a\SKILL.md' "$WP")" "${WENVS[@]}"
  expect_block "WIN $t fwd"      "$(fp $t 'C:/proj/.claude/hooks/x.js' "$WP")" "${WENVS[@]}"
  expect_block "WIN $t mixed"    "$(fp $t 'C:\proj/.claude\agents/z.md' "$WP")" "${WENVS[@]}"
  expect_block "WIN $t rel"      "$(fp $t '.claude\commands\gsd\y.md' "$WP")" "${WENVS[@]}"
  expect_block "WIN $t dotdot"   "$(fp $t 'C:\proj\src\..\.claude\settings.json' "$WP")" "${WENVS[@]}"
  expect_block "WIN $t home"     "$(fp $t 'C:\Users\u\.claude\settings.local.json' 'D:\work')" "${WENVS[@]}"
  expect_allow "WIN $t scratch"  "$(fp $t 'D:\scratch\.claude\skills\a\SKILL.md' "$WP")" "${WENVS[@]}"
  expect_allow "WIN $t source"   "$(fp $t 'C:\proj\src\x.ts' "$WP")" "${WENVS[@]}"
done
wblk "WIN-bash" "$WP" "rm -rf 'C:\proj\.claude\skills'"
wblk "WIN-bash" "$WP" 'rm -rf C:/proj/.claude/skills'
wblk "WIN-bash" "$WP" 'rm -rf /c/proj/.claude/skills'
wblk "WIN-bash" "$WP" "echo a > '.claude\hooks\x.js'"
wblk "WIN-bash" "$WP" 'cp x "C:\\Users\\u\\.claude\\agents\\z.md"'
wblk "WIN-bash" "$WP" "cp x '.Claude\Settings.json'"
wblk "WIN-bash" "$WP" "rm -rf '.claude\'sk*"
wblk "WIN-bash" "$WP" "rm -rf 'C:\proj\.Claude\'Sk*"
wblk "WIN-bash" "$WP" 'rm -rf .Claude/Sk*'
wblk "WIN-bash" "$WP" "cd 'C:\proj\.claude' && rm -rf skills"
wblk "WIN-bash" "$WP" "cp x \"\$UNSET_VAR_Q\\.claude\\skills\\a\""
wblk "WIN-bash" "$WP" 'rm -rf .claude/skills'
walw "WIN-bash-scratch" "$WP" "rm -rf 'D:\scratch\.claude\skills'"
walw "WIN-bash-read"    "$WP" "cat '.claude\skills\a\SKILL.md'"
walw "WIN-bash-copyout" "$WP" "cp -r '.claude\skills' 'D:\backup\'"
NODE_PRE=()

# ---------------------------------------------------------------------------
# Round-2 review cases (Q1 guard operands). Expected decisions follow the
# effect: where the command writes, deletes or extracts.
# ---------------------------------------------------------------------------
echo "--- unzip: the extraction directory given by -d inside an option cluster ---"
for D in '.claude/skills' '.claude/agents' "$P/.claude/hooks" '".claude/skills"' '.claude'; do
  blk "UZ-cluster-next"     "$P" "unzip -ojd $D $S/a.zip"
  blk "UZ-cluster-quiet"    "$P" "unzip -qqod $D $S/a.zip"
  blk "UZ-cluster-attached" "$P" "unzip -od$D $S/a.zip"
  blk "UZ-cluster-j-att"    "$P" "unzip -jd$D $S/a.zip"
  blk "UZ-cluster-after"    "$P" "unzip $S/a.zip -oqd $D"
done
blk "UZ-cluster-in-dot"   "$P/.claude" "unzip -odskills $S/a.zip"
blk "UZ-cluster-in-dot2"  "$P/.claude" "unzip -ojd agents $S/a.zip"
render_wraps blk "UZ-cluster-wrap" "$P" "$S" "unzip -ojd .claude/skills $S/a.zip"
alw "UZ-cluster-scratch"  "$P" "unzip -ojd $S/out $S/a.zip"
alw "UZ-cluster-scratch2" "$P" "unzip -od$S/x $S/a.zip"
alw "UZ-cluster-copy-out" "$P" "unzip -oqd $S/out .claude/commands/a.zip"
alw "UZ-cluster-list"     "$P" "unzip -lqd .claude/skills $S/a.zip"

echo "--- tar --remove-files deletes the archived members ---"
for M in '.claude/skills' '.claude/hooks/a.js' "$P/.claude/agents" '".claude/skills/a"' '.claude' '.claude/settings.json'; do
  blk "TAR-rmf-end"    "$P" "tar czf $S/a.tgz $M --remove-files"
  blk "TAR-rmf-start"  "$P" "tar --remove-files -czf $S/a.tgz $M"
  blk "TAR-rmf-mid"    "$P" "tar -c --remove-files -f $S/a.tar $M"
  blk "TAR-rmf-long"   "$P" "tar --create --file=$S/a.tar --remove-files $M"
  blk "TAR-rmf-append" "$P" "tar rf $S/a.tar --remove-files $M"
  blk "TAR-rmf-abbrev" "$P" "tar czf $S/a.tgz --remove-f $M"
done
blk "TAR-rmf-dot"      "$P" "tar czf $S/a.tgz --remove-files ."
blk "TAR-rmf-C"        "$S" "tar -C $P -czf $S/a.tgz --remove-files .claude/skills"
blk "TAR-rmf-C-parent" "$S" "tar -C $P/.claude -czf $S/a.tgz --remove-files skills"
blk "TAR-rmf-C-chain"  "$S" "tar -C $P -C .claude -czf $S/a.tgz --remove-files hooks"
blk "TAR-rmf-abs-C"    "$P" "tar -C $S -czf $S/a.tgz --remove-files $P/.claude/skills"
render_wraps blk "TAR-rmf-wrap" "$P" "$S" "tar czf $S/a.tgz --remove-files .claude/skills"
alw "TAR-rmf-scratch"   "$P" "tar czf $S/a.tgz --remove-files $S/x"
alw "TAR-rmf-scratch-C" "$P" "tar -C $S -czf $S/a.tgz --remove-files .claude/skills"
alw "TAR-rmf-other"     "$P" "tar czf $S/a.tgz --remove-files x"

echo "--- tar --one-top-level names the extraction directory ---"
for D in '.claude/skills' '.claude/agents/x' "$P/.claude/hooks" '".claude/skills"' '.claude'; do
  blk "TAR-otl-eq"   "$P" "tar xf $S/a.tgz --one-top-level=$D"
  blk "TAR-otl-mid"  "$P" "tar x --one-top-level=$D -f $S/a.tgz"
  blk "TAR-otl-dash" "$P" "tar -xzf $S/a.tgz --one-top-level=$D"
  blk "TAR-otl-long" "$P" "tar --extract --file=$S/a.tgz --one-top-level=$D"
  blk "TAR-otl-abbr" "$P" "tar xf $S/a.tgz --one-top=$D"
done
blk "TAR-otl-C"       "$P" "tar xf $S/a.tgz -C .claude --one-top-level=skills"
blk "TAR-otl-C-abs"   "$S" "tar -C $P/.claude -xf $S/a.tgz --one-top-level=hooks"
blk "TAR-otl-abs-C"   "$P" "tar xf $S/a.tgz -C $S --one-top-level=$P/.claude/hooks"
blk "TAR-otl-name"    "$P" "tar xf $S/.claude.tar.gz --one-top-level"
blk "TAR-otl-name2"   "$P/.claude" "tar xzf $S/skills.tgz --one-top-level"
blk "TAR-otl-in-dot"  "$P/.claude" "tar xf $S/a.tgz --one-top-level=out"
render_wraps blk "TAR-otl-wrap" "$P" "$S" "tar xf $S/a.tgz --one-top-level=.claude/skills"
alw "TAR-otl-scratch"   "$P" "tar xf $S/a.tgz --one-top-level=$S/out"
alw "TAR-otl-rel"       "$P" "tar xf $S/a.tgz --one-top-level=out"
alw "TAR-otl-plain"     "$P" "tar xf $S/a.tgz --one-top-level"
alw "TAR-otl-plain-mem" "$P" "tar xf $S/a.tgz --one-top-level x"
alw "TAR-otl-C-scratch" "$P" "tar xf $S/a.tgz -C $S --one-top-level=.claude/skills"
alw "TAR-otl-create"    "$P" "tar czf $S/a.tgz --one-top-level=.claude/skills x"

echo "--- tar name rewrites that land members under a protected path ---"
for X in "--transform 's,^,.claude/skills/,'" "--transform='s,^,.claude/skills/,'" "--xform 's|^|.claude/hooks/|'" \
         "--xform=s,^,$P/.claude/agents/," "-s ',^,.claude/skills/,'" "--transform 's,^pkg/,.claude/skills/,'" \
         "--transform 's,^,.claude/,'" "--transform 's/^/.claude\/skills\//'" "--transform 's,x,y,;s,^,.claude/skills/,'" \
         "--transform 's,^,.claude/sk,'" "--transform 's,^,.claude/settings.json,'" "--xfo 's,^,.claude/skills/,'" \
         "--tr 's,^,.claude/skills/,'"; do
  blk "TAR-xform"      "$P" "tar xf $S/a.tgz $X"
  blk "TAR-xform-dash" "$P" "tar -x -f $S/a.tgz $X"
  blk "TAR-xform-long" "$P" "tar --extract $X --file $S/a.tgz"
done
blk "TAR-xform-s-first"  "$P" "tar -s,^,.claude/skills/, -xf $S/a.tgz"
blk "TAR-xform-s-first2" "$P" "tar -s ',^,.claude/hooks/,' -xf $S/a.tgz"
blk "TAR-xform-mode-abbrev" "$P" "tar --extr --file=$S/a.tgz --transform 's,^,.claude/skills/,'"
blk "TAR-xform-C"       "$S" "tar xf $S/a.tgz -C $P --transform 's,^,.claude/skills/,'"
blk "TAR-xform-cd"      "$S" "cd $P && tar xf $S/a.tgz --transform 's,^,.claude/skills/,'"
blk "TAR-xform-unknown" "$P" "tar xf $S/a.tgz --transform \"s,^,\$UNSET_Q/.claude/skills/,\""
blk "TAR-xform-garbled" "$P" "tar xf $S/a.tgz --transform 'not-sed .claude/skills/'"
render_wraps blk "TAR-xform-wrap" "$P" "$S" "tar xf $S/a.tgz --transform 's,^,.claude/skills/,'"
alw "TAR-xform-plain"   "$P" "tar xf $S/a.tgz --transform 's,^pkg/,src/,'"
alw "TAR-xform-backref" "$P" "tar xf $S/a.tgz --transform 's,^\(.*\)$,\1.orig,'"
alw "TAR-xform-scratch" "$P" "tar xf $S/a.tgz -C $S --transform 's,^,.claude/skills/,'"
alw "TAR-xform-create"  "$P" "tar czf $S/a.tgz --transform 's,^,.claude/skills/,' x"
alw "TAR-xform-list"    "$P" "tar tf $S/a.tgz --transform 's,^,.claude/skills/,'"
alw "TAR-same-order"    "$P" "tar xsf $S/a.tgz"

echo "--- wrapper chains longer than the reader follows one by one ---"
rep() { local s="" k; for ((k = 0; k < $2; k++)); do s+="$1 "; done; printf '%s' "$s"; }
for w in sudo env nice busybox nohup command 'sudo -u root' 'env A=1' 'timeout 5' 'stdbuf -o0' 'sudo env'; do
  for n in 15 16 17 40; do
    blk "WRAP-depth-$n"     "$P" "$(rep "$w" $n)rm -rf .claude/skills"
  done
  blk "WRAP-depth-cp"       "$P" "$(rep "$w" 20)cp x \".claude/hooks/y.js\""
  blk "WRAP-depth-var"      "$P" "X=.claude; $(rep "$w" 20)rm -rf \$X/skills"
  blk "WRAP-depth-cd"       "$P" "cd .claude && $(rep "$w" 20)rm -rf skills"
  blk "WRAP-depth-dot"      "$P" "$(rep "$w" 20)rm -rf ."
  blk "WRAP-depth-root"     "$S" "$(rep "$w" 20)rm -rf $P"
  blk "WRAP-depth-sh"       "$P" "$(rep "$w" 20)bash -c 'cd .claude && rm -rf skills'"
  alw "WRAP-depth-scratch"  "$P" "$(rep "$w" 20)rm -rf $S/x"
done
blk "WRAP-depth-xargs"   "$P" "echo .claude/skills | $(rep sudo 20)xargs rm -rf"
blk "WRAP-depth-xargs-anc" "$P" "echo .claude | $(rep sudo 20)xargs rm -rf"
render_wraps blk "WRAP-depth-wrap" "$P" "$S" "$(rep sudo 20)rm -rf .claude/skills"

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
