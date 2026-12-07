#!/usr/bin/env node
// gsd-hook-version: 1.0.0
// GSD Config Guard — PreToolUse hook
// Hard-blocks Write/Edit/MultiEdit operations targeting a Claude Code
// settings file: .claude/settings.json or .claude/settings.local.json, and
// settings.json / settings.local.json directly under CLAUDE_CONFIG_DIR. The
// path is normalised (./, //, /./, .., backslashes, symlinked parents) and
// resolved against the payload cwd before it is compared.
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
const path = require('path');

const SETTINGS_FILES = ['settings.json', 'settings.local.json'];

// Return the settings file name a path targets, or null. Matches the relative
// form ('.claude/settings.json') and any path ending in '/.claude/<file>',
// after normalising separators and resolving against the payload cwd, plus
// <file> directly under CLAUDE_CONFIG_DIR.
function targetsProtectedConfig(filePath, cwd) {
  if (!filePath || typeof filePath !== 'string') return null;
  const slashed = filePath.replace(/\\/g, '/');
  const base = typeof cwd === 'string' && cwd ? cwd : process.cwd();
  const abs = path.resolve(base, slashed);
  let real = abs;
  try { real = path.join(fs.realpathSync(path.dirname(abs)), path.basename(abs)); } catch { /* parent missing */ }
  const forms = [path.posix.normalize(slashed), abs, real];
  for (const name of SETTINGS_FILES) {
    for (const f of forms) {
      if (f === '.claude/' + name || f.endsWith('/.claude/' + name)) return name;
    }
    if (process.env.CLAUDE_CONFIG_DIR) {
      const target = path.join(path.resolve(process.env.CLAUDE_CONFIG_DIR), name);
      if (abs === target || real === target) return name;
    }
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
