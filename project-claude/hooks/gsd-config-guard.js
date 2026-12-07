#!/usr/bin/env node
// gsd-hook-version: 1.0.0
// GSD Config Guard — PreToolUse hook
// Hard-blocks Write/Edit/MultiEdit operations targeting a Claude Code
// settings file: settings.json or settings.local.json in the project's
// .claude ($CLAUDE_PROJECT_DIR, else the payload cwd), in HOME/.claude, and
// directly under CLAUDE_CONFIG_DIR. The path is normalised (./, //, /./, ..,
// backslashes, symlinks) and resolved against the payload cwd before it is
// compared; on darwin and win32 the comparison ignores case. A settings file
// under any other .claude directory (a scratch fixture) is not protected.
//
// Scope: this hook judges the file tools only (its matcher is
// Write|Edit|MultiEdit). Bash writes to the same settings files are refused by
// self-mod-guard.js, which is registered on Bash and protects these files of
// the project and of the user. The two together keep settings immutable from
// the agent side.
//
// Why: OWASP config-overwrite attack. An agent that can rewrite its own
// settings.json can neutralize every other permission gate in the harness
// (including this hook itself), so settings.json must be immutable from
// the agent side. Any modification must come from the user directly or
// from a trusted install script (project-claude/install.cjs), which run
// outside the agent tool pipeline and therefore bypass PreToolUse hooks.
//
// Triggers on: Write, Edit, MultiEdit tool calls.
// Action: Block via exit code 2 + stderr (Claude Code's PreToolUse denial
// contract — the stderr text is surfaced to the model as the reason the
// tool call was rejected).
//
// Rationale for a dedicated hook: gsd-prompt-guard.js is an upstream-managed
// artifact installed by gsd-pi and cannot be relied on to protect project-
// specific paths. This hook is tracked in project-claude/hooks/ so the
// protection travels with the repo and passes checkConfigImmutability in
// src/chipset/harness-integrity.ts.

const fs = require('fs');
const os = require('os');
const path = require('path');

const SETTINGS_FILES = ['settings.json', 'settings.local.json'];

// Path semantics of the host. darwin and win32 filesystems are case-insensitive
// by default; win32 also takes backslash separators, drive letters and the MSYS
// /c/ form. Elsewhere a backslash in a file_path is read as a separator too.
const WIN = process.platform === 'win32';
const FOLD = WIN || process.platform === 'darwin';
const pp = WIN ? path.win32 : path.posix;

function msysPath(t) {
  if (!WIN) return t;
  const m = /^\/(?:cygdrive\/)?([A-Za-z])(?=\/|$)/.exec(t);
  return m ? m[1] + ':' + (t.slice(m[0].length) || '/') : t;
}

// One comparable key per path: separators unified, case folded where the
// filesystem ignores case.
function pathKey(p) {
  const s = p.split(/[\\/]+/).filter(Boolean).join('/');
  return FOLD ? s.toLowerCase() : s;
}

// Resolve symlinks on the longest existing prefix of an absolute path.
function realForm(p) {
  let cur = p;
  const rest = [];
  for (let k = 0; k < 4096; k++) {
    try {
      return pp.join(fs.realpathSync(cur), ...rest);
    } catch {
      const parent = pp.dirname(cur);
      if (parent === cur) return p;
      rest.unshift(pp.basename(cur));
      cur = parent;
    }
  }
  return p;
}

// The protected settings files: settings.json and settings.local.json in the
// project's .claude ($CLAUDE_PROJECT_DIR, else the payload cwd), in the user's
// (HOME/.claude) and directly under CLAUDE_CONFIG_DIR, each as written and
// with symlinks resolved. A .claude directory anywhere else (a scratch
// fixture, another checkout) is not ours, as in self-mod-guard.
function protectedTargets(cwd) {
  const base = pp.resolve(cwd || process.cwd());
  const dirs = [pp.join(pp.resolve(base, msysPath(process.env.CLAUDE_PROJECT_DIR || base)), '.claude')];
  if (process.env.HOME) dirs.push(pp.join(pp.resolve(base, msysPath(process.env.HOME)), '.claude'));
  try { dirs.push(pp.join(pp.resolve(os.homedir()), '.claude')); } catch { /* no home */ }
  if (process.env.CLAUDE_CONFIG_DIR) dirs.push(pp.resolve(base, msysPath(process.env.CLAUDE_CONFIG_DIR)));
  const out = new Map();
  for (const d of dirs) {
    for (const form of [d, realForm(d)]) {
      for (const name of SETTINGS_FILES) out.set(pathKey(pp.join(form, name)), name);
    }
  }
  return out;
}

// Return the settings file name a path targets, or null. The path is resolved
// against the payload cwd after normalising separators, then compared, as
// written and with symlinks resolved, with the protected settings files.
function targetsProtectedConfig(filePath, cwd) {
  if (!filePath || typeof filePath !== 'string') return null;
  const slashed = WIN ? filePath : filePath.replace(/\\/g, '/');
  const base = pp.resolve(typeof cwd === 'string' && cwd ? msysPath(cwd) : process.cwd());
  const abs = pp.resolve(base, msysPath(slashed));
  const targets = protectedTargets(base);
  for (const f of [abs, realForm(abs)]) {
    const name = targets.get(pathKey(f));
    if (name) return name;
  }
  return null;
}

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

// Refuse when the check cannot run: no input within 3 s, unreadable input, or an
// internal error. Exit 2 with the reason on stderr (the PreToolUse contract).
function failClosed(detail) {
  process.stderr.write(
    'BLOCKED by gsd-config-guard: the settings-file check could not run (' + detail + '), so the ' +
      'call is refused (fail-closed). Retry it; if this repeats, the hook registration or the ' +
      'harness payload is broken and the operator should look at it.\n',
  );
  process.exit(2);
}

let input = '';
const stdinTimeout = setTimeout(() => failClosed('no input from Claude Code within 3s'), 3000);
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  clearTimeout(stdinTimeout);
  let data;
  try {
    data = JSON.parse(input);
  } catch (err) {
    return failClosed('invalid JSON: ' + (err && err.message ? err.message : err));
  }
  const problem = unreadablePayload(data);
  if (problem) return failClosed(problem);

  try {
    const toolName = data.tool_name;

    // Only care about write-class tools
    if (toolName !== 'Write' && toolName !== 'Edit' && toolName !== 'MultiEdit') {
      process.exit(0);
    }

    const filePath = data.tool_input?.file_path || '';
    const settingsFile = targetsProtectedConfig(filePath, data.cwd);

    if (settingsFile) {
      process.stderr.write(
        'BLOCKED by gsd-config-guard: .claude/' + settingsFile + ' is immutable from the agent side. ' +
          'This file configures every hook and permission gate in the harness; overwriting it ' +
          'would bypass security controls (OWASP config-overwrite attack). If the user needs to ' +
          'change settings, they must edit the file directly or run a trusted install script.\n',
      );
      process.exit(2);
    }

    process.exit(0);
  } catch (err) {
    return failClosed('internal error: ' + (err && err.message ? err.message : err));
  }
});
