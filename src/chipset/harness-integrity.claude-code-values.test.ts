/**
 * a04-cartridge-chipset-6: two harness-integrity checks must key on the values
 * Claude Code actually uses.
 *
 * Spec (Claude Code subagent and hooks references):
 * - permissionMode values are default, acceptEdits, auto, dontAsk,
 *   bypassPermissions and plan; bypassPermissions is the bypass mode.
 * - Hook matchers are case-sensitive. "*", "" or an omitted matcher match every
 *   tool; a name or list of letters, digits, _, -, space, comma or | is an exact
 *   match; anything else is an unanchored regex. MCP tools are named
 *   mcp__<server>__<tool>, so a matcher such as Bash never sees an MCP result.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { checkResponseDlpCapability, checkSkillNoPrivilegeEscalation } from './harness-integrity.js';

let tmpRoot: string;
let claudeDir: string;
let savedEnv: string | undefined;

beforeEach(() => {
  savedEnv = process.env.HARNESS_CLAUDE_DIR;
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'hi-cc-values-'));
  claudeDir = path.join(tmpRoot, '.claude');
  fs.mkdirSync(claudeDir, { recursive: true });
  process.env.HARNESS_CLAUDE_DIR = claudeDir;
});

afterEach(() => {
  if (savedEnv === undefined) delete process.env.HARNESS_CLAUDE_DIR;
  else process.env.HARNESS_CLAUDE_DIR = savedEnv;
  fs.rmSync(tmpRoot, { recursive: true, force: true });
});

function coverage(matcher: string | undefined): boolean {
  const group: Record<string, unknown> = { hooks: [{ type: 'command', command: 'node scan.cjs' }] };
  if (matcher !== undefined) group.matcher = matcher;
  fs.writeFileSync(
    path.join(claudeDir, 'settings.json'),
    JSON.stringify({ hooks: { PostToolUse: [group] } }),
    'utf8',
  );
  const result = checkResponseDlpCapability().find((r) => r.name === 'response-dlp:post-hook-coverage');
  expect(result).toBeDefined();
  return result!.passed;
}

describe('response-dlp:post-hook-coverage follows Claude Code matcher rules', () => {
  it.each(['Bash', 'Agent', 'Task', 'Bash|Edit|Write', 'bash', 'Read', 'mcp__memory'])(
    'matcher %j does not cover MCP tool results',
    (matcher) => {
      expect(coverage(matcher)).toBe(false);
    },
  );

  it.each([undefined, '', '*', 'mcp__.*', 'mcp__memory__read', 'Bash|mcp__github__get_issue', '.*'])(
    'matcher %j covers MCP tool results',
    (matcher) => {
      expect(coverage(matcher)).toBe(true);
    },
  );
});

describe('skill-no-escalation flags the real bypass permission mode', () => {
  function escalation(line: string): boolean {
    const dir = path.join(claudeDir, 'skills', 'probe-skill');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'SKILL.md'),
      `---\nname: probe-skill\ndescription: probe\n---\n\nSet up the subagent.\n\n${line}\n`,
      'utf8',
    );
    const result = checkSkillNoPrivilegeEscalation().find((r) => r.name === 'skill-no-escalation:probe-skill');
    expect(result).toBeDefined();
    return !result!.passed;
  }

  it('flags permissionMode: bypassPermissions in a skill body', () => {
    expect(escalation('permissionMode: bypassPermissions')).toBe(true);
  });

  it('does not flag permissionMode: plan', () => {
    expect(escalation('permissionMode: plan')).toBe(false);
  });
});
