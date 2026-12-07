#!/usr/bin/env node
// gsd-hook-version: 1.49.1133
// Git-Add Blocker — PreToolUse hook
//
// BLOCKS git add / git stage / git commit -a operations that would stage
// paths under:
//   .planning/, .claude/, .archive/, artifacts/                    (v1.49.585)
//   .gsd/, .chipset/, .env, project-claude/hooks/.log/             (v1.49.653)
//
// Authored 2026-04-28 in v1.49.585 component C02.
// Extended 2026-05-15 per CONCERNS §2.3 + §7.4 hardening: closes the
// 556 MB .gsd/intelligence.db accidental-stage exposure + the production
// `git add -f .env` FTP-credential-leak exposure.
//
// Codified lessons (v1.49.654 C08 discipline-coverage codification):
//   Lesson #10201 — git-add-blocker compound-command detection;
//     `git add -A; git commit -m ...; git add -f .env` chained commands
//     must be scanned at proximity-level so that the .env staging is
//     blocked even when wrapped in heredoc bodies or quoted-string args.
//     Hook revision lives at obs#2 reaffirm; v1.49.653 §7.4 extension
//     hardened the regex against further compound-command false-negatives.
//
// Revised 2026-11-29: the decision is made per simple command (see "Canonical
// form" below). Before, only the first git word on a line was judged and every
// later word on the line was read as its argument, so a staging command in
// second position passed and a protected path named by a later, unrelated
// command was refused.
// On a line the new judge cannot vouch for, the previous rule is kept as a
// floor, so nothing it refused is let through there. A forced add is judged
// more strictly than one without -f, as git skips ignored paths unless forced.
//
// Spec:    .planning/missions/v1-49-585-concerns-cleanup/components/02-git-add-blocker.md
// Contract: .planning/missions/v1-49-585-concerns-cleanup/work/specs/hook-conventions.md
//
// Scope: tool_name === "Bash" only. Non-Bash calls pass through.
//
// ALLOW overrides:
//   - process.env.SC_FORCE_ADD === '1'  (operator-explicit)
//
// Output: stdout JSON.
//   ALLOW: {}
//   BLOCK: {"decision": "block", "reason": "<structured error>"}
// Exit code: always 0.

const fs = require('fs');
const path = require('path');
const os = require('os');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

// Module-scope compiled regex. Multi-line alternation joined for readability.
const PROTECTED_PATH_RE = new RegExp([
  // v1.49.585 baseline:
  '^\\.?\\.?\\/?\\.?(?:planning|claude|archive)\\/',  // {planning,claude,archive}/ at start (with optional ./, ../, . prefixes)
  '^artifacts\\/',                                     // artifacts/ at start
  '(?:^|\\/)(?:\\.planning|\\.claude|\\.archive|artifacts)\\/',  // dotted variants anywhere
  // v1.49.653 hardening (CONCERNS §2.3 + §7.4):
  '^\\.?\\.?\\/?\\.(?:gsd|chipset)(?:\\/|$)',          // .gsd/, .chipset/ at start
  '(?:^|\\/)\\.(?:gsd|chipset)(?:\\/|$)',               // .gsd/, .chipset/ anywhere
  '^\\.env(?:$|\\/)',                                   // .env file or .env/ dir at start
  '(?:^|\\/)\\.env(?:$|\\/)',                           // .env anywhere
  '^project-claude\\/hooks\\/\\.log(?:\\/|$)',          // project-claude/hooks/.log at start
  '(?:^|\\/)project-claude\\/hooks\\/\\.log(?:\\/|$)',  // anywhere
].join('|'));

// Spec reference path
const SPEC_REF = '.planning/missions/v1-49-585-concerns-cleanup/components/02-git-add-blocker.md';

function failClosed(reasonTag, detail) {
  // Operators with the explicit SC_FORCE_ADD=1 override pass even when
  // the hook input itself is broken.
  if (process.env.SC_FORCE_ADD === '1') {
    process.stdout.write('{}');
    process.exit(0);
  }
  const reason = [
    `[git-add-blocker] BLOCKED: ${reasonTag}`,
    `  Detail:   ${detail}`,
    `  Reason:   hook-input-malformed (fail-closed default)`,
    `  Override: SC_FORCE_ADD=1 <command> (use only if you understand the implication)`,
    `  See:      ${SPEC_REF}`,
  ].join('\n');
  try { logDecision('block', null, null, 'fail-closed'); } catch { /* never let logging break the hook */ }
  process.stdout.write(JSON.stringify({ decision: 'block', reason }));
  process.exit(0);
}

// ─── Main ────────────────────────────────────────────────────────────────────
//
// A line that names git is judged in a worker thread under a watchdog: a hook
// that times out does not block, so an answer that is late, or a judge that
// runs out of memory, counts as a refusal. A line that does not name git is
// judged here; it would be allowed either way.
const WATCHDOG_MS = 2600;

// A payload this guard cannot read is a failure, and a failure refuses the call:
// the harness registers the guard with onFailure: block, and this keeps the
// guard's own answer the same. A well-formed payload for a tool the guard does
// not judge is allowed further down.
function unreadablePayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'the payload is not a JSON object';
  if (typeof data.tool_name !== 'string' || data.tool_name === '') return 'the payload has no tool_name';
  const ti = data.tool_input;
  if (ti !== undefined && (ti === null || typeof ti !== 'object' || Array.isArray(ti))) return 'tool_input is not an object';
  return null;
}

if (isMainThread) {
  let input = '';
  const stdinTimeout = setTimeout(() => {
    failClosed('hook stdin timeout', 'no data received from Claude Code within 3s');
  }, 3000);

  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => input += chunk);
  process.stdin.on('end', () => {
    clearTimeout(stdinTimeout);

    let parsed;
    try {
      // Empty stdin is a failure too: JSON.parse('') throws.
      parsed = JSON.parse(input);
    } catch (err) {
      return failClosed('hook input malformed', `JSON.parse failed: ${err && err.message ? err.message : err}`);
    }
    const problem = unreadablePayload(parsed);
    if (problem) return failClosed('hook input malformed', problem);

    const toolName = parsed.tool_name || '';
    const toolInput = parsed.tool_input || {};

    // Out of scope: non-Bash
    if (toolName !== 'Bash') return respond('{}');

    // Override: SC_FORCE_ADD=1
    if (process.env.SC_FORCE_ADD === '1') {
      logDecision('allow-override', toolInput.command, 'SC_FORCE_ADD');
      return respond('{}');
    }

    const command = String(toolInput.command || '');
    if (!command) return respond('{}');
    const cwd = typeof parsed.cwd === 'string' ? parsed.cwd : undefined;

    decide(command, cwd, (decision) => {
      if (decision.block) {
        const reason = formatBlockMessage(decision.matchedPath, command, decision);
        logDecision('block', command, null, decision.matchedPath);
        return respond(JSON.stringify({ decision: 'block', reason }));
      }
      respond('{}');
    });
  });
}

function respond(text) {
  process.stdout.write(text, () => process.exit(0));
}

function decide(command, cwd, done) {
  if (!namesGit(command)) {
    let decision;
    try {
      decision = evaluateGitCommand(command, { cwd });
    } catch (err) {
      return failClosed('hook internal error', `evaluateGitCommand threw: ${err && err.message ? err.message : err}`);
    }
    return done(decision);
  }
  let settled = false;
  let timer = null;
  const finish = (decision) => {
    if (settled) return;
    settled = true;
    if (timer) clearTimeout(timer);
    done(decision);
  };
  const failed = (why) => finish({ block: true, matchedPath: '(' + why + '; the line names git)' });
  let worker;
  try {
    worker = new Worker(__filename, {
      workerData: { command, cwd },
      resourceLimits: { maxOldGenerationSizeMb: 256, maxYoungGenerationSizeMb: 32, stackSizeMb: 8 },
      stdout: true,
      stderr: true,
    });
  } catch (err) {
    return failed('the judge could not start: ' + (err && err.message ? err.message : err));
  }
  timer = setTimeout(() => {
    failed('not judged within ' + WATCHDOG_MS + ' ms');
    worker.terminate();
  }, WATCHDOG_MS);
  worker.on('message', (decision) => {
    if (decision && typeof decision === 'object' && !decision.error) finish(decision);
    else failed('the judge failed: ' + (decision && decision.error));
  });
  worker.on('error', (err) => failed('the judge failed: ' + (err && (err.code || err.message) ? (err.code || err.message) : err)));
  worker.on('exit', () => failed('the judge stopped without an answer'));
}

// ─── Canonical form ──────────────────────────────────────────────────────────
//
// The decision is made on the simple commands a line would run, never on the
// line as it happens to be typed. parseInto() reads the text the way bash
// does: it splits at the shell's own separators (; & && | || newline,
// subshell parentheses), follows command and process substitution, removes
// quoting (ANSI-C escapes decoded), and keeps redirections apart from the
// words. Each command comes back as
//   words    its argv, quotes removed
//   redirs   redirection targets            herestr  here-string words
//   docs     the heredoc text it reads      subs     commands substituted into it
// A staging command is judged on what belongs to it and on nothing else: the
// words of a neighbouring command are not its arguments.
//
// What git does, and what this relies on. No protected path is untracked
// and unignored, and the tracked ones are the repo's own files that only
// match the patterns by name (src/brainstorm/artifacts/, test fixtures under
// a .claude/ directory); the self-test checks both. Without -f, git add skips
// an ignored untracked path, so only a forced add can stage one. Hence:
//   - a pathspec that names a protected path is refused, forced or not
//     (pathspec magic, brace expansion and expansions that may be empty are
//     taken off first: ":(top).env", ".env{,}", ".env$x");
//   - a forced add is refused as well when it cannot be seen to stay clear of
//     them: a pathspec filled in at run time ("$f", $(…), xargs, find -exec
//     {}, --pathspec-from-file), the whole tree (also less an exclusion,
//     ":!.env"), a glob that can match a protected name, a directory that
//     holds one (looked up on disk from the shell's directory, the hook's,
//     and each literal cd, pushd, -C or env -C target on the line), any add
//     run from a protected directory (cd, pushd, -C, env -C, --work-tree,
//     also inside eval or sh -c), a path that is not there yet on a line
//     that creates files, and any path after a change of directory not known
//     until run time (cd or pushd to a target that is not literal or under
//     CDPATH, any popd, pushd +N, a directory longer than PATH_MAX), and a
//     forced add with more paths times directories the line may be in than
//     REACH_LIMIT lookups;
//   - an add counts as forced when a force flag is among its words (also
//     once the expansions in a word are empty, "-f$x", or when a literal
//     "-" stands before an expansion, -"$F"), or when one of its arguments
//     is filled in at run time and a force flag is among the data of the
//     line: assignment values, array elements, "set" and "for" lists, what
//     echo and printf print, here-string and heredoc text (not a commit
//     message), the arguments of a function the line defines, default
//     values ("${o:-f}"), or a "-" next to an expansion that ends where
//     option letters begin ("${o}f"). The options of other commands ("[ -f
//     x ]", "rm -f", "git push -f") are not data. git commit is refused on
//     the same reading of "-a" and "--all";
//   - a line that rewrites, moves or removes an ignore file, appends a
//     negation to one, or points git at other rules makes every add on it
//     forced. Any of rm, mv, cp, ln, truncate, sed, perl, tee (without -a),
//     install, dd, unlink, shred, ed, ex or rsync naming an ignore file
//     counts, whatever its options; so do a git command naming
//     core.excludesFile and git rm, mv, checkout, restore, reset, stash,
//     apply or am naming an ignore file. Also counted: an ignore file
//     matched by a glob or a brace list (a shell glob matches the leading
//     dot only when it spells it, unless dotglob or GLOBIGNORE is set), or
//     named through an expansion (its own text, "$(echo .gitignore)", a
//     value the line assigns to its variable, or, for a variable the line
//     sets some other way such as read, a nameref, an array element or more
//     than 64 assignments, any data of the line naming one); find -delete, -exec of a command that writes or -fprint,
//     unless a -name test before the action in its branch rules an ignore
//     file out; xargs with any command not known to be read-only, and any
//     parallel, whatever their input;
//     an editor or interpreter given an ignore file; and an append whose
//     text is not on the line.
//     "git update-index --add" is judged as a forced add.
//
// Text that is data to the outer shell can be a script to whatever reads it
// (Lesson #10201). These are read as command lines:
//   - the script given to "sh -c" (with its positional arguments filled in),
//     to "sh <<<", "source" or "eval", "env -S", the value of an alias, a git
//     alias set by "-c alias.x=…" or "git config alias.x …" on the line;
//   - what earlier commands print (echo, printf, here-strings) and every
//     assignment value, when the line has a command that runs text arriving
//     as data: a shell reading standard input, a /dev/fd file or a <( ) file,
//     eval of an expansion, a command named by an expansion, sort with a
//     shell as its compress program, or a shell, source or make given a file
//     the line writes;
//   - a string given to a command that hands it to a shell (flock -c, watch,
//     ssh, su -c, trap, mapfile -C, …; git rebase -x, bisect run, submodule
//     foreach);
//   - text bash expands later than the word it is in: a subscript read as a
//     number ('a[$(…)]'), a prompt string (PS4, ${x@P}), PROMPT_COMMAND, a
//     function exported as BASH_FUNC_x%%;
//   - a command brace expansion builds ("{git,add,-f,.env}");
//   - code given to an interpreter (node -e, python -c, perl -e, an awk
//     program, a heredoc to one, a file the line writes and an interpreter
//     runs): each string literal, and each run of adjacent literals (an
//     argument list) joined by spaces;
//   - heredoc text, except where it is plainly data: a commit message (the
//     standard input of git commit, tag, notes or merge, or of gh pr, issue
//     or release with --body-file -, directly or through a lone cat; or a
//     lone cat in a $( ) inside double quotes of a command that runs nothing
//     it is given), or any heredoc on a line this judge vouches for (see
//     isVouched). Heredoc text that reaches no shell (prose written to a
//     file, say) is judged on what of it parses as commands.
//   A script written on one line and run by a later Bash call is not seen by
//   either call.
//
// Commands are found behind command, builtin, nohup, exec, env, timeout,
// nice, stdbuf, setsid and time; a command named by a glob that can match
// "git", by an expansion, or by a file the line writes may be git.
//
// Where heredoc text starts and where it ends decide what is text and what
// runs. Both places follow bash (checked against 5.2), and a form whose
// reading depends on the shell's version is not guessed at.
//
// What cannot be read exactly is the fail-closed case:
//   - a syntax error (an unterminated quote, an unclosed substitution, a
//     heredoc whose start or end is ambiguous) in text handed to a shell: the
//     commands parsed up to the error are judged, then conservativeScan()
//     reads the whole text with every later word counting as an argument;
//   - nesting past MAX_DEPTH, or a text not judged within DEADLINE_MS: blocked
//     when the text names git at all;
//   - the floor: on a line this judge does not vouch for (isVouched), what the
//     previous matcher refused (the first git word, with every later word as
//     its argument) is refused still;
//   - the watchdog: a line that names git is judged in a worker thread, and
//     an answer that is not back within WATCHDOG_MS, or a judge that fails or
//     runs out of memory, blocks. (A PreToolUse hook that runs past its
//     timeout does not block the call, so a slow answer would be a bypass.)

const SHELL_NAMES = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh', 'rbash', 'mksh', 'ash', 'yash', 'posh', 'fish']);
// git by its bare name or from a system directory.
const SYSTEM_GIT_RE = /^(?:(?:\/usr(?:\/local)?)?\/bin\/)?git$/;
// Subcommands whose text input is a message.
const GIT_MESSAGE_SUBCOMMANDS = new Set(['commit', 'tag', 'notes', 'merge']);
const GIT_OPTIONS_WITH_VALUE = new Set([
  '-C', '-c', '--git-dir', '--work-tree', '--namespace', '--super-prefix', '--attr-source', '--config-env',
]);
// Words that stand in front of a command without being one.
const KEYWORD_PREFIXES = new Set(['if', 'then', 'else', 'elif', 'while', 'until', 'do', '!', '{', 'time']);
// At the start of a command, or after only these words, "((" opens arithmetic.
const ARITHMETIC_MAY_FOLLOW = new Set([...KEYWORD_PREFIXES, '-p', 'coproc', 'for']);
// Short options of git commit that take a value: in a cluster such as -am the
// letters after one of these are its value, not further flags.
const COMMIT_SHORT_WITH_VALUE = 'mFCctSu';
// Global options of git that take no value: after one of these the next word
// is the subcommand. After an option not listed anywhere, it may be a value.
const GIT_FLAG_OPTIONS = new Set([
  '--no-pager', '-p', '--paginate', '-P', '--bare', '--no-replace-objects', '--literal-pathspecs',
  '--glob-pathspecs', '--noglob-pathspecs', '--icase-pathspecs', '--no-optional-locks', '--no-advice',
  '--no-lazy-fetch', '--version', '--help', '-h', '-v',
]);
// Commands that run nothing they are given, whether as text, as a file or in
// their arguments (git and gh are judged by isInertCommand).
const INERT_COMMANDS = new Set([
  'cat', 'tee', 'echo', 'printf', 'ls', 'mkdir', 'rmdir', 'rm', 'touch', 'cp', 'mv', 'ln', 'chmod',
  'cd', 'pushd', 'popd', 'pwd', 'true', 'false', ':', 'test', '[', 'head', 'tail', 'wc', 'sort', 'uniq',
  'cut', 'tr', 'diff', 'cmp', 'comm', 'date', 'sleep', 'mktemp', 'basename', 'dirname', 'realpath',
  'readlink', 'stat', 'file', 'du', 'df', 'grep', 'egrep', 'fgrep', 'rg', 'jq', 'column', 'fold', 'fmt',
  'nl', 'paste', 'rev', 'tac', 'base64', 'sha256sum', 'sha1sum', 'md5sum', 'cksum', 'wait', 'read',
  'shopt', 'set', 'for', 'case', 'select', 'in', 'fi', 'done', 'esac', '}', ';;',
]);
const GH_INERT_SUBCOMMANDS = new Set([
  'pr', 'issue', 'release', 'repo', 'api', 'run', 'workflow', 'auth', 'browse', 'gist', 'label', 'search',
  'status', 'secret', 'variable', 'cache', 'project', 'ruleset', 'org',
]);
// The files git runs as hooks, wherever core.hooksPath points.
const GIT_HOOK_NAMES = new Set([
  'applypatch-msg', 'pre-applypatch', 'post-applypatch', 'pre-commit', 'pre-merge-commit', 'prepare-commit-msg',
  'commit-msg', 'post-commit', 'pre-rebase', 'post-checkout', 'post-merge', 'pre-push', 'pre-receive', 'update',
  'proc-receive', 'post-receive', 'post-update', 'reference-transaction', 'push-to-checkout', 'pre-auto-gc',
  'post-rewrite', 'sendemail-validate', 'fsmonitor-watchman', 'post-index-change',
]);
// Assignments that change what a later command is or runs.
const DANGEROUS_ASSIGNMENT_RE = /^(?:PATH|BASH_ENV|ENV|SHELLOPTS|BASHOPTS|PROMPT_COMMAND|IFS|LD_[A-Z_]*|BASH_FUNC_[^=]*|GIT_[A-Z0-9_]*|PAGER|MANPAGER|EDITOR|VISUAL|LESSOPEN|LESSCLOSE)\+?=/;
// git subcommands that run nothing they are given (see isInertCommand).
const GIT_INERT_SUBCOMMANDS = new Set([
  'status', 'log', 'diff', 'show', 'add', 'stage', 'commit', 'push', 'pull', 'fetch', 'branch', 'checkout', 'switch',
  'restore', 'reset', 'stash', 'tag', 'rev-parse', 'ls-files', 'ls-tree', 'ls-remote', 'remote', 'merge', 'cherry-pick',
  'revert', 'mv', 'rm', 'describe', 'shortlog', 'blame', 'grep', 'check-ignore', 'init', 'clone', 'notes', 'reflog',
  'rev-list', 'cat-file', 'show-ref', 'symbolic-ref', 'for-each-ref', 'count-objects', 'version', 'help', 'diff-tree',
  'diff-index', 'diff-files', 'merge-base', 'name-rev', 'range-diff', 'format-patch', 'apply', 'worktree', 'gc', 'fsck',
]);
const ASSIGNMENT_RE = /^[A-Za-z_][A-Za-z0-9_]*(?:\[[^\]]*\])?\+?=/;
// Commands that hand a string they are given to a shell, and the git
// subcommands that do.
const STRING_RUNNERS = new Set(['flock', 'watch', 'ssh', 'su', 'runuser', 'script', 'tmux', 'screen', 'parallel', 'sudo', 'nix-shell', 'entr', 'trap', 'mapfile', 'readarray']);
const GIT_STRING_SUBCOMMANDS = new Set(['rebase', 'submodule', 'bisect', 'filter-branch']);
const INTERPRETERS = /^(?:node(?:js)?|deno|bun|python[0-9.]*|pypy[0-9.]*|perl[0-9.]*|ruby[0-9.]*|php[0-9.]*|lua[0-9.]*|Rscript|tclsh[0-9.]*|osascript|awk|gawk|mawk)$/;
// Where a shell reads its script when it is given this as the script file.
const DECLARATIONS = new Set(['export', 'local', 'declare', 'typeset', 'readonly']);
const STDIN_SCRIPT_RE = /^(?:-|\/dev\/stdin|\/dev\/fd\/[0-9]+|\/proc\/(?:self|[0-9]+)\/fd\/[0-9]+|<\(\))$/;
// Names a glob is tried against, and directories above a protected path.
const PROTECTED_SAMPLES = ['.env', 'a/.env', '.planning/x', '.claude/x', '.archive/x', 'artifacts/x', '.gsd', '.chipset', 'project-claude/hooks/.log/x'];
const PROTECTED_ANCESTORS = new Set(['project-claude', 'project-claude/hooks']);
const WALK_LIMIT = 20000;
// Options of git commit whose value is the next word.
const COMMIT_SHORT_VALUE_NEXT = 'mFCct';
const COMMIT_LONG_VALUE_NEXT = new Set([
  '--message', '--file', '--reuse-message', '--reedit-message', '--fixup', '--squash',
  '--author', '--date', '--template', '--cleanup', '--trailer', '--pathspec-from-file',
]);
const MAX_DEPTH = 6;
const DEADLINE_MS = 2000;
const COMMIT_ALL = '(git commit -a — would stage all modifications)';
// How an expansion appears inside a parsed word: the placeholders the parser
// leaves for substitutions and arithmetic, and variable references.
// (the inner part of ${…} stops at the next "$": nested forms are taken off
// from the inside out, and a long run of "${" costs linear time)
const EXPANSION_RE = /\$\(\)|[<>]\(\)|\(\(\)\)|\$\{[^}$]*\}|\$[A-Za-z_][A-Za-z0-9_]*/g;

class ShellSyntaxError extends Error {}
class DeadlineError extends Error {}

function tick(run) {
  run.ticks += 1;
  if ((run.ticks & 127) === 0 && Date.now() > run.deadline) throw new DeadlineError('deadline');
}

function baseName(word) {
  const k = word.lastIndexOf('/');
  return k < 0 ? word : word.slice(k + 1);
}

// "git", or a path to it ("/usr/bin/git", "./git"). Not "s/git", a word that
// only ends in it.
function isGitWord(word) {
  return word === 'git' || /^(?:\/|\.\.?\/|~\/)(?:[^\/]+\/)*git$/.test(word);
}

// A word that the shell fills in when the command runs.
// git, or a word a glob turns into git ("/usr/bin/gi[t]").
function mayBeGit(word) {
  if (isGitWord(word)) return true;
  const base = baseName(word);
  if (!/[*?[]/.test(base) || base.length > 64) return false;
  return globRegex(base).test('git');
}

function globRegex(p) {
  let re = '';
  for (let k = 0; k < p.length; k++) {
    const ch = p[k];
    if (ch === '*') re += '.*';
    else if (ch === '?') re += '.';
    else if (ch === '[') {
      const e = p.indexOf(']', k + 2);
      if (e < 0) { re += '\\['; continue; }
      re += '[' + p.slice(k + 1, e).replace(/^!/, '^').replace(/\\/g, '\\\\') + ']';
      k = e;
    } else re += ch.replace(/[.+^$${}()|\\/]/g, '\\$&');
  }
  try { return new RegExp('^(?:' + re + ')$'); } catch { return /^git$/; }
}

function hasExpansion(word) {
  return /\$[\w@*#?$!{(-]/.test(word) || word.includes('<()') || word.includes('>()');
}

// A pathspec that names a directory stages what is under it, so the bare
// name of a protected directory is the same request as the name with its
// slash: "git add .planning" is "git add .planning/".
function isProtectedPath(pathspec) {
  for (const form of pathspecForms(pathspec)) {
    if (matchesProtected(form)) return true;
  }
  return false;
}

function matchesProtected(p) {
  if (PROTECTED_PATH_RE.test(p) || PROTECTED_PATH_RE.test(p + '/')) return true;
  // An expansion may expand to nothing: ".env$(true)" and ".env$x" can be ".env".
  if (p.includes('$') || p.includes('()')) {
    let bare = p;
    for (let k = 0; k < 64; k++) {
      const next = bare.replace(EXPANSION_RE, '');
      if (next === bare) break;
      bare = next;
    }
    if (bare && bare !== p) return PROTECTED_PATH_RE.test(bare) || PROTECTED_PATH_RE.test(bare + '/');
  }
  return false;
}

// The paths a pathspec word can stand for: git's pathspec magic taken off
// (":(top).env" is ".env"; an exclusion stages nothing) and braces expanded
// (".env{,}" is ".env .env").
function pathspecForms(word) {
  let w = word;
  let icase = false;
  const magic = /^:(?:\(([^)]*)\)|([/!^]*))/.exec(w);
  if (magic) {
    const long = magic[1] || '';
    const short = magic[2] || '';
    if (short.includes('!') || short.includes('^') || /(?:^|,)exclude(?:,|$)/.test(long)) return [];
    icase = /(?:^|,)icase(?:,|$)/.test(long);
    w = w.slice(magic[0].length);
  }
  const forms = braceForms(w, 64);
  // ":(icase).ENV" matches ".env"
  return icase ? forms.concat(forms.map(f => f.toLowerCase())) : forms;
}

// ":!x", ":^x", ":(exclude)x": a pathspec that only takes paths away. With
// no other pathspec, git applies it to the whole tree.
function isExcludePathspec(word) {
  const magic = /^:(?:\(([^)]*)\)|([/!^]*))/.exec(word);
  if (!magic) return false;
  return (magic[2] || '').includes('!') || (magic[2] || '').includes('^') || /(?:^|,)exclude(?:,|$)/.test(magic[1] || '');
}

function braceForms(w, limit) {
  if (!w.includes('{') || !w.includes(',')) return [w];
  const out = [];
  const stack = [w];
  while (stack.length) {
    const x = stack.pop();
    const m = /\{([^{}]*,[^{}]*)\}/.exec(x);
    if (!m) { out.push(x); continue; }
    if (out.length + stack.length > limit) { out.push(x); continue; }
    // pushed last to first, so that the forms come out in the shell's order
    const alts = m[1].split(',');
    for (let k = alts.length - 1; k >= 0; k--) stack.push(x.slice(0, m.index) + alts[k] + x.slice(m.index + m[0].length));
  }
  return out;
}

// The index of the word a command is run by: after the keywords in front of
// it and its "VAR=value" assignments. words.length when there is none.
function nameIndex(words) {
  let i = 0;
  while (i < words.length && (KEYWORD_PREFIXES.has(words[i]) || ASSIGNMENT_RE.test(words[i]))) i += 1;
  return i;
}

// The options of the wrappers below that run the command after them: short
// letters that take a value (sv) or not (sf), long options that take a value
// (lv) or not (lf), and the words before the command (pos: a priority, a mask
// or a duration). An option not listed here makes the command a guess.
const WRAPPER_SPECS = {
  nohup: {sv: '', sf: '', lv: [], lf: ['--help', '--version'], pos: 0},
  setsid: {sv: '', sf: 'cfw', lv: [], lf: ['--ctty', '--fork', '--wait', '--help', '--version'], pos: 0},
  time: {sv: 'fo', sf: 'apqvV', lv: ['--format', '--output'], lf: ['--append', '--portability', '--quiet', '--verbose', '--help', '--version'], pos: 0, out: ['o', '--output']},
  // GNU and uutils env: -S puts the command inside its value, and
  // --ignore-signal takes a value in one and only an attached one in the other
  env: {sv: 'uCSaf', sf: 'i0vhV', lv: ['--unset', '--chdir', '--split-string', '--argv0', '--file'], lf: ['--ignore-environment', '--null', '--debug', '--list-signal-handling', '--default-signal', '--block-signal', '--help', '--version'], pos: 0, gs: 'S', lg: ['--split-string', '--ignore-signal'], dir: 'C', ldir: ['--chdir'], lsplit: ['--split-string']},
  exec: {sv: 'a', sf: 'cl', lv: [], lf: [], pos: 0},
  command: {sv: '', sf: 'pvV', lv: [], lf: [], pos: 0},
  builtin: {sv: '', sf: '', lv: [], lf: [], pos: 0},
  busybox: {sv: '', sf: '', lv: [], lf: ['--list', '--list-full', '--install', '--help'], pos: 0},
  nice: {sv: 'n', sf: '', lv: ['--adjustment'], lf: ['--help', '--version'], pos: 0, num: true},
  ionice: {sv: 'cnpPu', sf: 't', lv: ['--class', '--classdata', '--pid', '--pgid', '--uid'], lf: ['--ignore', '--help', '--version'], pos: 0},
  stdbuf: {sv: 'ioe', sf: '', lv: ['--input', '--output', '--error'], lf: ['--help', '--version'], pos: 0},
  chrt: {sv: 'TPD', sf: 'bdfiorRampvhV', lv: ['--sched-runtime', '--sched-period', '--sched-deadline'], lf: ['--all-tasks', '--batch', '--deadline', '--fifo', '--idle', '--max', '--other', '--pid', '--reset-on-fork', '--rr', '--verbose', '--help', '--version'], pos: 1},
  taskset: {sv: '', sf: 'acphV', lv: [], lf: ['--all-tasks', '--cpu-list', '--pid', '--help', '--version'], pos: 1},
  timeout: {sv: 'ks', sf: 'fpv', lv: ['--kill-after', '--signal'], lf: ['--foreground', '--preserve-status', '--verbose', '--help', '--version'], pos: 1},
};
for (const sp of Object.values(WRAPPER_SPECS)) {
  sp.lv = new Set([...sp.lv, ...(sp.lg || [])]); sp.lf = new Set(sp.lf); sp.lg = new Set(sp.lg || []);
  sp.out = new Set(sp.out || []); sp.ldir = new Set(sp.ldir || []); sp.lsplit = new Set(sp.lsplit || []);
}

// Past the options of the wrapper at words[i] (and its priority, mask or
// duration): the index of its command, whether an option was one the spec
// does not list or one that leaves the command unknown, and the files its
// output options name (time -o), the directories its directory options name
// (env -C) and the strings its split options give (env -S), each with the
// index after it.
function wrapperSkip(words, i, spec) {
  let j = i + 1, guessed = false;
  const outputs = [], dirs = [], splits = [];
  while (j < words.length && /^-./.test(words[j])) {
    const a = words[j];
    if (a === '--') { j += 1; break; }
    if (spec.num && /^--?\d+$/.test(a)) { j += 1; continue; }   // nice -10
    if (a.startsWith('--')) {
      const kind = longOptionKind(a, spec.lv, spec.lf);
      const name = a.split('=')[0];
      const is = (set, min = 2) => [...set].some(o => o === name || (name.length > min && o.startsWith(name)));
      const val = a.includes('=') ? a.slice(a.indexOf('=') + 1) : words[j + 1];
      // an output option is matched on any prefix: a wrong match costs
      // nothing, since it counts only when its value is an ignore file
      if (is(spec.out)) outputs.push(val === undefined ? '' : val);
      if (is(spec.ldir)) dirs.push(val);
      if (is(spec.lsplit)) splits.push({value: val === undefined ? '' : val, next: a.includes('=') ? j + 1 : j + 2});
      // env -S puts the command in its value, and --ignore-signal takes a
      // value in one env and not in another: step over the option alone, so
      // the word after it is still read as a possible command
      if (is(spec.lg)) { guessed = true; j += 1; continue; }
      if (kind === 'unknown') guessed = true;
      j += kind === 'value' ? 2 : 1;
      continue;
    }
    let step = 1;
    for (let p = 1; p < a.length; p++) {
      if (spec.gs && spec.gs.includes(a[p])) {
        guessed = true;
        const attached = a.slice(p + 1);
        splits.push({value: attached || (words[j + 1] || ''), next: attached ? j + 1 : j + 2});
        break;
      }
      if (spec.sv.includes(a[p])) {
        const v = p === a.length - 1 ? words[j + 1] : a.slice(p + 1);
        if (spec.out.has(a[p])) outputs.push(v === undefined ? '' : v);
        if (spec.dir && spec.dir.includes(a[p])) dirs.push(v);
        if (p === a.length - 1) step = 2;
        break;
      }
      if (!spec.sf.includes(a[p])) guessed = true;
    }
    j += step;
  }
  return {j: j + spec.pos, guessed, outputs, dirs, splits};
}

// The same, past "command" and "builtin", which run the command after them,
// and past the wrappers below (sudo, doas, busybox, env, nice, timeout, ...).
function commandIndex(words) {
  return commandScan(words).i;
}

// commandIndex, and whether a wrapper on the way had an option it does not
// know, so that the command found is a guess.
function commandScan(words) {
  let i = nameIndex(words), guessed = false;
  const outputs = [];
  let guard = 0;
  for (; guard < 64 && i < words.length; guard++) {
    const w = baseName(words[i]);
    const start = i;
    if (Object.prototype.hasOwnProperty.call(WRAPPER_SPECS, w) || (i > 0 && words[i - 1] === 'time' && /^-./.test(words[i]))) {
      // "time -p" after the keyword time, which nameIndex has passed
      const at = Object.prototype.hasOwnProperty.call(WRAPPER_SPECS, w) ? i : i - 1;
      const r = wrapperSkip(words, at, WRAPPER_SPECS[baseName(words[at])]);
      if (r.guessed) guessed = true;
      outputs.push(...r.outputs);
      i = r.j;
      // env: after the options, every word the hook skipped before the table
      // ("-" for an empty environment, assignments, and a dash word after
      // them, which one env takes as the start of the command and another
      // skips), so the command found is never earlier than it was
      if (baseName(words[at]) === 'env') {
        while (i < words.length && (/^-/.test(words[i]) || /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i]))) {
          i += /^(?:-u|-C|--unset|--chdir)$/.test(words[i]) ? 2 : 1;
        }
      }
      // exec: every dash word after the options, as before the table (-a
      // takes a value)
      if (baseName(words[at]) === 'exec') {
        while (i < words.length && /^-/.test(words[i])) i += words[i] === '-a' ? 2 : 1;
      }
    } else if (w === 'sudo' || w === 'doas') {
      // the command after the options and assignments; "sudo -e" edits its
      // operands, so it stays the command and is judged as an editor
      const withValue = w === 'sudo' ? SUDO_OPTIONS_WITH_VALUE : DOAS_OPTIONS_WITH_VALUE;
      const letters = w === 'sudo' ? 'ugCDhprtUTRac' : 'aCu';
      let j = i + 1, edits = false;
      while (j < words.length && (/^-/.test(words[j]) || /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[j]))) {
        const a = words[j];
        if (a === '--') { j += 1; break; }
        // -e in a cluster, before any letter that takes the rest as its value
        if (w === 'sudo' && /^-[^-]/.test(a)) {
          for (let p = 1; p < a.length; p++) { if (a[p] === 'e') { edits = true; break; } if (letters.includes(a[p])) break; }
        }
        if (a.startsWith('--')) {
          // an option sudo is not known to have, or --edit: stay at sudo,
          // which is then judged on every word it is given
          const kind = w === 'sudo' ? longOptionKind(a, withValue, SUDO_LONG_FLAGS) : 'unknown';
          if (kind === 'unknown' || (a.length > 3 && '--edit'.startsWith(a))) { edits = true; break; }
          j += kind === 'value' ? 2 : 1;
          continue;
        }
        if (!a.startsWith('-')) { j += 1; continue; }
        let step = 1;
        for (let p = 1; p < a.length; p++) if (letters.includes(a[p])) { if (p === a.length - 1) step = 2; break; }
        j += step;
      }
      if (!edits) i = j;
    }
    if (i === start) break;
  }
  // more wrappers than the hook follows: the command is not known
  if (guard >= 64 && i < words.length) guessed = true;
  return {i: Math.min(i, words.length), guessed, outputs};
}

function isGitCommand(cmd) {
  const i = commandIndex(cmd.words);
  return i < cmd.words.length && SYSTEM_GIT_RE.test(cmd.words[i]);
}

// git commit, tag, notes or merge: what such a command reads is a message.
function isGitMessageCommand(cmd) {
  if (!isGitCommand(cmd)) return false;
  const words = cmd.words;
  let j = commandIndex(words) + 1;
  while (j < words.length && words[j].startsWith('-')) j += GIT_OPTIONS_WITH_VALUE.has(words[j]) ? 2 : 1;
  return j < words.length && GIT_MESSAGE_SUBCOMMANDS.has(words[j]);
}

// Backslash escapes as in $'…', echo -e and printf.
// mode 'ansi' ($'…', a printf format): \nnn is octal, one to three digits.
// mode 'echo' (echo -e, printf %b): \0nnn is, zero to three digits after the 0.
function decodeEscapes(t, mode) {
  const re = mode === 'echo'
    ? /\\(?:x([0-9A-Fa-f]{1,2})|u([0-9A-Fa-f]{1,4})|U([0-9A-Fa-f]{1,8})|0([0-7]{0,3})|c([\s\S])|([\s\S]))/g
    : /\\(?:x([0-9A-Fa-f]{1,2})|u([0-9A-Fa-f]{1,4})|U([0-9A-Fa-f]{1,8})|([0-7]{1,3})|c([\s\S])|([\s\S]))/g;
  return t.replace(re, (m, x, u, U, o, c, ch) => {
    if (x) return String.fromCharCode(parseInt(x, 16));
    if (u || U) { const cp = parseInt(u || U, 16); return cp <= 0x10ffff ? String.fromCodePoint(cp) : ''; }
    if (o !== undefined) return String.fromCharCode(parseInt(o || '0', 8) & 255);
    if (c) return String.fromCharCode(c.charCodeAt(0) & 31);
    const named = { n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', e: '\x1b', E: '\x1b', f: '\f', v: '\v', '\\': '\\', "'": "'", '"': '"', '?': '?' };
    return named[ch] !== undefined ? named[ch] : '\\' + ch;
  });
}

function oddTrailingBackslashes(text) {
  let k = text.length;
  while (k > 0 && text[k - 1] === '\\') k -= 1;
  return (text.length - k) % 2 === 1;
}

function newParse(run) {
  return { run, cmds: [], docs: [], unparsed: [] };
}

// Reads text into P. mode 'list' or 'nested': a command list (nested: one that
// was substituted with backticks). mode 'double': text in which only backslash
// escapes and substitutions are live (heredoc text with an unquoted
// delimiter). Returns the commands of the top level.
function parseInto(s, P, mode) {
  const n = s.length;
  const run = P.run;
  // A pipeline: the commands joined by "|".
  const newPipe = () => ({ cmds: [] });
  const newCmd = (pipe) => ({ words: [], redirs: [], overwrites: [], herestr: [], docs: [], subs: [], loose: [], array: [], split: null, pipe, seq: 0 });
  const noop = () => {};
  let arithWaste = 0;       // characters read by "((" attempts that turned out not to be arithmetic
  let continuations = 0;    // backslash-newline pairs removed so far
  let newlineAt = null;     // where the newlines of s are; built on first use

  // The commands of a $( ) or backtick substitution keep the command they are
  // substituted into, and whether that happens inside double quotes. Outside
  // them the shell splits the output into words.
  const substituted = (cmds, cmd, quoted) => {
    for (const c of cmds) {
      c.host = cmd; c.hostQuoted = quoted; c.sole = cmds.length === 1;
      cmd.subs.push(c);
    }
    if (!quoted) cmd.splits = true;
  };

  const newlinesBetween = (a, b) => {
    if (newlineAt === null) {
      newlineAt = [];
      for (let k = s.indexOf('\n'); k >= 0; k = s.indexOf('\n', k + 1)) newlineAt.push(k);
    }
    const below = (x) => {
      let lo = 0;
      let hi = newlineAt.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (newlineAt[mid] < x) lo = mid + 1; else hi = mid;
      }
      return lo;
    };
    return below(b) - below(a);
  };

  // A substituted text with its own quoting (backticks): parsed on its own, so
  // that an error inside stays inside.
  function nested(text, cmd, quoted) {
    try {
      substituted(parseInto(text, P, 'nested'), cmd, quoted);
    } catch (err) {
      if (err instanceof DeadlineError) throw err;
      P.unparsed.push(text);
      cmd.loose.push(text);   // unreadable, but still this command's: its words may be pathspecs
    }
  }

  // s[i] is the opening backtick. The shell finds the closing one before it
  // looks at anything inside, so quotes and comments inside cannot hide it.
  function backtick(i, cmd, inDouble) {
    let j = i + 1;
    let inner = '';
    for (;;) {
      if (j >= n) throw new ShellSyntaxError('unterminated backtick');
      tick(run);
      const c = s[j];
      if (c === '`') break;
      if (c === '\\' && j + 1 < n) {
        const d = s[j + 1];
        if (d === '`' || d === '\\' || d === '$' || (inDouble && d === '"')) { inner += d; j += 2; continue; }
      }
      inner += c; j += 1;
    }
    nested(inner, cmd, inDouble);
    return j + 1;
  }

  // s[i] is "$" and s[i + 1] is "(". quoted: inside double quotes, or
  // anywhere else the output is not split into words.
  function substitution(i, cmd, quoted) {
    if (s[i + 2] === '(') {
      const e = lexArith(i + 3, cmd);
      if (e >= 0) return e;
    }
    const r = lexList(i + 2, ')');
    substituted(r.cmds, cmd, quoted);
    return r.end;
  }

  // After "((": arithmetic, in which << is a shift and nothing runs except a
  // substitution. Returns the index after "))", or -1 when the text is not
  // arithmetic (then the caller reads it as nested subshells).
  function lexArith(i, cmd) {
    const from = i;
    const continuationsBefore = continuations;
    let depth = 0;
    const notArithmetic = (at) => {
      // Each failed attempt is read again as subshells. A text made of
      // unclosed "((" would cost the square of its length, so past a budget
      // of one more pass over the text it is treated as unreadable.
      arithWaste += at - from;
      if (arithWaste > n + 4096) throw new ShellSyntaxError('too many unclosed ((');
      continuations = continuationsBefore;
      return -1;
    };
    for (;;) {
      if (i >= n) return notArithmetic(n);
      tick(run);
      const c = s[i];
      if (c === '\\') { i += 2; continue; }
      if (c === "'") {
        const e = s.indexOf("'", i + 1);
        if (e < 0) return notArithmetic(n);
        i = e + 1; continue;
      }
      if (c === '"') { i = lexDouble(i + 1, true, cmd, noop); continue; }
      if (c === '$' && s[i + 1] === '(') { i = substitution(i, cmd, true); continue; }
      if (c === '$' && s[i + 1] === '{') { i = lexBrace(i + 2, cmd, false); continue; }
      if (c === '`') { i = backtick(i, cmd, false); continue; }
      if (c === '(') { depth += 1; i += 1; continue; }
      if (c === ')') {
        if (depth > 0) { depth -= 1; i += 1; continue; }
        return s[i + 1] === ')' ? i + 2 : notArithmetic(i);
      }
      i += 1;
    }
  }

  // Inside a parameter expansion, up to the matching "}". Separators inside
  // are not separators.
  function lexBrace(i, cmd, inDouble) {
    for (;;) {
      if (i >= n) throw new ShellSyntaxError('unterminated parameter expansion');
      tick(run);
      const c = s[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '}') return i + 1;
      if (c === "'" && !inDouble) {
        const e = s.indexOf("'", i + 1);
        if (e < 0) throw new ShellSyntaxError('unterminated single quote');
        i = e + 1; continue;
      }
      if (c === '"') { i = lexDouble(i + 1, true, cmd, noop); continue; }
      if (c === '$' && s[i + 1] === '(') { i = substitution(i, cmd, inDouble); continue; }
      if (c === '$' && s[i + 1] === '{') { i = lexBrace(i + 2, cmd, inDouble); continue; }
      if (c === '`') { i = backtick(i, cmd, inDouble); continue; }
      i += 1;
    }
  }

  // Inside double quotes (closing=true) or heredoc text (closing=false): all
  // literal except backslash escapes and substitutions.
  function lexDouble(i, closing, cmd, emit) {
    for (;;) {
      if (i >= n) {
        if (closing) throw new ShellSyntaxError('unterminated double quote');
        return i;
      }
      tick(run);
      const c = s[i];
      if (closing && c === '"') return i + 1;
      if (c === '\\' && i + 1 < n) {
        const d = s[i + 1];
        if (d === '\n') { continuations += 1; i += 2; continue; }
        if (d === '$' || d === '`' || d === '"' || d === '\\') { emit(d); i += 2; continue; }
        emit(c); i += 1; continue;
      }
      if (c === '$' && s[i + 1] === '(') { i = substitution(i, cmd, true); emit('$()'); continue; }
      if (c === '$' && s[i + 1] === '{') {
        const e = lexBrace(i + 2, cmd, true);
        emit(s.slice(i, e)); i = e; continue;
      }
      if (c === '`') { i = backtick(i, cmd, true); emit('$()'); continue; }
      emit(c); i += 1;
    }
  }

  // A command list up to "term": ')' for a substitution, null for the end of
  // the text.
  // arrayHost: the command whose array "name=( … )" this list is; its words
  // are elements, not commands.
  function lexList(i, term, arrayHost) {
    let pipe = newPipe();
    const groups = [];
    let cmd = newCmd(pipe);
    let word = null;
    let target = null;        // 'r': the next word is a redirection target; 'h': a here-string
    let overwrite = false;    // that redirection truncates its target (">", ">|", "&>")
    let splits = false;       // the word holds an expansion outside double quotes
    let depth = 0;
    let joinNext = false;     // a "|" is waiting for its right-hand side
    const mine = [];
    const pending = [];       // heredocs of this list whose text starts at its next newline

    const put = (t) => { word = word === null ? t : word + t; };
    const endWord = () => {
      if (word === null) return;
      if (target === 'r') {
        cmd.redirs.push(word);
        if (overwrite) cmd.overwrites.push(word);
      } else if (target === 'h') {
        cmd.herestr.push(word);
      } else {
        if (splits) (cmd.split || (cmd.split = new Set())).add(cmd.words.length);
        // The ")" of a case pattern would be taken for the end of the substitution.
        if (term === ')' && word === 'case' && cmd.words.every(w => KEYWORD_PREFIXES.has(w))) {
          throw new ShellSyntaxError('case inside a substitution');
        }
        cmd.words.push(word);
      }
      target = null; word = null; splits = false;
    };
    const endCmd = () => {
      endWord(); target = null;
      if (arrayHost) {
        if (cmd.redirs.length || cmd.herestr.length || cmd.docs.length) throw new ShellSyntaxError('a redirection inside an array');
        for (const w of cmd.words) arrayHost.array.push(w);
        for (const sub of cmd.subs) arrayHost.subs.push(sub);
        cmd = newCmd(pipe);
        return;
      }
      if (cmd.words.length || cmd.redirs.length || cmd.herestr.length || cmd.subs.length || cmd.loose.length || cmd.hasDoc) {
        run.seq += 1; cmd.seq = run.seq;
        P.cmds.push(cmd); mine.push(cmd);
        pipe.cmds.push(cmd);
        joinNext = false;
      }
      cmd = newCmd(pipe);
    };
    const nextPipe = () => { pipe = newPipe(); cmd.pipe = pipe; };

    // After "<<": the delimiter. The text follows the next newline.
    const heredocOperator = (at) => {
      let e = at;
      let strip = false;
      if (s[e] === '-') { strip = true; e += 1; }
      while (s[e] === ' ' || s[e] === '\t') e += 1;
      let delim = '';
      let quoted = false;
      let has = false;
      const notLiteral = () => new ShellSyntaxError('heredoc delimiter is not a literal word');
      while (e < n && !/[ \t\n;&|()<>]/.test(s[e])) {
        has = true;
        const d = s[e];
        if (d === "'") {
          const q = s.indexOf("'", e + 1);
          if (q < 0) throw new ShellSyntaxError('unterminated heredoc delimiter');
          delim += s.slice(e + 1, q); quoted = true; e = q + 1; continue;
        }
        if (d === '"') {
          quoted = true; e += 1;
          for (;;) {
            if (e >= n) throw new ShellSyntaxError('unterminated heredoc delimiter');
            const q = s[e];
            if (q === '"') { e += 1; break; }
            // a substitution inside the delimiter: where the word ends is then
            // not something to guess at
            if (q === '$' || q === '`') throw notLiteral();
            if (q === '\\' && e + 1 < n && (s[e + 1] === '"' || s[e + 1] === '\\' || s[e + 1] === '$' || s[e + 1] === '`')) {
              delim += s[e + 1]; e += 2; continue;
            }
            delim += q; e += 1;
          }
          continue;
        }
        if (d === '\\' && e + 1 < n) { delim += s[e + 1]; quoted = true; e += 2; continue; }
        if (d === '$' || d === '`') throw notLiteral();
        delim += d; e += 1;
      }
      if (delim.includes('\n')) throw new ShellSyntaxError('heredoc delimiter spans lines');
      if (has) { cmd.hasDoc = true; pending.push({ delim, strip, quoted, cmd, from: e, continuations }); }
      return e;
    };

    // The heredoc text is everything up to a line that is exactly the
    // delimiter. That line is a security boundary: what follows runs.
    const readHeredocs = (at) => {
      let p = at;
      for (const h of pending.splice(0)) {
        // The text starts at the first line break after the operator. A line
        // break before that which is not a line continuation sits inside a
        // quote or a substitution; where the text starts is then not guessed.
        if (newlinesBetween(h.from, at - 1) !== continuations - h.continuations) {
          throw new ShellSyntaxError('heredoc text does not start on the next line');
        }
        let body = '';
        let closed = false;
        while (p < n) {
          tick(run);
          const lineStart = p;
          let line = '';        // with the leading tabs removed that <<- removes
          let whole = '';       // as written
          let physical = 0;
          for (;;) {
            let e = s.indexOf('\n', p);
            const last = e < 0;
            if (last) e = n;
            const raw = s.slice(p, e);
            const part = h.strip && physical === 0 ? raw.replace(/^\t+/, '') : raw;
            physical += 1;
            p = last ? n : e + 1;
            // unquoted delimiter: backslash-newline joins the next line on
            if (!h.quoted && !last && oddTrailingBackslashes(raw)) {
              line += part.slice(0, -1); whole += raw.slice(0, -1); continue;
            }
            line += part; whole += raw; break;
          }
          if (line === h.delim || whole === h.delim) { closed = true; break; }
          if (term === ')' && line.startsWith(h.delim) && line.indexOf(')', h.delim.length) >= 0) {
            // Inside $( ), bash ends the text at a line that starts with the
            // delimiter and has ")" after it. "EOF)" is read that way; any
            // other such line differs between versions and is not guessed.
            if (physical !== 1 || !/^[ \t]*\)/.test(line.slice(h.delim.length))) {
              throw new ShellSyntaxError('a heredoc line starts with its delimiter and closes a substitution');
            }
            p = lineStart + (whole.length - line.length) + h.delim.length;
            closed = true; break;
          }
          body += line + '\n';
        }
        const doc = { text: body, quoted: h.quoted, closed, cmd: h.cmd };
        h.cmd.docs.push(doc);
        P.docs.push(doc);
      }
      return p;
    };

    for (;;) {
      if (i >= n) {
        if (term) throw new ShellSyntaxError('unterminated command substitution');
        break;
      }
      tick(run);
      const c = s[i];
      if (c === '\\') {
        if (i + 1 >= n) { i += 1; continue; }
        if (s[i + 1] === '\n') { continuations += 1; i += 2; continue; }   // line continuation
        put(s[i + 1]); i += 2; continue;
      }
      if (c === "'") {
        const e = s.indexOf("'", i + 1);
        if (e < 0) throw new ShellSyntaxError('unterminated single quote');
        put(s.slice(i + 1, e)); i = e + 1; continue;
      }
      if (c === '"') { put(''); i = lexDouble(i + 1, true, cmd, put); continue; }
      if (c === '$') {
        const d = s[i + 1];
        if (d === '(') { i = substitution(i, cmd, false); put('$()'); splits = true; continue; }
        if (d === '{') {
          const e = lexBrace(i + 2, cmd, false);
          put(s.slice(i, e)); i = e; splits = true; continue;
        }
        if (d === '"') { i += 1; continue; }                      // $"…" is "…"
        if (d === '[') throw new ShellSyntaxError('old-style arithmetic $[ ]');
        if (d === "'") {                                          // $'…' with backslash escapes
          let e = i + 2;
          let raw = '';
          for (;;) {
            if (e >= n) throw new ShellSyntaxError('unterminated ANSI-C quote');
            if (s[e] === '\\' && e + 1 < n) { raw += s[e] + s[e + 1]; e += 2; continue; }
            if (s[e] === "'") break;
            raw += s[e]; e += 1;
          }
          put(decodeEscapes(raw)); i = e + 1; continue;
        }
        if (/[A-Za-z_@*#?$!0-9-]/.test(d || '')) { splits = true; put('$'); i += 1; continue; }
      }
      if (c === '`') { i = backtick(i, cmd, false); put('$()'); splits = true; continue; }
      if (c === '(') {
        if (word !== null && target === null && ASSIGNMENT_RE.test(word) && word.endsWith('=')) {
          // "a=( … )": an array; its elements are words, not a command
          const r = lexList(i + 1, ')', cmd);
          put('()'); i = r.end; continue;
        }
        if (word !== null && /[@?!+*]$/.test(word)) {
          // "@(src)/../.env": an extended glob. With extglob off bash reads
          // "!(…)" as a subshell, so the text is followed as commands as well.
          const r = lexList(i + 1, ')');
          put(s.slice(i, r.end)); i = r.end; continue;
        }
        if (arrayHost) throw new ShellSyntaxError('a parenthesis inside an array');
        if (s[i + 1] === '(' && word === null && cmd.words.every(w => ARITHMETIC_MAY_FOLLOW.has(w))) {
          const e = lexArith(i + 2, cmd);                         // (( arithmetic ))
          if (e >= 0) { put('(())'); i = e; continue; }
        }
        endCmd();
        groups.push(pipe);
        pipe = newPipe(); cmd.pipe = pipe;
        if (term === ')') depth += 1;
        i += 1; continue;
      }
      if (c === ')') {
        if (term === ')') {
          if (depth === 0) {
            if (pending.length) {
              // "$(cat <<EOF)" with the text on the lines below: bash takes it
              // from the next line of the enclosing text, whatever that line
              // is part of. Not followed: the rest is read conservatively.
              endCmd();
              throw new ShellSyntaxError('heredoc text begins after its substitution has closed');
            }
            i += 1; break;
          }
          depth -= 1;
        }
        endCmd();
        pipe = groups.length ? groups.pop() : newPipe(); cmd.pipe = pipe;
        i += 1; continue;
      }
      if (arrayHost && (c === ';' || c === '|' || c === '&')) throw new ShellSyntaxError('a separator inside an array');
      if (c === ';') { endCmd(); nextPipe(); i += 1; continue; }
      if (c === '|') {
        endCmd();
        if (s[i + 1] === '|') { nextPipe(); i += 2; continue; }   // ||
        joinNext = true;                                          // | and |& : the pipeline goes on
        i += s[i + 1] === '&' ? 2 : 1; continue;
      }
      if (c === '&') {
        if (s[i + 1] === '>') {                                   // &> and &>>
          endWord(); target = 'r'; overwrite = s[i + 2] !== '>';
          i += s[i + 2] === '>' ? 3 : 2; continue;
        }
        endCmd(); nextPipe();
        i += s[i + 1] === '&' ? 2 : 1; continue;
      }
      if (c === '\n') {
        endCmd();
        if (!joinNext) nextPipe();
        i += 1;
        if (pending.length) i = readHeredocs(i);
        continue;
      }
      if (c === ' ' || c === '\t') { endWord(); i += 1; continue; }
      if (c === '#' && word === null) {                           // comment to the end of the line
        const e = s.indexOf('\n', i);
        i = e < 0 ? n : e;
        continue;
      }
      if (c === '<' || c === '>') {
        if (s[i + 1] === '(') {                                   // process substitution: its commands
          const r = lexList(i + 2, ')');                          // belong to this command
          for (const x of r.cmds) cmd.subs.push(x);
          put(c + '()'); i = r.end; continue;
        }
        if (arrayHost) throw new ShellSyntaxError('a redirection inside an array');
        if (word !== null && target === null && /^[0-9]+$/.test(word)) word = null;   // a descriptor number
        else endWord();
        if (c === '<' && s[i + 1] === '<' && s[i + 2] === '<') { target = 'h'; i += 3; continue; }
        if (c === '<' && s[i + 1] === '<') { i = heredocOperator(i + 2); continue; }
        i += 1;                                                   // < <> <& > >> >& >|
        overwrite = c === '>' && s[i] !== '>';
        if (s[i] === '&' || s[i] === '>' || s[i] === '|') i += 1;
        target = 'r'; continue;
      }
      put(c); i += 1;
    }

    endCmd();
    return { end: i, cmds: mine };
  }

  if (mode === 'double') {
    const holder = newCmd(newPipe());
    lexDouble(0, false, holder, noop);
    return holder.subs;
  }
  return lexList(0, null).cmds;
}

// ─── Judgement ───────────────────────────────────────────────────────────────

// context.cwd: the directory the command starts in (from the hook input).
function evaluateGitCommand(command, context) {
  const run = {
    command,
    cwd: (context && context.cwd) || process.cwd(),
    deadline: Date.now() + DEADLINE_MS,
    ticks: 0,
    seq: 0,
    seen: new Set(),
    top: null,
    parses: [],
  };
  let precise;
  try {
    precise = scanScript(command, 0, run) || { block: false };
    if (precise.block || isVouched(run.top, run)) return precise;
  } catch (err) {
    if (err instanceof DeadlineError) {
      if (namesGit(command)) {
        return { block: true, matchedPath: '(not judged within ' + DEADLINE_MS + ' ms; the line names git)' };
      }
      return { block: false };
    }
    // A defect in the parser must not refuse every Bash call: fall back.
    const hit = conservativeScan(command, 'internal: ' + (err && err.message ? err.message : String(err)));
    if (hit) return hit;
    precise = { block: false };
  }
  // The floor: on a line this judge cannot vouch for, what the previous
  // matcher refused stays refused.
  const before = previousDecision(command);
  return before.block ? { block: true, matchedPath: before.matchedPath, floor: true } : precise;
}

function scanText(text, mode, depth, run, lenient) {
  const key = (lenient ? 'L' : 'S') + mode + text;
  if (run.seen.has(key)) return null;
  run.seen.add(key);
  if (depth > MAX_DEPTH) return tooDeep(text);
  const P = newParse(run);
  if (!run.top) run.top = P;
  let failed = null;
  try {
    parseInto(text, P, mode);
  } catch (err) {
    if (err instanceof DeadlineError) throw err;
    if (!(err instanceof ShellSyntaxError) && !(err instanceof RangeError)) throw err;
    failed = err.message || String(err);
  }
  P.failed = failed;
  run.parses.push(P);
  // On a syntax error the shell has already run the lines before it.
  const hit = judgeParse(P, depth, run);
  if (hit) return hit;
  // Text that is not plainly handed to a shell (prose written to a file, say)
  // is judged on what parsed; the rest of it is not read as commands.
  return failed && !lenient ? conservativeScan(text, failed) : null;
}

const scanScript = (text, depth, run) => scanText(text, 'list', depth, run);
const scanExpansions = (text, depth, run) => scanText(text, 'double', depth, run);

function scanScripts(texts, depth, run, lenient) {
  for (const text of texts) {
    tick(run);
    const hit = scanText(text, 'list', depth + 1, run, lenient);
    if (hit) return hit;
  }
  return null;
}

// The text names git, however it is quoted ("g\"i\"t", $'\x67it').
function namesGit(text) {
  return /git/.test(text.replace(/["'\\]/g, '')) || /\$'/.test(text);
}

function tooDeep(text) {
  if (!namesGit(text)) return null;
  return { block: true, matchedPath: '(nested more than ' + MAX_DEPTH + ' levels deep; not judged, and it names git)' };
}

function judgeParse(P, depth, run) {
  const facts = lineFacts(P);
  for (const cmd of P.cmds) {
    tick(run);
    const hit = judgeCommand(cmd, P, facts, depth, run) || evaluatedLater(cmd, depth, run);
    if (hit) return hit;
  }
  const fed = scriptsFedFromData(P, depth, run);
  if (fed) return fed;
  // an interpreter runs a file the line writes: what the line prints is code
  if (lineIndex(run).code) {
    for (const c of P.cmds) {
      for (const text of printedBy(c)) {
        const hit = scanCode(text, depth, run);
        if (hit) return hit;
      }
    }
  }
  for (const doc of P.docs) {
    tick(run);
    if (!isData(doc, P, run)) {
      if (feedsAnInterpreter(doc) || lineIndex(run).code) {
        const hit = scanCode(doc.text, depth, run);
        if (hit) return hit;
      }
      const hit = scanScripts(scriptsIn(doc), depth, run, !handedToShell(doc, P, run));
      if (hit) return hit;
    }
    if (!doc.quoted) {
      const hit = scanExpansions(doc.text, depth + 1, run);
      if (hit) return hit;
    }
  }
  for (const text of P.unparsed) {
    const hit = conservativeScan(text, 'a substitution that could not be parsed');
    if (hit) return hit;
  }
  return null;
}

// Text that bash runs or expands later than the word it is in: a subscript
// read as a number ('a[$(…)]' through $((x)), declare -i or -n, [[ -v ]],
// printf -v), a prompt string (PS4 with set -x, ${x@P}), PROMPT_COMMAND, a
// function exported through the environment (BASH_FUNC_x%%=() { …; }).
function evaluatedLater(cmd, depth, run) {
  if (run.prompts === undefined) run.prompts = /@P\}/.test(run.command);
  const prompts = run.prompts;
  for (const w of cmd.words.concat(cmd.array, cmd.herestr)) {
    tick(run);
    if (w.length > 100000) continue;
    const eq = w.indexOf('=');
    const value = eq > 0 ? w.slice(eq + 1) : w;
    let hit = null;
    if (subscriptRunsCode(w)) hit = scanExpansions(w, depth + 1, run);
    else if (/^PS[0-4]=/.test(w) || (prompts && eq > 0)) hit = scanExpansions(value, depth + 1, run);
    else if (/^PROMPT_COMMAND=/.test(w)) hit = scanScript(value, depth + 1, run);
    else if (/^BASH_FUNC_[^=]*=/.test(w)) hit = scanScript(value.replace(/^\s*\(\s*\)\s*/, ''), depth + 1, run);
    if (hit) return hit;
  }
  return null;
}

// "[" … "$(" or a backtick before the "]" that closes it (linear time).
function subscriptRunsCode(w) {
  let open = false;
  for (let k = 0; k < w.length; k++) {
    const ch = w[k];
    if (ch === '[') open = true;
    else if (ch === ']') open = false;
    else if (open && (ch === '`' || (ch === '$' && w[k + 1] === '('))) return true;
  }
  return false;
}

// The heredoc reaches an interpreter, as its code.
function feedsAnInterpreter(doc) {
  for (let c = doc.cmd; c; c = c.host) {
    if (pipeSuffix(c, 'interp', 0, x => x.words.some(w => INTERPRETERS.test(baseName(w))))) return true;
  }
  return false;
}

// Whether a command, or one after it in its pipeline, passes the test.
// Computed once per pipeline (and key), not once per heredoc: a pipeline of
// 5,000 "cat <<E |" would otherwise be walked 5,000 times.
function pipeSuffix(c, name, key, test) {
  const p = c.pipe;
  if (!p || !p.cmds.length) return test(c);
  const memo = p.memo || (p.memo = {});
  let m = memo[name];
  if (!m || m.key !== key) {
    const suf = new Array(p.cmds.length);
    let acc = false;
    for (let i = p.cmds.length - 1; i >= 0; i--) { acc = acc || test(p.cmds[i]); suf[i] = acc; }
    m = memo[name] = { key, suf, at: new Map(p.cmds.map((x, i) => [x, i])) };
  }
  const i = m.at.get(c);
  return m.suf[i === undefined ? 0 : i];
}

// Aliases the text defines, and a protected directory it changes into.
function lineFacts(P) {
  const facts = { aliases: new Map(), cdTarget: null, gitAliases: new Map() };
  for (const c of P.cmds) {
    const w = c.words;
    const ni = commandIndex(w);
    if (!isGitWord(w[ni] || '')) continue;
    let k = ni + 1;
    while (k < w.length && w[k].startsWith('-')) k += GIT_OPTIONS_WITH_VALUE.has(w[k]) ? 2 : 1;
    if (w[k] !== 'config') continue;
    for (let m = k + 1; m < w.length; m++) {
      const a = /^alias\.([^=\s]+)$/i.exec(w[m]);
      if (a && m + 1 < w.length) facts.gitAliases.set(a[1], w[m + 1]);
      const b = /^alias\.([^=\s]+)=([\s\S]*)$/i.exec(w[m]);
      if (b) facts.gitAliases.set(b[1], b[2]);
    }
  }
  for (const c of P.cmds) {
    const ni = commandIndex(c.words);
    const name = c.words[ni];
    if (name === 'alias') {
      for (const w of c.words.slice(ni + 1)) {
        const m = /^([^=\s]+)=([\s\S]*)$/.exec(w);
        if (m) facts.aliases.set(m[1], m[2]);
      }
    } else if ((name === 'cd' || name === 'pushd') && !facts.cdTarget) {
      const to = c.words.slice(ni + 1).find(w => !w.startsWith('-'));
      if (to && isProtectedPath(to)) facts.cdTarget = to;
    }
    // "env -C dir cmd" runs cmd in dir
    for (let k = 0; k < ni && !facts.cdTarget; k++) {
      if (baseName(c.words[k]) !== 'env') continue;
      for (let j = k + 1; j < ni && c.words[j].startsWith('-'); j++) {
        const x = c.words[j];
        const to = x === '-C' || x === '--chdir' ? c.words[j + 1]
          : x.startsWith('--chdir=') ? x.slice(8) : /^-[^-]*C./.test(x) ? x.slice(x.indexOf('C') + 1) : null;
        if (to && isProtectedPath(to)) facts.cdTarget = to;
      }
      // the same options as the wrapper table reads them (clusters, values
      // after other options, abbreviations)
      for (const to of wrapperSkip(c.words, k, WRAPPER_SPECS.env).dirs) {
        if (!facts.cdTarget && to && isProtectedPath(to)) facts.cdTarget = to;
      }
    }
  }
  return facts;
}

// ─── Heredoc text as data ────────────────────────────────────────────────────

function isData(doc, P, run) {
  if (isMessageText(doc)) return true;
  return doc.closed && isVouched(P, run) && isVouched(run.top, run);
}

// A commit message, or one quoted argument (see "Canonical form").
function isMessageText(doc) {
  if (!doc.closed) return false;          // ran to the end of the text: its end was not found
  const c = doc.cmd;
  const loneCat = c.words.length === 1 && c.words[0] === 'cat'
    && c.redirs.length === 0 && c.herestr.length === 0 && c.docs.length === 1
    && c.subs.length === 0 && c.loose.length === 0;
  if (!c.host) {
    if (isGitMessageCommand(c) || isGhBodyFromInput(c)) return true;
    // "cat <<EOF | git commit -F -": cat hands the text to the message only
    const p = c.pipe.cmds;
    return loneCat && p.length === 2 && p[0] === c && (isGitMessageCommand(p[1]) || isGhBodyFromInput(p[1]))
      && p[1].redirs.every(r => /^[0-9]*-?$/.test(r) || r === '/dev/null');
  }
  // one quoted argument of a command that runs nothing it is given
  return loneCat && c.sole && isInertCommand(c.host) && (c.hostQuoted || isGitMessageCommand(c.host));
}

// gh pr, issue or release reading its body from standard input.
function isGhBodyFromInput(c) {
  const w = c.words;
  const ni = commandIndex(w);
  if (w[ni] !== 'gh' || !['pr', 'issue', 'release'].includes(w[ni + 1])) return false;
  for (let k = ni + 2; k < w.length; k++) {
    if (/^--(?:body|notes)-file=-$/.test(w[k])) return true;
    if (/^(?:--body-file|--notes-file|-F)$/.test(w[k]) && w[k + 1] === '-') return true;
  }
  return false;
}

// A command that runs nothing it is given: no text, no file, no argument.
function isInertCommand(cmd) {
  const words = cmd.words;
  const ni = commandIndex(words);
  for (let k = 0; k < Math.min(ni, words.length); k++) {
    if (DANGEROUS_ASSIGNMENT_RE.test(words[k])) return false;
  }
  if (ni >= words.length) return true;          // assignments only
  const name = words[ni];
  if (hasExpansion(name) || name.includes('/')) return false;
  if (name === 'git') {
    // git runs configured programs (aliases, pagers, editors, rebase -x,
    // bisect run); only these subcommands, with no option that sets config,
    // are taken to run nothing they are given.
    let j = ni + 1;
    while (j < words.length && words[j].startsWith('-')) {
      const w = words[j];
      if (w === '-c' || w === '--config-env' || w.startsWith('--config-env=') || w === '--exec-path' || w.startsWith('--exec-path=')
        || w === '-p' || w === '--paginate') return false;
      j += GIT_OPTIONS_WITH_VALUE.has(w) ? 2 : 1;
    }
    return j >= words.length || GIT_INERT_SUBCOMMANDS.has(words[j]);
  }
  if (name === 'gh') return GH_INERT_SUBCOMMANDS.has(words[ni + 1]);
  if (name === 'rg') return !words.some(w => /^--pre(?:-glob)?(?:=|$)/.test(w));
  return INERT_COMMANDS.has(name);
}

// Every command of the text is inert, and nothing is written where git or
// the shell would run it: a git hook, anything under .git/, a device, or a file
// named like a command of the line (it could stand in front of it in PATH).
function isInertParse(P) {
  if (!P) return false;
  if (P.inert !== undefined) return P.inert;
  P.inert = false;
  if (P.failed) return false;
  const names = new Set(['git', 'gh', ...INERT_COMMANDS]);
  for (const c of P.cmds) {
    if (!isInertCommand(c)) return false;
    const ni = commandIndex(c.words);
    if (ni < c.words.length) names.add(c.words[ni]);
  }
  for (const c of P.cmds) {
    for (const f of filesWrittenBy(c)) {
      if (hasExpansion(f) || /(?:^|\/)(?:\.git|\.husky)(?:\/|$)/.test(f) || GIT_HOOK_NAMES.has(baseName(f))) return false;
      if (/^\/(?:dev|proc)\//.test(f) && !/^\/dev\/(?:null|stdout|stderr|tty)$/.test(f)) return false;
      if (names.has(baseName(f))) return false;
    }
  }
  P.inert = true;
  return true;
}

function filesWrittenBy(cmd) {
  const files = cmd.redirs.filter(f => !/^[0-9]*-?$/.test(f));   // not "2>&1"
  const ni = commandIndex(cmd.words);
  const name = cmd.words[ni];
  const operands = cmd.words.slice(ni + 1).filter(w => !w.startsWith('-'));
  if (name === 'tee') files.push(...operands);
  if ((name === 'cp' || name === 'mv' || name === 'ln') && operands.length) files.push(operands[operands.length - 1]);
  return files;
}

// The text comes out of a $( ) or backtick substitution that is not inside
// double quotes: the shell splits it into words.
function isWordSplit(doc) {
  for (let c = doc.cmd; c && c.host; c = c.host) {
    if (!c.hostQuoted) return true;
  }
  return false;
}

// Heredoc text as the command lines it can be. To a shell its lines are
// commands; split into words, its line breaks are spaces.
function scriptsIn(doc) {
  return isWordSplit(doc) ? [doc.text, doc.text.replace(/\n+/g, ' ')] : [doc.text];
}

// The heredoc texts of every command substituted into cmd, at any depth.
function substitutedDocs(cmd) {
  const out = [];
  const stack = cmd.subs.slice();
  while (stack.length) {
    const c = stack.pop();
    for (const doc of c.docs) out.push(doc);
    for (const sub of c.subs) stack.push(sub);
  }
  return out;
}

// ─── What this judge vouches for ─────────────────────────────────────────────
//
// The judge is exact on a line it read whole and plainly. Anywhere else the
// previous matcher is kept as a floor (see evaluateGitCommand). A parse is
// vouched for when all of these hold:
//   - it parsed to the end, and every heredoc in it was closed;
//   - every command name is a literal word (no expansion, glob or brace list)
//     that names no function or alias the line defines;
//   - each command is inert (see isInertCommand: git and gh with listed
//     subcommands count), or is a program that is handed nothing from the
//     line: no pipe or heredoc into it, every argument literal and free of
//     white space, and no runner of other commands (a shell, eval, xargs…);
//   - every word of every staging command (git add, stage, commit) is literal;
//   - nothing is assigned that changes how commands run (PATH, IFS, GIT_*…);
//   - files are written only where nothing on the line then runs them: no
//     program other than an inert one runs on a line that writes a file.
const RUNNER_NAMES = new Set([
  'eval', 'source', '.', 'exec', 'xargs', 'trap', 'mapfile', 'readarray', 'make', 'env', 'nohup',
  'timeout', 'nice', 'stdbuf', 'setsid', 'ionice', 'command', 'builtin', 'alias', 'unalias', 'function',
  'declare', 'typeset', 'local', 'export', 'readonly', 'let', 'enable', 'hash', 'bind', 'complete', 'fc',
  'history', 'coproc', 'busybox', 'chroot', 'nsenter', 'unshare', 'doas', 'pkexec', 'strace', 'ltrace',
  'gdb', 'valgrind', 'time', 'caller', 'exit', 'return', 'shift', 'unset', 'ulimit', 'umask', 'printenv',
]);

function isVouched(P, run) {
  if (!P || P.failed || P.unparsed.length) return false;
  if (P.vouched !== undefined) return P.vouched;
  P.vouched = false;
  if (P.docs.some(d => !d.closed)) return false;
  if (!isInertParse(P) && writesAFile(P)) return false;
  const defined = definedNames(run);
  for (const c of P.cmds) {
    tick(run);
    const w = c.words;
    const ni = commandIndex(w);
    for (let k = 0; k < Math.min(ni, w.length); k++) {
      if (DANGEROUS_ASSIGNMENT_RE.test(w[k]) || /^PS[0-4]=/.test(w[k])) return false;
    }
    if (ni >= w.length) continue;                    // assignments only
    const name = w[ni];
    if (hasExpansion(name) || /[*?[\]{}~]/.test(name) || defined.has(name) || defined.has(baseName(name))) return false;
    if (isInertCommand(c)) {
      if (isGitCommand(c) && stagesWithExpansion(c)) return false;
      continue;
    }
    const base = baseName(name);
    if (RUNNER_NAMES.has(base) || SHELL_NAMES.has(base) || STRING_RUNNERS.has(base) || base === 'git' || base === 'gh') return false;
    if (INTERPRETERS.test(base) && interpreterCode(c).length) return false;
    if (c.docs.length || c.herestr.length || c.array.length) return false;
    if (c.pipe && c.pipe.cmds.indexOf(c) > 0) return false;
    for (const a of w.slice(ni + 1)) {
      if (hasExpansion(a) || /\s/.test(a)) return false;
    }
  }
  P.vouched = true;
  return true;
}

// git add, stage or commit, with a word that is filled in at run time.
function stagesWithExpansion(c) {
  const w = c.words;
  const ni = commandIndex(w);
  let j = ni + 1;
  while (j < w.length && w[j].startsWith('-')) j += GIT_OPTIONS_WITH_VALUE.has(w[j]) ? 2 : 1;
  const sub = w[j];
  if (sub !== 'add' && sub !== 'stage' && sub !== 'commit') return false;
  for (let k = ni; k < w.length; k++) {
    // the message, its file, the author: values that stage nothing
    if (sub === 'commit' && COMMIT_VALUE_OPTIONS.has(w[k])) { k += 1; continue; }
    if (sub === 'commit' && /^--(?:message|file|template|author|date|reuse-message|reedit-message|trailer|cleanup)=/.test(w[k])) continue;
    if (hasExpansion(w[k]) || w[k].includes('{}')) return true;
  }
  return false;
}

const COMMIT_VALUE_OPTIONS = new Set(['-m', '-F', '-t', '-C', '-c', '--message', '--file', '--template', '--author', '--date', '--reuse-message', '--reedit-message', '--trailer', '--cleanup']);

function writesAFile(P) {
  for (const c of P.cmds) {
    for (const f of filesWrittenBy(c)) {
      if (!/^\/dev\/(?:null|stdout|stderr|tty)$/.test(f)) return true;
    }
  }
  return false;
}

// What the line writes and what it runs, over every parse read so far, kept
// up to date as parses are added (linear in the size of the line):
//   written  the files written, as written and without a leading "./";
//   shell    a shell, source, make, exec, xargs, or a command named by the
//            file itself is given a file the line writes;
//   code     an interpreter is given one.
const MAKEFILES = new Set(['Makefile', 'makefile', 'GNUmakefile']);
const CODE_RUNNERS = new Set(['tsx', 'ts-node', 'npx', 'bunx', 'vite-node', 'jiti']);
const plainPath = (x) => String(x).replace(/^(?:\.\/)+/, '');

function lineIndex(run) {
  const ix = run.ix || (run.ix = { done: 0, written: new Set(), cands: new Set(), shell: false, code: false, make: false });
  const cand = (kind, x) => {
    const n = plainPath(x);
    ix.cands.add(kind + n);
    if (ix.written.has(n)) ix[kind === 'S' ? 'shell' : 'code'] = true;
  };
  while (ix.done < run.parses.length) {
    const P = run.parses[ix.done++];
    for (const c of P.cmds) {
      tick(run);
      for (const f of filesWrittenBy(c)) {
        const n = plainPath(f);
        ix.written.add(n);
        if (ix.cands.has('S' + n) || (ix.make && MAKEFILES.has(n))) ix.shell = true;
        if (ix.cands.has('C' + n)) ix.code = true;
      }
      const w = c.words;
      const ni = commandIndex(w);
      if (ni >= w.length) continue;
      const base = baseName(w[ni]);
      cand('S', w[ni]);                                  // the file itself run as a command
      const shellRunner = SHELL_NAMES.has(base) || base === 'source' || base === '.' || base === 'make' || base === 'exec'
        || base === 'env' || base === 'xargs' || STRING_RUNNERS.has(base);
      const codeRunner = INTERPRETERS.test(base) || CODE_RUNNERS.has(base);
      if (shellRunner || codeRunner) {
        for (const x of w.slice(ni + 1, ni + 64)) {
          cand(shellRunner ? 'S' : 'C', x);
          if (/^-f./.test(x)) cand('S', x.slice(2));
        }
      }
      if (base === 'make') {
        ix.make = true;
        for (const f of MAKEFILES) if (ix.written.has(f)) ix.shell = true;
      }
    }
  }
  return ix;
}

function writtenOnLine(run) {
  return lineIndex(run).written;
}

function isWrittenOnLine(word, run) {
  return lineIndex(run).written.has(plainPath(word));
}

// ─── The previous matcher (the floor) ────────────────────────────────────────
//
// Kept as it was (gsd-hook-version 1.49.653): the first word "git" on the
// line, and every later word as its argument.
function previousDecision(command) {
  let inspected = command;
  inspected = inspected.replace(/^\s*cd\s+\S+\s*&&\s*/, '');
  const tokens = inspected.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
  let i = 0;
  while (i < tokens.length && tokens[i] !== 'git') i++;
  if (i >= tokens.length) return { block: false };
  let j = i + 1;
  while (j < tokens.length && tokens[j].startsWith('-')) {
    if (tokens[j] === '-C' && tokens[j + 1]) {
      j += 2;
      continue;
    }
    j++;
  }
  if (j >= tokens.length) return { block: false };
  const subcommand = tokens[j];
  const subargs = tokens.slice(j + 1);
  if (subcommand === 'add' || subcommand === 'stage') {
    for (const arg of subargs) {
      const cleanArg = arg.replace(/^["']|["']$/g, '');
      if (cleanArg.startsWith('-')) continue;
      if (PROTECTED_PATH_RE.test(cleanArg)) {
        return { block: true, matchedPath: cleanArg };
      }
    }
    return { block: false };
  }
  if (subcommand === 'commit') {
    if (subargs.some(a => a === '-a' || a === '--all' || a === '-am')) {
      return { block: true, matchedPath: '(git commit -a — would stage all modifications)' };
    }
    return { block: false };
  }
  return { block: false };
}

// ─── Text handed to a shell, or to an interpreter ────────────────────────────

// The heredoc reaches something that runs text: a shell, eval, xargs, an
// interpreter, a command the line defines or names by an expansion, git with
// a subcommand that runs programs; or the line runs a file it writes.
function handedToShell(doc, P, run) {
  if (linesRunAWrittenFile(run)) return true;
  const defined = definedNames(run);
  const key = defined.size + ':' + lineIndex(run).written.size;
  const hands = (x) => {
    if (isInertCommand(x)) return false;
    const ni = commandIndex(x.words);
    if (ni >= x.words.length) return false;
    const name = x.words[ni];
    const base = baseName(name);
    if (hasExpansion(name) || /[*?[\]{}~]/.test(name) || defined.has(name) || defined.has(base)) return true;
    if (RUNNER_NAMES.has(base) || SHELL_NAMES.has(base) || STRING_RUNNERS.has(base) || base === 'git' || base === 'gh') return true;
    if (x.words.some(word => SHELL_NAMES.has(baseName(word)) || word === 'eval' || word === 'xargs')) return true;
    if (name.includes('/') && isWrittenOnLine(name, run)) return true;
    return false;
  };
  for (let c = doc.cmd; c; c = c.host) {
    if (pipeSuffix(c, 'shell', key, hands)) return true;
  }
  return false;
}

// A shell (or source, make, exec…) on the line is given a file the line writes.
function linesRunAWrittenFile(run) {
  return lineIndex(run).shell;
}

// Code for an interpreter: each string literal as a command line, and each
// run of adjacent literals (an argument list: ["git", "add", "-f", ".env"],
// system("git", "add", …)) joined by spaces. An interpolation or a value
// joined on with "+" is a word filled in at run time.
function codeStrings(code) {
  const lits = [];
  const re = /"((?:[^"\\\n]|\\[\s\S])*)"|'((?:[^'\\\n]|\\[\s\S])*)'|`((?:[^`\\]|\\[\s\S])*)`/g;
  let m;
  let count = 0;
  while ((m = re.exec(code)) && count < 5000) {
    count += 1;
    let s = m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3];
    s = s.replace(/\\(["'\\`])/g, '$1').replace(/\\n/g, '\n').replace(/\\t/g, '\t');
    s = s.replace(/\$\{[^}]*\}|#\{[^}]*\}|\{[A-Za-z_][^{}]*\}|%[sdr]/g, '"$x"');
    const after = code.slice(m.index + m[0].length, m.index + m[0].length + 8);
    const before = code.slice(Math.max(0, m.index - 8), m.index);
    if (/^\s*\+/.test(after) || /^\s*\.\s*\$/.test(after)) s += ' "$x"';
    if (/\+\s*$/.test(before)) s = '"$x"' + s;
    lits.push({ s, start: m.index, end: m.index + m[0].length });
  }
  const out = [];
  let group = [];
  const flush = () => { if (group.length > 1) out.push(group.join(' ')); group = []; };
  for (let k = 0; k < lits.length; k++) {
    out.push(lits[k].s);
    if (k > 0 && /^[\s,[\]()]*$/.test(code.slice(lits[k - 1].end, lits[k].start))) group.push(lits[k].s);
    else { flush(); group = [lits[k].s]; }
  }
  flush();
  return out.filter(t => namesGit(t) || /^\s*"\$x"/.test(t));
}

function scanCode(code, depth, run) {
  return scanScripts(codeStrings(code), depth, run);
}

// ─── One command ─────────────────────────────────────────────────────────────

function judgeCommand(cmd, P, facts, depth, run) {
  const words = cmd.words;
  const ni = commandIndex(words);

  // Brace expansion makes words of one word: "{git,add,-f,.env}",
  // "git ad{d,} -f .env". The command is judged again as expanded.
  const braced = (w) => w !== undefined && w.length < 4096 && /\{[^{}]*,[^{}]*\}/.test(w);
  const commandBraced = ni < words.length && (braced(words[ni]) || (mayBeGit(words[ni]) && braced(words[ni + 1])));
  if (commandBraced && (run.braceRenders = (run.braceRenders || 0) + 1) <= 32) {
    const sq = (x) => "'" + x.replace(/'/g, "'\\''") + "'";
    const forms = words.map(w => (w.length < 4096 ? braceForms(w, 16) : [w]));
    if (forms.some((f, k) => f.length > 1 || f[0] !== words[k])) {
      const text = forms.map(f => f.map(sq).join(' ')).join(' ');
      if (namesGit(text)) {
        const hit = scanScript(text, depth + 1, run);
        if (hit) return hit;
      }
    }
  }

  // Where staging starts: after "git add" (or "git stage"), after a git
  // subcommand that may be add (an alias, an expansion), or after a command
  // that is itself an expansion and may be git ("$G add", "$c .env").
  let gitAt = -1;
  let addFrom = -1;
  let commitFrom = -1;
  let dirs = [];
  // GIT_CONFIG_* in the environment of the command can define an alias.
  const configured = words.slice(0, Math.min(ni, words.length)).some(w => /^GIT_CONFIG_(?:COUNT|PARAMETERS|KEY_\d+|VALUE_\d+)=/.test(w));
  for (let i = 0; i < words.length; i++) {
    tick(run);
    // a command named by an expansion, or by a file the line writes
    // ("ln -s /usr/bin/git ./g; ./g add …"), may be git
    const named = i === ni && (hasExpansion(baseName(words[i])) || (words[i].includes('/') && isWrittenOnLine(words[i], run)));
    if (!mayBeGit(words[i]) && !named) continue;
    let aliasing = !named && configured;
    const aliasScripts = [];
    const here = [];
    let j = i + 1;
    let unknownOption = false;
    while (j < words.length && words[j].startsWith('-')) {
      tick(run);
      const w = words[j];
      unknownOption = false;
      if (GIT_OPTIONS_WITH_VALUE.has(w)) {
        const val = words[j + 1] === undefined ? '' : words[j + 1];
        if ((w === '-c' || w === '--config-env') && /^alias\./i.test(val)) { aliasing = true; aliasScripts.push(val); }
        if (w === '-C' || w === '--work-tree' || w === '--git-dir') here.push(val);
        j += 2; continue;
      }
      const eq = /^--(?:work-tree|git-dir)=([\s\S]*)$/.exec(w);
      if (eq) here.push(eq[1]);
      if (/^--config-env=alias\./i.test(w)) aliasing = true;
      if (!GIT_FLAG_OPTIONS.has(w) && !w.includes('=') && !named) unknownOption = true;
      j += 1;
    }
    if (j >= words.length) {
      // "… | xargs git": the subcommand and its arguments come from the input
      if (words.slice(0, i).some(w => baseName(w) === 'xargs')) {
        if (addFrom < 0) { addFrom = j; gitAt = i; dirs = here; }
        if (commitFrom < 0) commitFrom = j;
      }
      continue;
    }
    // After an option this hook does not know, the next word may be its value.
    const candidates = unknownOption && j + 1 < words.length ? [j, j + 1] : [j];
    for (const at of candidates) {
      const sub = words[at];
      // an alias that "git config alias.NAME …" defines on the line
      if (facts.gitAliases.has(sub)) {
        const rhs = facts.gitAliases.get(sub);
        const script = (rhs.startsWith('!') ? rhs.slice(1) : 'git ' + rhs) + ' ' + words.slice(at + 1).join(' ');
        const hit = scanScript(script, depth + 1, run);
        if (hit) return hit;
      }
      // update-index --add stages what it names, ignored or not
      if (sub === 'update-index' && addFrom < 0 && words.slice(at + 1).some(w => w === '--add' || w === '--stdin' || w === '--index-info')) {
        addFrom = at + 1; gitAt = i; dirs = here; cmd.indexAdd = true;
      }
      if ((sub === 'add' || sub === 'stage') && addFrom < 0) { addFrom = at + 1; gitAt = i; dirs = here; }
      else if (sub === 'commit' && commitFrom < 0) commitFrom = at + 1;
      else if (addFrom < 0 && (aliasing || named || hasExpansion(sub))) {
        // an expansion in the subcommand's place may be the subcommand and
        // its arguments together ("git \"$@\"", "git $c"): it carries them
        addFrom = named || hasExpansion(sub) ? at : at + 1; gitAt = i; dirs = here;
        if (hasExpansion(sub) && commitFrom < 0) commitFrom = at + 1;
      }
    }
    for (const a of aliasScripts) {
      const rhs = a.replace(/^alias\.[^=]*=/i, '');
      const script = (rhs.startsWith('!') ? rhs.slice(1) : 'git ' + rhs) + ' ' + words.slice(j + 1).join(' ');
      const hit = scanScript(script, depth + 1, run);
      if (hit) return hit;
    }
  }

  if (addFrom >= 0) {
    const hit = judgeAdd(cmd, gitAt, addFrom, dirs, facts, run);
    if (hit) return hit;
  }

  if (commitFrom >= 0) {
    // -a / --all would stage every working-tree modification, possibly a
    // protected one; a precise answer needs a git status query, so block.
    for (let k = commitFrom; k < words.length; k++) {
      if (words[k] === '--') break;
      if (braceForms(words[k], 16).some(flagStagesAll)) return { block: true, matchedPath: COMMIT_ALL };
      if (words[k].startsWith('-') && hasExpansion(words[k])) {
        // "-a\"$x\"": with the expansion empty it is "-a"
        if (flagStagesAll(stripExpansions(words[k])) || dashThenFill(words[k])) return { block: true, matchedPath: COMMIT_ALL };
      }
    }
    // The output of an unquoted substitution is split into further arguments.
    if (cmd.split && firstBelow(cmd, '_all', flagStagesAll, true)) return { block: true, matchedPath: COMMIT_ALL };
    const fromInput = words.slice(0, commitFrom).some(w => baseName(w) === 'xargs');
    if ((fromInput || hasOptionFilledInAtRunTime(words, commitFrom))
      && (dataTokens(run).some(flagStagesAll) || fragmentFlag(run, 'a'))) {
      return { block: true, matchedPath: COMMIT_ALL, filled: true };
    }
  }

  // An alias defined on the line runs its value.
  if (ni < words.length && facts.aliases.has(words[ni])) {
    const hit = scanScript(facts.aliases.get(words[ni]) + ' ' + words.slice(ni + 1).join(' '), depth + 1, run);
    if (hit) return hit;
  }

  for (const code of interpreterCode(cmd)) {
    const hit = scanCode(code, depth, run);
    if (hit) return hit;
  }

  return scanScripts(scriptsGivenToAShell(cmd), depth, run);
}

// git add: its own pathspecs, what belongs to the command, and for a forced
// add whatever it cannot be seen to keep clear of.
function judgeAdd(cmd, gitAt, addFrom, dirs, facts, run) {
  const words = cmd.words;
  const forced = cmd.indexAdd === true || isForcedAdd(cmd, gitAt, run);
  const insideProtected = () => {
    for (const d of dirs) {
      if (isProtectedPath(d)) return { block: true, matchedPath: d };
    }
    if (facts.cdTarget) return { block: true, matchedPath: facts.cdTarget };
    // a cd into a protected directory anywhere on the line (in eval, bash -c …)
    const dr = dirRoots(run);
    if (dr.prot) return { block: true, matchedPath: dr.prot };
    return null;
  };
  // From inside a protected directory every path is under it; without -f git
  // refuses them there as anywhere.
  if (forced) {
    const hit = insideProtected();
    if (hit) return hit;
  }
  let endOfOptions = false;
  let pathspecs = 0;
  let excludes = 0;
  let all = false;
  let filled = false;
  for (let k = addFrom; k < words.length; k++) {
    tick(run);
    const arg = words[k];
    if (!endOfOptions && arg === '--') { endOfOptions = true; continue; }
    if (!endOfOptions && arg.startsWith('-')) {
      if (/^-[A-Za-z]*A/.test(arg) || longOptionIs(arg, 'all', 1) || arg === '--no-ignore-removal') all = true;
      if (longOptionIs(arg, 'pathspec-from-file', 3)) filled = true;
      continue;
    }
    if (isExcludePathspec(arg)) { excludes += 1; continue; }
    pathspecs += 1;
    if (isProtectedPath(arg)) return { block: true, matchedPath: arg };
    if (hasExpansion(arg) || arg.includes('{}')) filled = true;
    if (forced) {
      const reach = forcedReach(arg, run);
      if (reach) return { block: true, matchedPath: reach };
    }
  }
  for (let k = 0; k < addFrom; k++) {
    if (baseName(words[k]) === 'xargs') filled = true;
  }

  const own = firstBelow(cmd, forced ? '_pAll' : '_pPrint', isPathspecProtected, forced);
  if (own) return { block: true, matchedPath: own };

  if (forced && filled) {
    return { block: true, matchedPath: '(a forced add whose pathspec is filled in at run time)', filled: true };
  }
  if (forced && pathspecs === 0 && (all || excludes > 0)) {
    return { block: true, matchedPath: excludes > 0 ? '(a forced add of the whole tree, less an exclusion)' : '(a forced add of the whole tree)' };
  }
  return null;
}

const isPathspecProtected = (w) => !w.startsWith('-') && isProtectedPath(w);

// "--fo" is "--force": git takes any unambiguous prefix of a long option.
function longOptionIs(word, option, shortest) {
  const m = /^--([a-z-]+)(?:=|$)/.exec(word);
  return !!m && m[1].length >= shortest && option.startsWith(m[1]);
}

// -f in a cluster of git add's short options, or a prefix of --force.
function isForceFlag(word) {
  return /^-[nvipeuAN]*f[nvipeuANf]*$/.test(word) || longOptionIs(word, 'force', 1);
}

// The add is forced, or may be: a word split at run time can be "-f" when
// the line spells a force flag anywhere ("f='-f .env'; git add $f").
function isForcedAdd(cmd, gitAt, run) {
  const words = cmd.words;
  // the line changes what is ignored: git then stages what the rules let
  // through, as if every add were forced
  if (ignoreRulesChange(run)) return true;
  let filled = false;
  for (let k = gitAt + 1; k < words.length; k++) {
    tick(run);
    if (words[k] === '--') break;
    if (braceForms(words[k], 16).some(isForceFlag)) return true;
    // "$o", "$@", "${a[@]}", $(…): quoted or not, it can be "-f"
    if (hasExpansion(words[k]) || words[k].includes('{}')) {
      filled = true;
      // the add's own words: "-f$x" is "-f" once $x is empty, and in
      // "-\"$F\"" the letters of an option are filled in at run time
      if (words[k].startsWith('-') && (isForceFlag(stripExpansions(words[k])) || dashThenFill(words[k]))) return true;
    }
  }
  if (cmd.split && cmd.subs.length) filled = true;
  for (let k = 0; k < gitAt; k++) {
    if (baseName(words[k]) === 'xargs') filled = true;      // xargs passes its input as arguments
  }
  if (!filled) return false;
  return dataTokens(run).some(isForceFlag) || fragmentFlag(run, 'f');
}

// "${o}f", "$o"f, "${o:=-}f": an expansion right before the letters of an
// option cluster; with a word starting with "-" among the data of the line,
// the two together can be "-f" (or "-a" for commit).
function fragmentFlag(run, letter) {
  const re = new RegExp('\\$(?:\\{[^}$]*\\}|[A-Za-z_][A-Za-z0-9_]*["\']+|[@*#?!$0-9]["\']*)[A-Za-z-]*' + letter + '[A-Za-z-]*(?![A-Za-z0-9_])');
  run.fragments = run.fragments || {};
  if (run.fragments[letter] === undefined) run.fragments[letter] = re.test(run.command);
  if (!run.fragments[letter]) return false;
  return dataTokens(run).some(t => t.startsWith('-'));
}

// The word with its quotes and its expansions taken out ("-f\"$x\"" is
// "-f"). One pass: a regular expression for "${…}" rescans the rest of the
// word from every "${" that has no "}".
function stripExpansions(w) {
  w = w.replace(/["']/g, '');
  let out = '';
  let i = 0;
  let noClose = false;
  while (i < w.length) {
    const j = w.indexOf('$', i);
    if (j < 0) { out += w.slice(i); break; }
    out += w.slice(i, j);
    const n = w[j + 1];
    if (n === '{' && !noClose) {
      const e = w.indexOf('}', j + 2);
      if (e >= 0) { i = e + 1; continue; }
      noClose = true;
    }
    if (n !== undefined && /[A-Za-z_]/.test(n)) {
      let k = j + 2;
      while (k < w.length && /[A-Za-z0-9_]/.test(w[k])) k += 1;
      i = k;
    } else if (n !== undefined && '@*#?!$0123456789-'.includes(n)) {
      i = j + 2;
    } else {
      out += '$';
      i = j + 1;
    }
  }
  return out;
}

// A word that starts with a literal "-" and has an expansion after it
// ("-\"$F\"", "--$o"): its letters come from the data of the line.
const dashThenFill = (w) => /^-+["']*\$/.test(w);

// The line rewrites, removes or moves an ignore file, appends a negation
// ("!.env") to one, or points git at other rules (core.excludesFile). Read
// from the commands of the line, not from its text: a commit message that
// names .gitignore changes nothing.
const IGNORE_FILE_RE = /(?:^|\/)(?:\.gitignore|info\/exclude)$/;
const IGNORE_REMOVERS = new Set(['rm', 'unlink', 'shred', 'truncate', 'mv', 'ed', 'ex']);
const IGNORE_COPIERS = new Set(['cp', 'ln', 'install', 'rsync']);
const SUDO_OPTIONS_WITH_VALUE = new Set(['--user', '--group', '--close-from', '--chdir', '--host', '--prompt', '--role', '--type', '--other-user', '--command-timeout', '--chroot', '--auth-type', '--login-class']);
const SUDO_LONG_FLAGS = new Set(['--no-update', '--askpass', '--background', '--bell', '--edit', '--help', '--login', '--list', '--non-interactive', '--preserve-env', '--preserve-groups', '--remove-timestamp', '--reset-timestamp', '--set-home', '--shell', '--stdin', '--validate', '--version']);
const DOAS_OPTIONS_WITH_VALUE = new Set([]);
// Commands that xargs may run on operands from its input without changing a
// file; xargs with any other command may rewrite whatever the input names.
const XARGS_READ_ONLY = new Set(['cat', 'grep', 'egrep', 'fgrep', 'head', 'tail', 'wc', 'ls', 'stat', 'file', 'echo', 'printf', 'basename', 'dirname', 'realpath', 'readlink', 'du', 'md5sum', 'sha1sum', 'sha224sum', 'sha256sum', 'sha384sum', 'sha512sum', 'b2sum', 'cksum', 'diff', 'cmp', 'test', '[', 'true', 'false']);
// git subcommands with no option that writes a file or runs a program (diff,
// log, show and grep have --output, -O and external tools, so they are not here)
const GIT_XARGS_READ_ONLY = new Set(['add', 'stage', 'status', 'ls-files', 'check-ignore', 'check-attr', 'rev-parse']);
// xargs options that take the next word as their value when given apart,
// and those that never do (an optional value must be attached with =)
const XARGS_LONG_WITH_VALUE = new Set(['--arg-file', '--delimiter', '--max-args', '--max-procs', '--max-chars', '--process-slot-var']);
const XARGS_LONG_FLAGS = new Set(['--null', '--no-run-if-empty', '--verbose', '--interactive', '--exit', '--show-limits', '--open-tty', '--help', '--version', '--replace', '--eof', '--max-lines']);

// A long option as getopt reads it: an unambiguous prefix stands for the
// whole name. 'value' when it takes the next word, 'flag' when it does not,
// 'unknown' when it names no option in either list.
function longOptionKind(a, withValue, flags) {
  if (a.includes('=')) return 'flag';
  if (withValue.has(a)) return 'value';
  if (flags.has(a)) return 'flag';
  if (a.length > 3) {
    for (const o of withValue) if (o.startsWith(a)) return 'value';
    for (const o of flags) if (o.startsWith(a)) return 'flag';
  }
  return 'unknown';
}

// The command xargs runs: the words after its options. A short option that
// takes a value (-I -d -E -L -n -P -s -a) takes the rest of its word or, at
// the end of a cluster, the next word; -e, -l and -i take only an attached value.
// null when an option is not one xargs is known to have.
function xargsCommand(args) {
  let k = 0;
  while (k < args.length) {
    const a = args[k];
    if (a === '--') { k += 1; break; }
    if (!a.startsWith('-') || a === '-') break;
    if (a.startsWith('--')) {
      const kind = longOptionKind(a, XARGS_LONG_WITH_VALUE, XARGS_LONG_FLAGS);
      if (kind === 'unknown') return null;
      k += kind === 'value' ? 2 : 1;
      continue;
    }
    let step = 1;
    for (let p = 1; p < a.length; p++) {
      if ('IdELnPsa'.includes(a[p])) { if (p === a.length - 1) step = 2; break; }
      if ('eli'.includes(a[p])) break;
    }
    k += step;
  }
  return args.slice(k);
}
// Round 6's rule, kept as it was: one of these naming an ignore file changes
// the rules, whatever its options say (a copy can be a link, sed and perl edit
// in place under many spellings, rsync can delete its source).
const IGNORE_EDITORS = new Set(['rm', 'mv', 'cp', 'ln', 'truncate', 'sed', 'perl', 'tee', 'install', 'dd', 'unlink', 'shred', 'ed', 'ex', 'rsync']);
// What find -exec may run on an ignore file without changing it.
const FIND_READ_ONLY_EXEC = new Set(['cat', 'grep', 'egrep', 'fgrep', 'rg', 'ls', 'stat', 'file', 'wc', 'head', 'tail',
  'sha256sum', 'sha1sum', 'md5sum', 'cksum', 'du', 'echo', 'printf', 'test', '[', 'basename', 'dirname', 'realpath',
  'readlink', 'diff', 'cmp', 'git']);
const RSYNC_VALUE_OPTIONS = new Set(['--exclude-from', '--include-from', '--files-from', '--filter', '--exclude', '--include', '-e', '--rsh', '-f', '--rsync-path', '--log-file', '--password-file', '-T', '--temp-dir', '--partial-dir', '--backup-dir', '--compare-dest', '--copy-dest', '--link-dest']);
const GIT_IGNORE_EDITORS = new Set(['rm', 'mv', 'checkout', 'restore', 'reset', 'stash', 'apply', 'am']);
// A word that names an ignore file, also through a brace list
// (".gitignore{,.bak}") or a glob that can match one (".giti*", ".[g]itignore").
// A shell glob matches a leading dot only when it spells it, unless dotglob or
// GLOBIGNORE is set (dots): "rm dist/*" leaves dist/.gitignore alone.
function isIgnoreFileName(x, dots) {
  for (const f of braceForms(x, 16)) {
    const p = plainPath(f);
    if (IGNORE_FILE_RE.test(p)) return true;
    if (/[*?[]/.test(p) && globCanMatchIgnoreFile(p, dots)) return true;
  }
  return false;
}

// The line may set dotglob or GLOBIGNORE: then "*" matches ".gitignore".
function lineGlobsDots(run) {
  if (run.dots === undefined) run.dots = run.command.includes('dotglob') || run.command.includes('GLOBIGNORE');
  return run.dots;
}

function globCanMatchIgnoreFile(p, dots) {
  const parts = p.split('/');
  const last = parts[parts.length - 1];
  if (last.length > 256) return true;
  // a first character that is a wildcard, or a bracket without a ".", does
  // not match a leading dot in a shell glob
  const dotOk = (g) => dots || !(/^[*?]/.test(g) || (g.startsWith('[') && !/^\[[^\]]*[.!^][^\]]*\]/.test(g)));
  if (dotOk(last) && globMatch(last, '.gitignore')) return true;
  if (parts.length >= 2 && globMatch(last, 'exclude') && globMatch(parts[parts.length - 2], 'info')) {
    // .git/info/exclude: a shell "*" does not match ".git"
    if (parts.length === 2) return parts[0] === 'info';
    const g = parts[parts.length - 3];
    if (dotOk(g) && globMatch(g, '.git')) return true;
  }
  return false;
}

// Does the glob g (one path component: *, ?, [...]) match the name s? A walk
// with one saved position per "*", so its time is the product of the two
// lengths, never exponential. A bracket that is not valid matches anything.
const GLOB_STAR = { star: true };
const GLOB_ANY = { any: true };
function globMatch(g, s) {
  const toks = [];
  for (let i = 0; i < g.length; i++) {
    const ch = g[i];
    if (ch === '*') { if (toks[toks.length - 1] !== GLOB_STAR) toks.push(GLOB_STAR); }
    else if (ch === '?') toks.push(GLOB_ANY);
    else if (ch === '[') {
      const j = g.indexOf(']', i + 2);
      if (j < 0) { toks.push('['); continue; }
      const body = g.slice(i + 1, j).replace(/^!/, '^').replace(/\\/g, '\\\\');
      let rx;
      try { rx = new RegExp('^[' + body + ']$'); } catch { return true; }
      toks.push(rx);
      i = j;
    } else toks.push(ch);
  }
  const one = (t, c) => t === GLOB_ANY || (typeof t === 'string' ? t === c : t.test(c));
  let i = 0, j = 0, star = -1, mark = 0;
  while (j < s.length) {
    if (i < toks.length && toks[i] !== GLOB_STAR && one(toks[i], s[j])) { i += 1; j += 1; }
    else if (i < toks.length && toks[i] === GLOB_STAR) { star = i; i += 1; mark = j; }
    else if (star >= 0) { i = star + 1; mark += 1; j = mark; }
    else return false;
  }
  while (i < toks.length && toks[i] === GLOB_STAR) i += 1;
  return i === toks.length;
}

// The text a command appends is on the line: echo/printf words, a heredoc,
// a here-string, or (for tee -a) one of those just before it in the pipeline.
function appendsVisibleText(c) {
  const shows = (x) => {
    if (x.docs.length || x.herestr.length) return true;
    const ni = commandIndex(x.words);
    const b = ni < x.words.length ? baseName(x.words[ni]) : '';
    return b === 'echo' || b === 'printf' || (ni >= x.words.length && x.words.length === 0);
  };
  if (shows(c)) return true;
  const p = c.pipe && c.pipe.cmds;
  if (p && p.length > 1) {
    const i = p.indexOf(c);
    if (i > 0 && shows(p[i - 1])) return true;
  }
  return false;
}

// Some data value of the line names an ignore file (G=.gitignore), also
// through a brace list or a glob that can match one (G=.git?gnore).
function dataNamesIgnoreFile(run) {
  const st = run.ignoreData || (run.ignoreData = { at: 0, yes: false });
  const toks = dataTokens(run);
  const dots = lineGlobsDots(run);
  for (; !st.yes && st.at < toks.length; st.at++) {
    if (/(?:^|\/)(?:\.gitignore|info\/exclude)$/.test(toks[st.at]) || isIgnoreFileName(toks[st.at], dots)) st.yes = true;
  }
  return st.yes;
}
// find -delete, -exec or -execdir of a command that writes, or -fprint to an
// ignore file. Tests are joined by "and" and read left to right, so an action
// reaches only what the tests before it in its branch let through: it stays
// clear of the ignore files when one of those tests is a -name or -iname that
// cannot match one (find's patterns match a leading dot, unlike the shell's).
// Branches are split at -o, -or and ","; a parenthesis, a negated test or a
// pattern filled in at run time rules nothing out.
function findMayChangeIgnoreFile(args, isIgnoreFile) {
  if (args.some(a => a === '(' || a === ')')) {
    return args.some(a => a === '-delete' || /^-(?:exec|execdir|ok|okdir|fprint0?|fprintf|fls)$/.test(a));
  }
  let ruledOut = false;
  for (let k = 0; k < args.length; k++) {
    const a = args[k];
    if (a === '-o' || a === '-or' || a === ',') { ruledOut = false; continue; }
    const negated = args[k - 1] === '!' || args[k - 1] === '-not';
    if (a === '-name' || a === '-iname') {
      const raw = args[k + 1] || '';
      const pat = a === '-iname' ? raw.toLowerCase() : raw;
      const may = hasExpansion(raw) || isIgnoreFileName(pat, true) || IGNORE_FILE_RE.test('/' + pat) || pat === 'exclude' || globCanMatchIgnoreFile('info/' + pat, true);
      if (!may && !negated) ruledOut = true;
      k += 1;
      continue;
    }
    if (a === '-delete' && !ruledOut) return true;
    if ((a === '-fprint' || a === '-fprint0' || a === '-fprintf' || a === '-fls') && isIgnoreFile(args[k + 1] || '')) return true;
    if (a === '-exec' || a === '-execdir' || a === '-ok' || a === '-okdir') {
      if (!ruledOut && !FIND_READ_ONLY_EXEC.has(baseName(args[k + 1] || ''))) return true;
      // the command's own words end at ";" or at "+" after "{}"
      let j = k + 1;
      while (j < args.length && args[j] !== ';' && !(args[j] === '+' && args[j - 1] === '{}')) j += 1;
      k = j;
    }
  }
  return false;
}

// A word filled in at run time that can be an ignore file: its own text names
// one ("$(echo .gitignore)", "${G:-.gitignore}"), or a variable in it does. A
// variable names one when the line assigns it such a value; when the line
// gives it a value some other way (read, mapfile, printf -v, a nameref,
// "${G:=…}", positional parameters, "${!G}"), when any data of the line
// naming an ignore file is enough. A variable the line only assigns plainly to
// other values ("B=dist; echo 'Updated .gitignore'; rm -rf \"$B\"") does not.
function variableNamesIgnoreFile(x, run, dots, c) {
  if (textNamesIgnoreFile(x, dots)) return true;
  // "$(…)": the words of the commands it runs
  if (x.includes('()') && c) {
    if (c._innerIgnore === undefined) c._innerIgnore = textNamesIgnoreFile(innerText(c), dots);
    if (c._innerIgnore) return true;
  }
  if (POSITIONAL_REF.test(x)) return dataNamesIgnoreFile(run);
  for (const m of x.matchAll(VAR_REF)) {
    if (variableValueNamesIgnoreFile(m[1], run, dots)) return true;
  }
  return false;
}

const VAR_REF = /\$\{?([A-Za-z_][A-Za-z0-9_]*)/g;
const POSITIONAL_REF = /\$\{?[@*0-9]|\$\{[#!]/;
const ALIAS_DEPTH = 4;
const ALIAS_WORK_LIMIT = 50000;

// A variable whose value can be an ignore file: a value the line assigns names
// one, or holds a reference to a variable (up to ALIAS_DEPTH hops: "A=.gitignore;
// B=$A") or a positional parameter ("local B=$1") that can; or the line sets it
// some other way (or more than 64 times) and its data names one. Past the depth, or past
// ALIAS_WORK_LIMIT steps for the line, it counts as naming one.
function variableValueNamesIgnoreFile(name, run, dots) {
  const st = assignedValues(run);
  const memo = run.varIgnore && run.varIgnore.done === st.done ? run.varIgnore : (run.varIgnore = { done: st.done, top: new Map(), direct: new Map(), refs: new Map() });
  if (memo.top.has(name)) return memo.top.get(name);
  const direct = (n) => {
    if (memo.direct.has(n)) return memo.direct.get(n);
    const list = st.map.get(n) || [];
    let yes = list.some(val => textNamesIgnoreFile(val, dots) || (POSITIONAL_REF.test(val) && dataNamesIgnoreFile(run)));
    if (!yes && (st.indirect || st.capped.has(n) || setOtherwise(run, n)) && dataNamesIgnoreFile(run)) yes = true;
    memo.direct.set(n, yes);
    return yes;
  };
  const refsOf = (n) => {
    if (memo.refs.has(n)) return memo.refs.get(n);
    const out = new Set();
    for (const val of st.map.get(n) || []) for (const m of val.matchAll(VAR_REF)) out.add(m[1]);
    const arr = [...out];
    memo.refs.set(n, arr);
    return arr;
  };
  let verdict = false;
  const seen = new Set([name]);
  let frontier = [name];
  for (let depth = 0; frontier.length && !verdict; depth++) {
    const next = [];
    for (const n of frontier) {
      run.aliasWork = (run.aliasWork || 0) + 1;
      if (run.aliasWork > ALIAS_WORK_LIMIT || direct(n)) { verdict = true; break; }
      for (const r of refsOf(n)) {
        if (seen.has(r)) continue;
        if (depth + 1 > ALIAS_DEPTH) { if (dataNamesIgnoreFile(run)) { verdict = true; break; } continue; }
        seen.add(r);
        next.push(r);
      }
      if (verdict) break;
    }
    frontier = next;
  }
  memo.top.set(name, verdict);
  return verdict;
}

// Some word of the text, quotes and expansion marks taken out, names an
// ignore file.
function textNamesIgnoreFile(s, dots) {
  if (s.length > 4096) return true;
  return s.split(/[\s"'`$(){};|&<>=:+#%,^!\[\]-]+/).some(t => t && isIgnoreFileName(t, dots));
}

// The words of the commands substituted into c ("$(…)", "<(…)") and of an
// array it assigns, nested ones included, as one text.
function innerText(c) {
  const out = [...(c.array || [])];
  const stack = [...(c.subs || [])];
  let n = 0;
  while (stack.length && n < 2000) {
    const x = stack.pop();
    n += 1;
    out.push(...x.words);
    for (const s of x.subs || []) stack.push(s);
  }
  return out.join(' ');
}

// The line names the variable other than in "N=…" at the start of a word,
// "$N" or "${N…}" (not "${N:=…}" or "${N=…}"), other than as a whole option
// cluster ("-A" in "git add -A"; but a cluster's tail counts, since
// "printf -vA" and "read -aA" set A; past GLUED_MARK_LIMIT tails, or
// GLUED_LONG_LIMIT clusters too long to index, every name counts): read N, mapfile N,
// printf -v N, for N in, unset N, a quoted "N=…".
function setOtherwise(run, name) {
  // one pass over the line: for each name, whether some mention of it is not
  // one of those forms (more than 10000 mentions count as one that is not)
  let idx = run.otherIndex;
  if (!idx) {
    idx = run.otherIndex = new Map();
    const s = run.command;
    const re = /[A-Za-z0-9_]+/g;
    let m;
    let n = 0;
    let marks = 0;
    idx.long = [];
    while ((m = re.exec(s))) {
      if ((++n & 1023) === 0) tick(run);
      const nm = m[0];
      if (s[m.index - 1] === '-') {
        // an option cluster ("git add -A", "rm -rf") names no variable itself,
        // but an option can take the rest of its cluster as a name ("printf -vA",
        // "read -aA" set A), so every name the cluster ends with counts
        if (nm.length > GLUED_SUFFIX_MAX + 1) { if (idx.long.push(nm) > GLUED_LONG_LIMIT) idx.glued = true; }
        for (let k = Math.max(1, nm.length - GLUED_SUFFIX_MAX); k < nm.length && !idx.glued; k++) {
          const ck = nm.charCodeAt(k);
          if (ck >= 48 && ck <= 57) continue;
          if (++marks > GLUED_MARK_LIMIT) { idx.glued = true; break; }
          const suf = nm.slice(k);
          const g = idx.get(suf);
          if (g) g.other = true; else idx.set(suf, { count: 0, other: true });
        }
        continue;
      }
      const c0 = nm.charCodeAt(0);
      if (c0 >= 48 && c0 <= 57) continue;              // starts with a digit: not a name
      let e = idx.get(nm);
      if (!e) { e = { count: 0, other: false }; idx.set(nm, e); }
      if (e.other) continue;
      if (++e.count > 10000) { e.other = true; continue; }
      const at = m.index;
      const before = s[at - 1];
      const after = s.slice(at + nm.length, at + nm.length + 2);
      if (before === '$') continue;
      if (before === '{' && s[at - 2] === '$') { if (!/^:?=/.test(after)) continue; }
      else if ((before === undefined || /[\s;&|()]/.test(before)) && /^\+?=|^\[/.test(after)) continue;
      e.other = true;
    }
  }
  if (idx.glued) return true;
  const e = idx.get(name);
  if (e && e.other) return true;
  return name.length > GLUED_SUFFIX_MAX && idx.long.some(c => c.length > name.length && c.endsWith(name));
}

const GLUED_SUFFIX_MAX = 64;
const GLUED_LONG_LIMIT = 1000;
const GLUED_MARK_LIMIT = 200000;

// The values the line assigns, by name: "N=v" before a command or alone,
// declare/local/export/readonly/typeset arguments, and "for N in …" lists.
// indirect: a declare-family command with options (-n makes a nameref) or
// with an argument filled in at run time. capped: names given more than 64
// values, whose values past that are not kept, and names of arrays given an
// element ("G[1]=…"), whose index is not followed; such a name counts as
// set some other way.
function assignedValues(run) {
  const st = run.assigned || (run.assigned = { done: 0, map: new Map(), indirect: false, capped: new Set() });
  const put = (n, val, element) => { const l = st.map.get(n) || []; if (l.length < 64) l.push(val); else st.capped.add(n); if (element) st.capped.add(n); st.map.set(n, l); };
  const ASSIGN = /^([A-Za-z_][A-Za-z0-9_]*)(?:\[[^\]]*\])?\+?=([\s\S]*)$/;
  while (st.done < run.parses.length) {
    const P = run.parses[st.done++];
    for (const c of P.cmds) {
      tick(run);
      const w = c.words;
      const ni = commandIndex(w);
      // "G=$(…)", "a=(…)": the value is in the substituted commands or the array
      const value = (val) => (val.includes('()') ? val + ' ' + innerText(c) : val);
      for (let k = 0; k < Math.min(ni, w.length); k++) {
        const m = ASSIGN.exec(w[k]);
        if (m) put(m[1], value(m[2]), w[k].indexOf('[') === m[1].length);
      }
      if (ni >= w.length) continue;
      const base = baseName(w[ni]);
      if (base === 'declare' || base === 'local' || base === 'export' || base === 'readonly' || base === 'typeset') {
        for (const a of w.slice(ni + 1)) {
          const m = ASSIGN.exec(a);
          if (m) put(m[1], value(m[2]), a.indexOf('[') === m[1].length);
          else if (/^[-+]/.test(a) || hasExpansion(a)) st.indirect = true;
        }
      }
      if (w[ni] === 'for' && w[ni + 2] === 'in') for (const a of w.slice(ni + 3)) put(w[ni + 1], a);
    }
  }
  return st;
}

const IGNORE_EDITOR_APPS = new Set(['vi', 'vim', 'nvim', 'nano', 'emacs', 'code', 'micro', 'kak', 'hx', 'patch', 'sponge', 'sudoedit']);

// What a git command can do to an ignore file through its own words and the
// line's assignments, read as the operator chose: an option, a -c value, or
// the value of a name that changes how commands run (DANGEROUS_ASSIGNMENT_RE)
// counts as a change when it names an ignore file or mentions one ("rm
// .gitignore" given as a pager, a filter or a command to run). A program
// given only by its name or path (./clean.sh) is not read, as a script run
// on its own line is not.
const IGNORE_MENTION_RE = /\.gitignore|info\/exclude/;
const ASSIGN_WORD_RE = /^([A-Za-z_][A-Za-z0-9_]*)(?:\[[^\]]*\])?\+?=([\s\S]*)$/;
// commands that set a name from their other words or their input
const SETTERS = new Set(['read', 'printf', 'mapfile', 'readarray', 'for']);
// git subcommands that run a command given as their operands
const GIT_OPERAND_RUNNERS = new Set(['bisect', 'submodule', 'filter-branch']);
// Whether a value names or mentions an ignore file, directly or through a
// variable the line sets. Where the value is program text or an option's
// value (capped), a name set more ways than the hook keeps counts as one.
function mentionsIgnoreFile(v, run, isIgnoreFile, depth = 0, capped = true) {
  if (typeof v !== 'string') return false;
  if (IGNORE_MENTION_RE.test(v) || isIgnoreFile(v)) return true;
  if (depth > 3 || !hasExpansion(v)) return false;
  const st = assignedValues(run);
  for (const m of v.matchAll(/\$\{?([A-Za-z_][A-Za-z0-9_]*)/g)) {
    if (capped && st.capped.has(m[1])) return true;
    for (const val of st.map.get(m[1]) || []) if (mentionsIgnoreFile(val, run, isIgnoreFile, depth + 1, capped)) return true;
  }
  return false;
}

// The values the line gives names that stay set for later commands:
// assignments alone and declare-family arguments; for read, printf -v,
// mapfile and "for N in", the command's other words and input; and
// ${N:=v} or ${N=v} anywhere.
function lineSetNames(run) {
  // kept as the parses arrive, and only for names that change how commands run
  const st = run.setNames || (run.setNames = {done: 0, list: []});
  const keep = (n, v) => { if (DANGEROUS_ASSIGNMENT_RE.test(n + '=')) st.list.push([n, v]); };
  while (st.done < run.parses.length) {
    const P = run.parses[st.done++];
    for (const c of P.cmds) {
      tick(run);
      const cw = c.words;
      const cn = commandIndex(cw);
      const b = cn < cw.length ? baseName(cw[cn]) : '';
      const from = cn >= cw.length ? cw : DECLARATIONS.has(b) ? cw.slice(cn + 1) : [];
      for (const x of from) { const m = ASSIGN_WORD_RE.exec(x); if (m) keep(m[1], m[2]); }
      if (SETTERS.has(b)) {
        const names = cw.slice(cn + 1).filter(x => /^[A-Za-z_][A-Za-z0-9_]*$/.test(x) && DANGEROUS_ASSIGNMENT_RE.test(x + '='));
        if (names.length) {
          const text = cw.slice(cn + 1).concat(c.herestr || []).join(' ');
          for (const x of names) keep(x, text);
        }
      }
      for (const x of cw) if (x.includes('${')) for (const m of x.matchAll(/\$\{([A-Za-z_][A-Za-z0-9_]*):?=([^}]*)\}/g)) keep(m[1], m[2]);
    }
  }
  return st.list;
}

// The words after a git subcommand. An option word with an attached value
// that names or mentions an ignore file (--output=.gitignore, -f.gitignore,
// --exec=rm .gitignore) counts, and so does the word after an option when it
// mentions one, or when it is a path to one given to a long option, to a
// short cluster ending in o (git config: f), or to a subcommand that runs its
// operands. A commit message (-m, --message), a revision path
// (HEAD:.gitignore) and a pathspec with magic (:!.gitignore) are not read.
function gitWordsMentionIgnoreFile(opts, sub, run, isIgnoreFile) {
  const mentions = (v) => mentionsIgnoreFile(v, run, isIgnoreFile);
  const revPath = (x) => /^[^\s:]+:[^\s:]*$/.test(x) && isIgnoreFile(x.slice(x.indexOf(':') + 1));
  // stash takes -m as a message on push (also when push is left out) and
  // its operands as one on save; on show -m is a diff option
  const first = opts[0] || '';
  const messages = GIT_MESSAGE_SUBCOMMANDS.has(sub) || (sub === 'stash' && (first === 'push' || first === 'save' || first.startsWith('-')));
  for (let k = 0; k < opts.length; k++) {
    const x = opts[k];
    // an operand runner takes the command after --
    if (x === '--') { if (GIT_OPERAND_RUNNERS.has(sub)) continue; break; }
    const prev = k > 0 ? opts[k - 1] : '';
    if (sub === 'stash' && first === 'save' && !x.startsWith('-')) continue;
    if (messages && (/^--message=/.test(x) || prev === '--message' || /^-[A-Za-z]*m$/.test(prev) || /^-[A-Za-z]*m./.test(x))) continue;
    if (x.startsWith('-')) {
      const body = x.startsWith('--') ? (x.includes('=') ? x.slice(x.indexOf('=') + 1) : '') : x.slice(2);
      if (body && mentions(body)) return true;
      continue;
    }
    if (/^:/.test(x) || revPath(x)) continue;
    const afterLong = prev.startsWith('--') && !prev.includes('=');
    if (isIgnoreFile(x)) {
      if (GIT_OPERAND_RUNNERS.has(sub) || afterLong) return true;
      if (/^-[A-Za-z]*o$/.test(prev) && sub !== 'ls-files' && sub !== 'grep') return true;
      if (/^-[A-Za-z]*f$/.test(prev) && sub === 'config') return true;
      // a literal path is an operand; a variable may hold program text
      if (!hasExpansion(x)) continue;
    }
    // a command an operand runner is given, or a long option's value: as
    // program text; an operand or a short option's value: by its own text
    // and the values the line gives it
    if (GIT_OPERAND_RUNNERS.has(sub) || afterLong ? mentions(x) : mentionsIgnoreFile(x, run, isIgnoreFile, 0, false)) return true;
  }
  return false;
}

function gitMayChangeIgnoreFile(w, ni, j, run, isIgnoreFile) {
  const mentions = (v) => mentionsIgnoreFile(v, run, isIgnoreFile);
  const sets = lineSetNames(run).slice();
  for (let k = 0; k < ni; k++) { const m = ASSIGN_WORD_RE.exec(w[k]); if (m) sets.push([m[1], m[2]]); }
  for (const [name, val] of sets) if (DANGEROUS_ASSIGNMENT_RE.test(name + '=') && mentions(val)) return true;
  for (let k = ni + 1; k < j; k++) {
    const fromEnv = w[k] === '--config-env' || w[k].startsWith('--config-env=');
    if (w[k] !== '-c' && !fromEnv) continue;
    const kv = w[k].startsWith('--config-env=') ? w[k].slice(13) : (w[k + 1] || '');
    const key = kv.split('=')[0];
    const val = kv.includes('=') ? kv.slice(key.length + 1) : '';
    // --config-env takes the value from the environment variable it names
    if (mentions(fromEnv ? '$' + val : val)) return true;
  }
  if (w[j] === undefined) return false;
  return gitWordsMentionIgnoreFile(w.slice(j + 1), w[j], run, isIgnoreFile);
}

// What one command does to the ignore rules: 'change', 'append' (adds
// lines to an ignore file, which matters only for a "!" negation), or null.
// Round 6's rule decides first; the rest only adds cases (globs, brace lists,
// variables, find, xargs, editors and interpreters, appends of unseen text).
function ignoreChangeBy(c, run) {
  const w = c.words;
  // a path given through a variable that the line sets to an ignore file
  const dots = lineGlobsDots(run);
  const isIgnoreFile = (x) => isIgnoreFileName(x, dots) || (hasExpansion(x) && variableNamesIgnoreFile(x, run, dots, c));
  if (c.overwrites.some(isIgnoreFile)) return 'change';
  // an append is judged by its text ("!.env"), so the text must be on the
  // line: echo, printf, a heredoc or a here-string; "cat other >> .gitignore" is not
  let res = c.redirs.some(isIgnoreFile) ? (appendsVisibleText(c) ? 'append' : 'change') : null;
  if (w.some(x => /^GIT_CONFIG_(?:KEY_\d+|PARAMETERS)=[\s\S]*excludesfile/i.test(x))) return 'change';
  const scan = commandScan(w);
  // a wrapper's output file (time -o) that is an ignore file
  if (scan.outputs.some(isIgnoreFile)) return 'change';
  // a wrapper option the hook does not know: the command after it is a guess
  if (scan.guessed) return 'change';
  const ni = scan.i;
  if (ni >= w.length) return res;
  const base = baseName(w[ni]);
  const args = w.slice(ni + 1);
  const namesOne = () => args.some(x => IGNORE_FILE_RE.test(plainPath(x.replace(/^of=/, ''))));
  if (IGNORE_EDITORS.has(base)) {
    const teeAppends = base === 'tee' && args.some(x => /^-[A-Za-z]*a/.test(x) || x === '--append');
    if (!teeAppends && namesOne()) return 'change';
  }
  if (isGitWord(w[ni])) {
    if (w.some(x => /^core\.excludesfile(?:=|$)/i.test(x))) return 'change';
    let j = ni + 1;
    while (j < w.length && w[j].startsWith('-')) j += GIT_OPTIONS_WITH_VALUE.has(w[j]) ? 2 : 1;
    if (GIT_IGNORE_EDITORS.has(w[j]) && namesOne()) return 'change';
    if (gitMayChangeIgnoreFile(w, ni, j, run, isIgnoreFile)) return 'change';
  }
  // rg runs the program given to --pre on every file it searches, and the one
  // given to --hostname-bin: a change when that program's text names or
  // mentions an ignore file
  if (base === 'rg') {
    for (let k = 0; k < args.length; k++) {
      const m = /^--(?:pre|hostname-bin)(?:=([\s\S]*))?$/.exec(args[k]);
      if (m && mentionsIgnoreFile(m[1] !== undefined ? m[1] : (args[k + 1] || ''), run, isIgnoreFile)) return 'change';
    }
  }
  // commandIndex stops at sudo for "sudo -e", which edits its operands, and
  // at sudo or doas for an option it does not know: the command is then not
  // known, so the line counts as a change; sudo -e changes the rules when an
  // operand can be an ignore file (literal, glob or variable)
  if (base === 'sudo' || base === 'doas') {
    const unknown = args.some(a => a.startsWith('--') && (base === 'doas' || longOptionKind(a, SUDO_OPTIONS_WITH_VALUE, SUDO_LONG_FLAGS) === 'unknown'));
    if (unknown || args.some(isIgnoreFile)) return 'change';
  }
  if (base === 'find' && findMayChangeIgnoreFile(args, isIgnoreFile)) return 'change';
  // parallel runs commands built from its input in too many forms to read
  if (base === 'parallel') return 'change';
  if (base === 'xargs') {
    // "xargs rm", "xargs -I{} mv {} .gitignore": the command after xargs's
    // options gets operands from the input, which may name an ignore file
    // whatever the line names, so any command not known to be read-only
    // counts as a change (a wrapper, a shell, git rm, an unknown tool)
    const inner = xargsCommand(args);
    if (inner === null) return 'change';
    const innerScan = commandScan(inner);
    if (innerScan.guessed || innerScan.outputs.some(isIgnoreFile)) return 'change';
    const ii = innerScan.i;
    if (ii < inner.length) {
      const ib = baseName(inner[ii]);
      let readOnly = XARGS_READ_ONLY.has(ib);
      if (isGitWord(inner[ii])) {
        // git with no option before its subcommand (-c, -p, -C) and a
        // subcommand that cannot write a file or run another program
        const j = ii + 1;
        readOnly = j < inner.length && GIT_XARGS_READ_ONLY.has(inner[j]);
      }
      // an assignment before the command (GIT_PAGER=…, GIT_EXTERNAL_DIFF=…)
      // can make a reader run another program
      if (inner.slice(0, ii).some(x => /^[A-Za-z_][A-Za-z0-9_]*=/.test(x))) readOnly = false;
      if (!readOnly) return 'change';
    }
  }
  if (IGNORE_REMOVERS.has(base)) {
    if (args.some(isIgnoreFile)) return 'change';
  } else if (IGNORE_EDITOR_APPS.has(base) || (INTERPRETERS.test(base) && base !== 'perl')) {
    // an editor, or code that may open it for writing
    if (args.some(x => /\.gitignore|info\/exclude/.test(x))) return 'change';
  } else if (base === 'sed' || base === 'perl') {
    // a script that writes to it ("w .gitignore", open(F, ">.gitignore")), or -i
    if (args.some(x => /\.gitignore|info\/exclude/.test(x) && !isIgnoreFile(x))) return 'change';
    if (args.some(x => /^-[A-Za-z]*i/.test(x) || x.startsWith('--in-place')) && args.some(isIgnoreFile)) return 'change';
  } else if (base === 'tee') {
    if (args.some(x => !x.startsWith('-') && isIgnoreFile(x))) {
      if (args.some(x => /^-[A-Za-z]*a/.test(x) || x === '--append')) res = appendsVisibleText(c) ? 'append' : 'change';
      else return 'change';
    }
  } else if (base === 'dd') {
    if (args.some(x => x.startsWith('of=') && isIgnoreFile(x.slice(3)))) return 'change';
  } else if (IGNORE_COPIERS.has(base)) {
    const ops = [];
    let target = false;
    for (let k = 0; k < args.length; k++) {
      const x = args[k];
      if (x === '-t' || x === '--target-directory') { target = true; k += 1; continue; }
      if (x.startsWith('--target-directory=')) { target = true; continue; }
      if (base === 'rsync' && RSYNC_VALUE_OPTIONS.has(x)) { k += 1; continue; }
      if (x.startsWith('-')) continue;
      ops.push(x);
    }
    const dest = target ? null : ops[ops.length - 1];
    const srcs = target ? ops : ops.slice(0, -1);
    if (dest && isIgnoreFile(dest)) return 'change';
    if (srcs.some(isIgnoreFile)) {
      // into a directory it keeps its name: that is an ignore file there
      const fileLike = dest && !dest.endsWith('/') && !hasExpansion(dest) && /\.[A-Za-z0-9]+$/.test(baseName(plainPath(dest)));
      if (!fileLike) return 'change';
    }
  }
  if (isGitWord(w[ni])) {
    let j = ni + 1;
    while (j < w.length && w[j].startsWith('-')) j += GIT_OPTIONS_WITH_VALUE.has(w[j]) ? 2 : 1;
    if (w[j] === 'config' && w.slice(j + 1).some(isIgnoreFile)) return 'change';   // git config -f .gitignore
    if (GIT_IGNORE_EDITORS.has(w[j]) && w.slice(j + 1).some(isIgnoreFile)) return 'change';
  }
  return res;
}

function ignoreRulesChange(run) {
  const st = run.ignoreState || (run.ignoreState = { done: 0, changed: false, appended: false });
  while (st.done < run.parses.length) {
    const P = run.parses[st.done++];
    for (const c of P.cmds) {
      tick(run);
      const r = ignoreChangeBy(c, run);
      if (r === 'change') st.changed = true;
      else if (r === 'append') st.appended = true;
    }
  }
  return st.changed || (st.appended && negationInData(run, st));
}

// A "!" pattern among the data of the line (checked once per new data).
function negationInData(run, st) {
  const toks = dataTokens(run);
  for (let k = st.negScanned || 0; k < toks.length; k++) {
    if (toks[k].startsWith('!')) { st.changed = true; break; }
  }
  st.negScanned = toks.length;
  return st.changed;
}

// The words a value filled in at run time can come from on this line:
// assignment values, array elements, "set" arguments, what echo and printf
// print, here-string and heredoc text, the arguments of a function or alias
// the line defines. Not the options of other commands ("[ -f x ]", "rm -f",
// "git push -f"): those reach no other command.
function dataTokens(run) {
  if (run.dataTok && run.dataTokAt === run.parses.length) return run.dataTok;
  const defined = definedNames(run);
  const first = !run.dataTok;
  const out = run.dataTok || [];
  // a separator set in IFS on the line splits words too
  if (!run.splitter) {
    let ifs = '';
    const im = /(?:^|[\s;&|(])IFS=(?:'([^']*)'|"([^"]*)"|\$'([^']*)'|([^\s;&|]*))/.exec(run.command);
    if (im) ifs = (im[1] || im[2] || im[3] || im[4] || '').replace(/[\\\]\[^-]/g, '\\$&');
    run.splitter = new RegExp('[\\s=:,' + ifs + ']+');
  }
  const splitter = run.splitter;
  // quotes and parens around a value ("-f", '(-f .env)') are not part of it
  const push = (text) => {
    for (const t of String(text).split(splitter)) {
      const u = t.replace(/^[("']+|[)"']+$/g, '');
      if (u) out.push(u);
    }
  };
  // default values: ${o:-x}, ${o:=x}, ${o-x}, ${o+x} (not ${o:?message})
  const dre = /\$\{[A-Za-z_][A-Za-z0-9_]*(?:\[[^\]\n]{0,64}\])?:?[-=+]([^}$]*)\}/g;
  let dm;
  if (first) while ((dm = dre.exec(run.command))) push(dm[1]);
  for (const P of run.parses.slice(run.dataTokAt || 0)) {
    for (const doc of P.docs) if (!isMessageText(doc)) push(doc.text);
    for (const c of P.cmds) {
      tick(run);
      const w = c.words;
      const ni = commandIndex(w);
      for (let k = 0; k < Math.min(ni, w.length); k++) if (ASSIGNMENT_RE.test(w[k])) push(w[k].slice(w[k].indexOf('=') + 1));
      for (const a of c.array) push(a);
      for (const h of c.herestr) push(h);
      if (ni >= w.length) continue;
      const name = w[ni];
      if (name === 'set') {
        // "set -euf -o pipefail" sets options; what follows them, or "--",
        // becomes "$1", "$2", …
        let k = ni + 1;
        // "-o name" takes a value, but not one that starts with "-" or "+"
        while (k < w.length && /^[-+]./.test(w[k]) && w[k] !== '--') k += /^[-+]o$/.test(w[k]) && w[k + 1] !== undefined && !/^[-+]/.test(w[k + 1]) ? 2 : 1;
        if (w[k] === '--' || w[k] === '-') k += 1;
        for (const a of w.slice(k)) push(a);
      } else if (defined.has(name)) for (const a of w.slice(ni + 1)) push(a);
      else if (name === 'for' || name === 'select') for (const a of w.slice(w.indexOf('in') + 1 || w.length)) push(a);
      else if (name === 'echo' || name === 'printf') for (const t of printedBy(c)) push(t);
      else if (DECLARATIONS.has(name) || name === 'alias') {
        for (const a of w.slice(ni + 1)) if (a.includes('=')) push(a.slice(a.indexOf('=') + 1));
      }
    }
  }
  run.dataTok = out;
  run.dataTokAt = run.parses.length;
  return out;
}

// Functions and aliases the line defines.
function definedNames(run) {
  // candidates from the text, kept only when a parsed command defines them:
  // "f() …" parses to a command that is just "f", "function f …" to one that
  // starts "function f", "alias f=…" to alias with "f=…". Text in a quoted
  // message or a heredoc defines nothing.
  const d = run.defs || (run.defs = { fn: new Set(), alias: new Set(), names: new Set(), done: 0 });
  if (d.done === 0 && !d.scanned) {
    d.scanned = true;
    const re = /(?:^|[\s;&|(){}])(?:function[ \t]+([A-Za-z_][\w.:-]*)|([A-Za-z_][\w.:-]*)[ \t]*\([ \t]*\))/g;
    let m;
    while ((m = re.exec(run.command))) d.fn.add(m[1] || m[2]);
    const al = /(?:^|[\s;&|(){}])alias[ \t]+(?:-p[ \t]+)?['"]?([^\s='"]+)=/g;
    while ((m = al.exec(run.command))) d.alias.add(m[1]);
  }
  if (!d.fn.size && !d.alias.size) return d.names;
  while (d.done < run.parses.length) {
    const P = run.parses[d.done++];
    for (const c of P.cmds) {
      tick(run);
      const w = c.words;
      // past "then", "do", "{", "!" …: "if x; then f() { …; }; fi"
      let i = 0;
      while (i < w.length && (KEYWORD_PREFIXES.has(w[i]) || w[i] === 'function')) i += 1;
      if (i < w.length && d.fn.has(w[i]) && (i === w.length - 1 || w[i - 1] === 'function')) d.names.add(w[i]);
      const ni = commandIndex(w);
      if (w[ni] === 'alias') {
        for (const a of w.slice(ni + 1)) {
          const n = a.split('=')[0];
          if (a.includes('=') && d.alias.has(n)) d.names.add(n);
        }
      }
    }
  }
  return d.names;
}

// What a forced pathspec may reach besides what it names.
function forcedReach(arg, run) {
  if (hasExpansion(arg)) return null;            // filled in at run time: judged as such
  for (const form of pathspecForms(arg)) {
    const p = form.replace(/^(?:\.\/)+/, '').replace(/\/+$/, '');
    if (p === '' || /^\.\.?(?:\/\.\.?)*$/.test(p)) return '(a forced add of the whole tree: ' + arg + ')';
    if (PROTECTED_ANCESTORS.has(p)) return '(a forced add of a directory above a protected path: ' + arg + ')';
    if (globMayMatchProtected(p)) return '(a forced add of a glob that can match a protected path: ' + arg + ')';
    const under = directoryMayHoldProtected(p, run);
    if (under) return under;
  }
  return null;
}

// git matches a pathspec glob across "/" and against dot files.
function globMayMatchProtected(p) {
  if (!/[*?[]/.test(p)) return false;
  // Runs of "*" are one "*"; past a few wildcards the answer is taken to be
  // yes rather than computed (a regular expression with many ".*" can take
  // exponential time).
  p = p.replace(/\*+/g, '*');
  if ((p.match(/[*?[]/g) || []).length > 8) return true;
  let re = '';
  for (let k = 0; k < p.length; k++) {
    const ch = p[k];
    if (ch === '*') re += '.*';
    else if (ch === '?') re += '.';
    else if (ch === '[') {
      const e = p.indexOf(']', k + 2);
      if (e < 0) { re += '\\['; continue; }
      re += '[' + p.slice(k + 1, e).replace(/^!/, '^').replace(/\\/g, '\\\\') + ']';
      k = e;
    } else re += ch.replace(/[.+^$${}()|\\/]/g, '\\$&');
  }
  let rx;
  try { rx = new RegExp('^(?:' + re + ')(?:/.*)?$'); } catch { return true; }
  return PROTECTED_SAMPLES.some(x => rx.test(x));
}

// A directory under the command's starting directory that holds a protected
// path. When the line changes directory, a pathspec that may be a directory
// is not looked up and counts as one that does.
function directoryMayHoldProtected(p, run) {
  const roots = dirRoots(run);
  const mayBeADirectory = !/\.[A-Za-z0-9]+$/.test(baseName(p));
  if (roots.unknown) {
    // the directory is not known: the path may be inside a protected one
    return mayBeADirectory
      ? '(a forced add of what may be a directory, after a change of directory: ' + p + ')'
      : '(a forced add after a change to a directory not known until run time: ' + p + ')';
  }
  // each forced path is looked up from every directory the line may be in:
  // past REACH_LIMIT lookups the answer is a refusal, not a slow search
  run.reachWork = (run.reachWork || 0) + roots.list.length;
  if (run.reachWork > REACH_LIMIT) return '(a forced add with too many paths and directories to check)';
  let missing = true;
  for (const root of roots.list) {
    const hit = directoryUnder(root, p, run);
    if (hit === MISSING) continue;
    missing = false;
    if (hit) return hit;
  }
  // Not there yet: a line that makes files may make it, with a protected
  // path inside ("mkdir d && cp .env d/ && git add -f d").
  if (missing && mayBeADirectory && lineCreatesFiles(run)) {
    return '(a forced add of a path that is not there yet, on a line that creates files: ' + p + ')';
  }
  return null;
}

const CREATORS = new Set(['mkdir', 'cp', 'mv', 'ln', 'rsync', 'tar', 'unzip', 'install', 'touch', 'tee', 'dd', 'curl', 'wget', 'scp', 'cpio', '7z', 'bsdtar']);
const TREE_CHANGING_GIT = new Set(['checkout', 'restore', 'clone', 'worktree', 'stash', 'switch', 'read-tree', 'checkout-index', 'archive', 'pull', 'merge', 'am', 'apply', 'cherry-pick', 'reset']);

// The line makes or copies files with commands this hook knows (not with
// the programs a build runs).
function lineCreatesFiles(run) {
  const st = run.creates || (run.creates = { done: 0, yes: false });
  while (!st.yes && st.done < run.parses.length) {
    const P = run.parses[st.done++];
    for (const c of P.cmds) {
      tick(run);
      const w = c.words;
      const ni = commandIndex(w);
      if (filesWrittenBy(c).some(f => !/^\/dev\//.test(f))) { st.yes = true; break; }
      if (ni >= w.length) continue;
      if (CREATORS.has(baseName(w[ni]))) { st.yes = true; break; }
      if (isGitWord(w[ni])) {
        let j = ni + 1;
        while (j < w.length && w[j].startsWith('-')) j += GIT_OPTIONS_WITH_VALUE.has(w[j]) ? 2 : 1;
        if (TREE_CHANGING_GIT.has(w[j])) { st.yes = true; break; }
      }
    }
  }
  return st.yes;
}

// The directories a pathspec can be relative to: the shell's (from the hook
// input), the hook's own, and every literal target of cd, pushd, git -C and
// --work-tree on the line, in the order the commands come. A target that is
// not literal ("cd \"$d\"", "cd -", popd) makes the directory unknown.
// Read from the commands of the line, not from its text.
function cdPathInPlay(run) {
  if (run.cdpath === undefined) run.cdpath = !!process.env.CDPATH || run.command.includes('CDPATH');
  return run.cdpath;
}

function dirRoots(run) {
  const r = run.roots || (run.roots = { list: [run.cwd, process.cwd()], has: new Set([run.cwd, process.cwd()]), unknown: false, done: 0, cur: run.cwd, prot: null });
  const add = (p) => { if (!r.has.has(p)) { r.has.add(p); r.list.push(p); } };
  const literal = (t) => !hasExpansion(t) && !/[*?[\]{}~]/.test(t) && !t.startsWith('-');
  while (r.done < run.parses.length) {
    const P = run.parses[r.done++];
    for (const c of P.cmds) {
      tick(run);
      const w = c.words;
      const ni = commandIndex(w);
      if (ni >= w.length) continue;
      const name = w[ni];
      // "env -C dir cmd", "env --chdir=dir cmd": the command runs in dir
      for (let k = 0; k < ni; k++) {
        if (baseName(w[k]) !== 'env') continue;
        for (let j = k + 1; j < ni && w[j].startsWith('-'); j++) {
          let val = null;
          if (w[j] === '-C' || w[j] === '--chdir') val = w[j + 1];
          else if (w[j].startsWith('--chdir=')) val = w[j].slice(8);
          else if (/^-[^-]*C./.test(w[j])) val = w[j].slice(w[j].indexOf('C') + 1);
          if (val === null) continue;
          if (val === undefined || !literal(val)) r.unknown = true;
          else { add(path.resolve(r.cur, val)); if (!r.prot && isProtectedPath(val)) r.prot = val; }
        }
        // the same options as the wrapper table reads them
        for (const val of wrapperSkip(w, k, WRAPPER_SPECS.env).dirs) {
          if (val === undefined || !literal(val)) r.unknown = true;
          else { add(path.resolve(r.cur, val)); if (!r.prot && isProtectedPath(val)) r.prot = val; }
        }
      }
      // after popd the directory is not known (DIRSTACK can be rewritten)
      if (name === 'popd') { r.unknown = true; continue; }
      if (name === 'cd' || name === 'pushd') {
        let k = ni + 1;
        while (k < w.length && /^-[LPe@]+$/.test(w[k])) k += 1;
        if (w[k] === '--') k += 1;
        const t = w[k];
        // "pushd" alone swaps, "pushd +1" rotates the stack: not known here
        if (name === 'pushd' && (t === undefined || /^[+-]/.test(t))) { r.unknown = true; continue; }
        if (t === undefined) { r.cur = os.homedir(); add(r.cur); continue; }
        if (!literal(t)) { r.unknown = true; continue; }
        if (!r.prot && isProtectedPath(t)) r.prot = t;
        // with CDPATH set, "cd sub" may land in any directory CDPATH names
        if (cdPathInPlay(run) && !/^(?:\/|\.\.?(?:\/|$))/.test(t)) { r.unknown = true; continue; }
        // a directory longer than PATH_MAX cannot be entered: cd fails, and
        // where the shell is then is not known (subshells nest the guess)
        const next = path.resolve(r.cur, t);
        if (next.length > PATH_MAX) r.unknown = true;
        else { r.cur = next; add(r.cur); }
        add(path.resolve(run.cwd, t));
        continue;
      }
      if (isGitWord(name)) {
        for (let k = ni + 1; k < w.length && w[k].startsWith('-'); k++) {
          let val = null;
          if (w[k] === '-C' || w[k] === '--work-tree' || w[k] === '--git-dir') { val = w[k + 1]; k += 1; }
          else {
            const m = /^--(?:work-tree|git-dir)=([\s\S]*)$/.exec(w[k]);
            if (m) val = m[1];
            else if (GIT_OPTIONS_WITH_VALUE.has(w[k])) k += 1;
          }
          if (val === null || val === undefined) continue;
          if (!literal(val)) r.unknown = true;
          else add(path.resolve(r.cur, val));
        }
      }
    }
  }
  return r;
}

const MISSING = Symbol('missing');
const REACH_LIMIT = 20000;
const PATH_MAX = 4096;

function directoryUnder(root, p, run) {
  let st;
  // not there from here (without an exception per missing path: they are slow)
  try { st = fs.statSync(path.resolve(root, p), { throwIfNoEntry: false }); } catch { return MISSING; }
  if (!st) return MISSING;
  if (!st.isDirectory()) return null;
  let seen = 0;
  const stack = [p];
  while (stack.length) {
    const d = stack.pop();
    let entries;
    try { entries = fs.readdirSync(path.resolve(root, d), { withFileTypes: true }); } catch { continue; }
    for (const e of entries) {
      tick(run);
      seen += 1;
      if (seen > WALK_LIMIT || Date.now() > run.deadline - 500) return '(a forced add of a directory too large to check: ' + p + ')';
      const rel = d + '/' + e.name;
      if (isProtectedPath(rel)) return rel;
      if (e.isDirectory() && e.name !== '.git') stack.push(rel);
    }
  }
  return null;
}

// The same for git commit, where an option can stand: "$@", "$OPTS". The
// value of -m or -F is not such a place.
function hasOptionFilledInAtRunTime(words, from) {
  for (let k = from; k < words.length; k++) {
    const w = words[k];
    if (w === '--') return false;
    if (COMMIT_LONG_VALUE_NEXT.has(w)) { k += 1; continue; }
    if (/^-[A-Za-z]+$/.test(w)) {
      // in a cluster, the first letter that takes a value ends the flags; when
      // it is the last letter, its value is the next word
      for (let q = 1; q < w.length; q++) {
        if (!COMMIT_SHORT_WITH_VALUE.includes(w[q])) continue;
        if (q === w.length - 1 && COMMIT_SHORT_VALUE_NEXT.includes(w[q])) k += 1;
        break;
      }
      continue;
    }
    if (/^-{0,2}\$/.test(w)) return true;
  }
  return false;
}

// Every word of the whole command line with nothing about its form trusted.
function lineTokens(run) {
  if (!run.tokens) {
    run.tokens = run.command.replace(/\\\n/g, '').replace(/["'\\]/g, '').split(/[\s;&|(){}<>$`=,:]+/).filter(Boolean);
  }
  return run.tokens;
}

function flagStagesAll(arg) {
  if (arg === '--all') return true;
  if (!/^-[A-Za-z]+$/.test(arg)) return false;
  for (const ch of arg.slice(1)) {
    if (ch === 'a') return true;
    if (COMMIT_SHORT_WITH_VALUE.includes(ch)) return false;
  }
  return false;
}

function pushTokens(text, out) {
  for (const tok of text.split(/\s+/)) {
    if (tok) out.push(tok.replace(/^["']|["']$/g, ''));
  }
}

// What belongs to a command besides its argv: its redirection targets, its
// here-string and heredoc text, its unparsed text, and the same of every
// command substituted into it, with that command's words when "everyWord"
// (otherwise only the words echo and printf print). The first token for which
// test() holds. Each command is visited once per key, so nested substitutions
// cost linear time, not quadratic.
function firstBelow(root, key, test, everyWord) {
  if (root[key] !== undefined) return root[key];
  const order = [];
  const stack = [root];
  while (stack.length) {
    const c = stack.pop();
    if (c[key] !== undefined) continue;
    order.push(c);
    for (const sub of c.subs) {
      if (sub[key] === undefined) stack.push(sub);
    }
  }
  for (let k = order.length - 1; k >= 0; k--) {
    const c = order[k];
    if (c[key] !== undefined) continue;
    const own = [...c.redirs];
    for (const w of c.herestr) pushTokens(w, own);
    for (const doc of c.docs) pushTokens(doc.text, own);
    for (const text of c.loose) pushTokens(text, own);
    let hit = own.find(test) || null;
    for (let q = 0; !hit && q < c.subs.length; q++) {
      const sub = c.subs[q];
      if (everyWord || isPrinter(sub)) hit = sub.words.slice(commandIndex(sub.words) + 1).find(test) || null;
      if (!hit) hit = sub[key];
    }
    c[key] = hit || null;
  }
  return root[key];
}

function isPrinter(cmd) {
  const name = cmd.words[commandIndex(cmd.words)];
  return name === 'echo' || name === 'printf';
}

// ─── Text run as a script ────────────────────────────────────────────────────

// The script a shell at words[i] runs: { script, at } for "-c <script>", or
// { script: null, file } for a script file (null: standard input).
function shellScript(words, i) {
  let sawC = false;
  for (let k = i + 1; k < words.length; k++) {
    const w = words[k];
    if (w === '--') {
      if (sawC) return { script: words[k + 1] === undefined ? '' : words[k + 1], at: k + 1 };
      return { script: null, file: words[k + 1] === undefined ? null : words[k + 1] };
    }
    if (/^-[A-Za-z]*c[A-Za-z]*$/.test(w)) { sawC = true; continue; }
    if (w === '-o' || w === '+o' || w === '-O' || w === '+O' || w === '--rcfile' || w === '--init-file') { k += 1; continue; }
    if (!sawC && /^-[A-Za-z]*s[A-Za-z]*$/.test(w)) return { script: null, file: null };
    if (w.startsWith('-') || w.startsWith('+')) continue;
    if (sawC) return { script: w, at: k };
    return { script: null, file: w };
  }
  return sawC ? { script: '', at: words.length } : { script: null, file: null };
}

// "$0", "$1", "$@" in a "sh -c" script stand for the words after it.
function withPositional(script, ops) {
  const sq = (x) => "'" + x.replace(/'/g, "'\\''") + "'";
  const refs = (script.match(/\$[@*0-9]|\$\{[@*0-9]\}/g) || []).length;
  const size = ops.reduce((n, o) => n + o.length + 3, 0);
  // Filling in every reference could take more memory than the hook has: the
  // words then follow the script once instead.
  if (refs * size > 200000) return script + ' ' + ops.map(sq).join(' ');
  return script
    .replace(/"\$[@*]"|\$[@*]|"\$\{[@*]\}"|\$\{[@*]\}/g, () => ops.slice(1).map(sq).join(' '))
    .replace(/"\$\{?(\d)\}?"|\$\{?(\d)\}?/g, (m, a, b) => sq(ops[Number(a !== undefined ? a : b)] || ''));
}

// "sh -c <script>", "sh <<< <script>", "source", "eval <words>": the argument
// is a command line, and so is heredoc text substituted into the command. Of
// a command that hands a string to a shell, a word that mentions git or an
// expansion is read as one too ("flock l -c '…'", "ssh h '…'",
// "git rebase -x '…'").
function scriptsGivenToAShell(cmd) {
  const words = cmd.words;
  const ni = commandIndex(words);
  const out = [];
  // Every word that may be one of these counts, not only the first: in
  // "find . -exec sh -c '…'" the "." is a path and sh comes later.
  let taking = false;
  let shells = 0;
  let evaled = false;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w === 'eval' && !evaled) {
      out.push(words.slice(i + 1).join(' '));        // holds any later eval too
      taking = evaled = true;
    } else if (w === 'source' || w === '.') {
      taking = true;
    } else if (SHELL_NAMES.has(baseName(w)) || (i === ni && hasExpansion(baseName(w)))) {
      taking = true;
      shells += 1;
      if (shells > 16) { out.push(words.slice(i).join(' ')); break; }
      const s = shellScript(words, i);
      if (s.script !== null) {
        out.push(s.script);
        const ops = words.slice(s.at + 1, s.at + 11);
        if (ops.length) out.push(withPositional(s.script, ops));
        for (const op of ops) if (/\s/.test(op)) out.push(op);
      }
    }
  }
  if (taking) {
    for (const h of cmd.herestr) out.push(h);
    for (const doc of substitutedDocs(cmd)) out.push(...scriptsIn(doc));
  }
  for (let k = 0; k < words.length; k++) {
    if (baseName(words[k]) !== 'env') continue;
    for (let m = k + 1; m < words.length; m++) {
      const s = /^(?:-S|--split-string)(?:=?)([\s\S]*)$/.exec(words[m]);
      if (!s) continue;
      out.push((s[1] || words[m + 1] || '') + ' ' + words.slice(m + (s[1] ? 1 : 2)).join(' '));
    }
    // the same, as the wrapper table reads env -S (in a cluster, abbreviated)
    for (const sp of wrapperSkip(words, k, WRAPPER_SPECS.env).splits) out.push(sp.value + ' ' + words.slice(sp.next).join(' '));
  }
  if (runsAStringItIsGiven(cmd)) {
    for (const w of words) {
      if (/\s/.test(w) && /git|\$/.test(w)) out.push(w);
    }
  }
  return out;
}

function runsAStringItIsGiven(cmd) {
  let git = false;
  for (const w of cmd.words) {
    if (STRING_RUNNERS.has(baseName(w))) return true;
    if (git && GIT_STRING_SUBCOMMANDS.has(w)) return true;
    if (isGitWord(w)) git = true;
  }
  return false;
}

// The code given to an interpreter on its command line ("node -e '…'",
// "python3 -c '…'"). It is not shell, so it is read the way the pre-revision
// matcher read everything (conservativeScan).
function interpreterCode(cmd) {
  const words = cmd.words;
  const out = [];
  for (let i = 0; i < words.length; i++) {
    if (!INTERPRETERS.test(baseName(words[i]))) continue;
    if (/awk$/.test(baseName(words[i]))) {
      // the program is the first operand, unless -f names a file
      let k = i + 1;
      while (k < words.length && words[k].startsWith('-') && words[k] !== '--') k += /^-[Fvf]$/.test(words[k]) ? 2 : 1;
      if (words[k] === '--') k += 1;
      if (k < words.length) out.push(words[k]);
      continue;
    }
    for (let k = i + 1; k < words.length; k++) {
      const w = words[k];
      if (/^(?:-[A-Za-z]*[ecpErR]|--eval|--print|--command)$/.test(w) && k + 1 < words.length) { out.push(words[k + 1]); k += 1; continue; }
      const eq = /^--(?:eval|print|command)=([\s\S]*)$/.exec(w);
      if (eq) out.push(eq[1]);
    }
  }
  return out;
}

// A command that runs text arriving as data: a shell reading standard input
// or a <( ) file, a "sh -c" script or eval made of expansions, source of
// standard input, a command named by an expansion.
function runsDataAsScript(cmd, run) {
  const words = cmd.words;
  const ni = commandIndex(words);
  if (ni >= words.length) return false;
  if (hasExpansion(baseName(words[ni]))) return true;
  // a file the line writes, run by a shell, source, make or an interpreter
  if (run && linesRunAWrittenFile(run)) return true;
  // sort hands its data to the program it compresses with
  for (let k = ni; k < words.length; k++) {
    const m = /^--compress-program(?:=([\s\S]*))?$/.exec(words[k]);
    if (m) {
      const prog = m[1] !== undefined ? m[1] : words[k + 1] || '';
      if (SHELL_NAMES.has(baseName(prog)) || hasExpansion(prog) || INTERPRETERS.test(baseName(prog))) return true;
    }
  }
  let shells = 0;
  for (let i = ni; i < words.length; i++) {
    const w = words[i];
    if (w === 'eval') {
      if (words.slice(i + 1).some(hasExpansion)) return true;
      break;                                          // a later eval is one of these words
    }
    if (w === 'source' || w === '.') {
      const op = words[i + 1];
      if (op === undefined || STDIN_SCRIPT_RE.test(op) || hasExpansion(op)) return true;
      continue;
    }
    if (SHELL_NAMES.has(baseName(w))) {
      shells += 1;
      if (shells > 16) return true;
      const s = shellScript(words, i);
      if (s.script !== null ? (hasExpansion(s.script) || s.script.includes('{}'))
        : (s.file === null || STDIN_SCRIPT_RE.test(s.file) || hasExpansion(s.file))) return true;
    }
  }
  return false;
}

// When the line has such a command, what the commands before it print, the
// here-strings before it, and every assignment value can be its script.
function scriptsFedFromData(P, depth, run) {
  let last = -1;
  for (const c of P.cmds) {
    if (c.seq > last && runsDataAsScript(c, run)) last = c.seq;
  }
  if (last < 0) return null;
  const texts = [];
  for (const c of P.cmds) {
    tick(run);
    if (c.seq < last) {
      texts.push(...printedBy(c));
      for (const h of c.herestr) texts.push(h);
    }
    const ni = commandIndex(c.words);
    const declares = ['export', 'local', 'declare', 'typeset', 'readonly'].includes(c.words[ni]);
    c.words.forEach((w, k) => {
      if ((k < ni || declares) && ASSIGNMENT_RE.test(w)) {
        const value = w.slice(w.indexOf('=') + 1);
        if (/\s/.test(value)) texts.push(value);
      }
    });
    if (c.array.length) texts.push(c.array.join(' '));
  }
  return scanScripts(texts, depth, run);
}

// What echo or printf prints of the words it is given.
function printedBy(cmd) {
  const words = cmd.words;
  const ni = commandIndex(words);
  const name = words[ni];
  if (name === 'echo') {
    let k = ni + 1;
    let escapes = false;
    while (k < words.length && /^-[neE]+$/.test(words[k])) { if (words[k].includes('e')) escapes = true; k += 1; }
    const text = words.slice(k).join(' ');
    return escapes ? [text, decodeEscapes(text, 'echo')] : [text];
  }
  if (name === 'printf') {
    let k = ni + 1;
    if (words[k] === '-v') k += 2;
    if (words[k] === '--') k += 1;
    const args = words.slice(k);
    return args.length ? [printfOutput(args), args.join(' ')] : [];
  }
  return [];
}

function printfOutput(args) {
  const fmt = args[0];
  let rest = args.slice(1);
  let out = '';
  for (let round = 0; round < 100; round++) {
    let used = 0;
    out += decodeEscapes(fmt.replace(/%(?:%|[-+ #0]*\d*(?:\.\d+)?[a-zA-Z])/g, (m) => {
      if (m === '%%') return '%';
      const a = rest[used];
      used += 1;
      return a === undefined ? '' : (m.endsWith('b') ? decodeEscapes(a, 'echo') : a);
    }));
    rest = rest.slice(used);
    if (!used || !rest.length) break;
  }
  return out;
}

// For text that could not be read exactly: the pre-revision matcher, applied
// to every git word and with nothing about the form trusted. Line
// continuations are joined, redirections taken out ("git 2>&1 add" is
// "git add"), separators read as spaces, and every word after a staging
// subcommand counts as its argument. The words are cut twice, once with
// quoted spans kept whole and once with the quote marks ignored, so that a
// command inside quotes is seen too.
const REDIRECTION_RE = /(?<![0-9])[0-9]*(?:<<<|<<-?|<>|>>|>\||[<>]&|&>>?|[<>])(?!\()[ \t]*[^\s;&|()<>]*/g;

function conservativeScan(text, why) {
  const joined = text.replace(/\\\n/g, '');
  const blind = joined.replace(/["'\\]/g, '').replace(REDIRECTION_RE, ' ').split(/[\s;&|(){}$`]+/).filter(Boolean);
  const spans = (joined.replace(REDIRECTION_RE, ' ').replace(/[;&|()`\n]+/g, ' ').match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [])
    .map(t => t.replace(/["'\\]/g, '').replace(/^[{$]+/, '')).filter(Boolean);
  const hit = stagingAmong(blind) || stagingAmong(spans);
  return hit ? { block: true, matchedPath: hit, conservative: why } : null;
}

function stagingAmong(tokens) {
  let addFrom = -1;
  let commitFrom = -1;
  for (let i = 0; i < tokens.length; i++) {
    if (!isGitWord(tokens[i])) continue;
    // Options, and a word after an option that may be its value, are passed
    // over, so that neither reading of "-c x" hides the subcommand.
    let j = i + 1;
    let afterOption = false;
    while (j < tokens.length) {
      const t = tokens[j];
      if (t === 'add' || t === 'stage' || t === 'commit' || isGitWord(t)) break;
      if (t.startsWith('-')) { afterOption = true; j += 1; continue; }
      if (!afterOption) break;
      afterOption = false; j += 1;
    }
    if (j >= tokens.length) continue;
    if ((tokens[j] === 'add' || tokens[j] === 'stage') && addFrom < 0) addFrom = j + 1;
    else if (tokens[j] === 'commit' && commitFrom < 0) commitFrom = j + 1;
  }
  if (addFrom >= 0) {
    for (let k = addFrom; k < tokens.length; k++) {
      if (!tokens[k].startsWith('-') && isProtectedPath(tokens[k])) return tokens[k];
    }
    // What a forced add would reach cannot be told here.
    if (tokens.slice(addFrom).some(isForceFlag)) return '(a forced add in text that could not be read exactly)';
  }
  if (commitFrom >= 0) {
    for (let k = commitFrom; k < tokens.length; k++) {
      if (flagStagesAll(tokens[k])) return COMMIT_ALL;
    }
  }
  return null;
}

function formatBlockMessage(matchedPath, command, decision) {
  const cmdExcerpt = command.length > 100 ? command.slice(0, 97) + '...' : command;
  const lines = [
    `[git-add-blocker] BLOCKED: git add of protected path`,
    `  Path:     ${matchedPath}`,
    `  Command:  ${cmdExcerpt}`,
    `  Reason:   gitignored-stage`,
  ];
  if (decision && decision.conservative) {
    lines.push(`  Scan:     conservative, the command line could not be parsed (${decision.conservative}); every later word counted as an argument`);
  } else if (decision && decision.floor) {
    lines.push('  Scan:     the line was not read plainly enough to vouch for, so the previous rule applied: the first git word, with every later word as its argument');
  } else if (decision && decision.filled) {
    lines.push('  Scan:     an argument of the staging command is filled in at run time, so every word of the line counted');
  }
  lines.push(
    `  Override: SC_FORCE_ADD=1 <command> (use only if you understand the implication)`,
    `  See:      ${SPEC_REF}`,
  );
  return lines.join('\n');
}

function logDecision(decision, command, override = null, matchedPath = null) {
  try {
    const logDir = '.claude/hooks/.log';
    fs.mkdirSync(logDir, { recursive: true });
    const entry = {
      timestamp: new Date().toISOString(),
      hook: 'git-add-blocker',
      decision,
      command_excerpt: command ? String(command).slice(0, 100) : null,
      override,
      matched_path: matchedPath,
    };
    fs.appendFileSync(path.join(logDir, 'git-add-blocker.jsonl'), JSON.stringify(entry) + '\n');
  } catch {
    // Logging failures must never break the hook
  }
}

// The watchdog's worker: judge the line and report.
if (!isMainThread) {
  let decision;
  try {
    decision = evaluateGitCommand(workerData.command, { cwd: workerData.cwd });
  } catch (err) {
    decision = { error: err && err.message ? err.message : String(err) };
  }
  parentPort.postMessage(decision);
}
