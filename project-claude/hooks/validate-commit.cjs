#!/usr/bin/env node
// validate-commit.js — PreToolUse hook: enforce Conventional Commits format
// Blocks git commit commands with non-conforming messages (exit 2).
// Allows conforming messages and all non-commit commands (exit 0).
// Refuses (exit 2) a payload it cannot read: empty stdin, invalid JSON, or a
// payload with no tool_name. On exit 2 the harness shows stderr as the reason,
// so every refusal writes its reason there.
'use strict';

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

function refuse(reason) {
  process.stderr.write(reason + '\n');
  console.log(JSON.stringify({ decision: 'block', reason }));
  process.exit(2);
}

function failClosed(detail) {
  refuse('[validate-commit] BLOCKED: the commit-message check could not read its input (' + detail +
    '), so the command is refused (fail-closed). Retry the command; if this repeats, the hook ' +
    'registration or the harness payload is broken and the operator should look at it.');
}

let input = '';
process.stdin.setEncoding('utf-8');
process.stdin.on('data', (chunk) => { input += chunk; });
process.stdin.on('end', () => {
  let data;
  try {
    data = JSON.parse(input);
  } catch (err) {
    return failClosed('invalid JSON: ' + (err && err.message ? err.message : err));
  }
  const problem = unreadablePayload(data);
  if (problem) return failClosed(problem);

  try {
    const cmd = (data.tool_input && data.tool_input.command) || '';

    // Only check git commit commands
    if (!/^git\s+commit/.test(cmd)) {
      process.exit(0);
    }

    // Extract message from -m flag.
    // Order matters: heredoc first, because the double-quoted pattern's
    // [^"]* will greedy-match the entire "$(cat <<'EOF'\n...\nEOF\n)" body
    // across newlines and capture the literal "$(cat <<'EOF'" as the subject.
    let msg = '';
    // Heredoc pattern: -m "$(cat <<'EOF'\n<body>\nEOF\n)"
    // Capture the full body so wave marker validation works on the real lines.
    const hd = cmd.match(/-m\s+"\$\(cat <<'EOF'\s*\n([\s\S]*?)\nEOF/);
    if (hd) msg = hd[1];
    // Double-quoted -m (no newlines — a real subject is a single line)
    if (!msg) {
      const dq = cmd.match(/-m\s+"([^"\n]*)"/);
      if (dq) msg = dq[1];
    }
    // Single-quoted -m
    if (!msg) {
      const sq = cmd.match(/-m\s+'([^'\n]*)'/);
      if (sq) msg = sq[1];
    }

    if (msg) {
      const subject = msg.split('\n')[0];
      const pattern = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore)(\(.+\))?: .{1,72}$/;
      if (!pattern.test(subject)) {
        refuse('Commit message must follow Conventional Commits: <type>(<scope>): <subject>. Valid types: feat, fix, docs, style, refactor, perf, test, build, ci, chore. Subject must be <=72 chars, lowercase, imperative mood, no trailing period.');
      }

      // Reject Co-Authored-By: Claude trailers per v1.49.621 policy.
      // Lesson 9 from v1.49.621 retrospective: operator policy is no AI attribution
      // in commit history. Hook-layer enforcement prevents recurrence of the
      // 14-commit force-push cleanup that was needed at v1.49.621 ship.
      if (/^Co-Authored-By:\s*Claude\b/im.test(msg)) {
        refuse('Commit messages may not include "Co-Authored-By: Claude ..." trailers (v1.49.621 policy). Strip the trailer and retry the commit. See lesson 9 in docs/release-notes/v1.49.621/chapter/03-retrospective.md.');
      }

      // Wave commit marker validation (warning only)
      const bodyLines = msg.split('\n').slice(1);
      const waveLines = bodyLines.filter((l) => /^Wave\s/.test(l));
      if (waveLines.length > 0) {
        let prevWave = 0;
        let formatOk = true;
        for (const line of waveLines) {
          const m = line.match(/^Wave (\d+): .+/);
          if (!m) {
            formatOk = false;
          } else {
            const num = parseInt(m[1], 10);
            if (num <= prevWave && prevWave > 0) formatOk = false;
            prevWave = num;
          }
        }
        if (!formatOk) {
          process.stderr.write('[WARNING] Wave commit markers should follow format: Wave <number>: <description> (numbers sequential)\n');
        }
      }
    }
  } catch (err) {
    // The check itself failed: refuse rather than let an unchecked commit through.
    return failClosed('internal error: ' + (err && err.message ? err.message : err));
  }

  process.exit(0);
});
