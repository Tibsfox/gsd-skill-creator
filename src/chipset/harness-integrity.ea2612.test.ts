/**
 * a04-cartridge-chipset-2: checkHookFailureBehavior must not claim a PreToolUse hook
 * blocks on failure unless its onFailure field is "block".
 *
 * Spec (Claude Code hooks reference): on an exit code other than 0 or 2, a failure to
 * start, or a timeout, the action proceeds unless the hook's onFailure field is set to
 * "block". A hook with no onFailure therefore fails open on crash or timeout.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { checkHookFailureBehavior } from './harness-integrity.js';

function settingsWith(hook: Record<string, unknown>): unknown {
  return {
    hooks: {
      PreToolUse: [
        {
          matcher: 'Bash',
          hooks: [{ type: 'command', command: 'node .claude/hooks/validate-commit.cjs', timeout: 5, ...hook }],
        },
      ],
    },
  };
}

describe('checkHookFailureBehavior reads onFailure (a04-cartridge-chipset-2)', () => {
  let tmpRoot: string;
  let claudeDir: string;
  let savedEnv: string | undefined;

  beforeEach(() => {
    savedEnv = process.env.HARNESS_CLAUDE_DIR;
    tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'hi-ea2612-'));
    claudeDir = path.join(tmpRoot, '.claude');
    fs.mkdirSync(claudeDir, { recursive: true });
    process.env.HARNESS_CLAUDE_DIR = claudeDir;
  });

  afterEach(() => {
    if (savedEnv === undefined) delete process.env.HARNESS_CLAUDE_DIR;
    else process.env.HARNESS_CLAUDE_DIR = savedEnv;
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  function run(hook: Record<string, unknown>) {
    fs.writeFileSync(path.join(claudeDir, 'settings.json'), JSON.stringify(settingsWith(hook)), 'utf8');
    const results = checkHookFailureBehavior().filter((r) => r.name.startsWith('hook-failure:PreToolUse'));
    expect(results.length).toBeGreaterThan(0);
    return {
      passed: results.every((r) => r.passed),
      message: results.map((r) => r.message).join('\n'),
    };
  }

  it('a hook without onFailure is reported as failing open, not as blocking', () => {
    const result = run({});
    expect(result.message).not.toMatch(/will block on failure/i);
    expect(result.message).toMatch(/fails?[- ]open/i);
  });

  it('a hook with onFailure "block" is reported as blocking', () => {
    const result = run({ onFailure: 'block' });
    expect(result.passed).toBe(true);
    expect(result.message).toMatch(/block/i);
    expect(result.message).not.toMatch(/fails?[- ]open/i);
  });

  it('the two configurations produce different messages', () => {
    const unset = run({}).message;
    const blocking = run({ onFailure: 'block' }).message;
    expect(unset).not.toBe(blocking);
  });
});
