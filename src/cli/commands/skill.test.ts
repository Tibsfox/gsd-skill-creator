/**
 * skill.test.ts — unit tests for the `skill` namespaced command, focused on the
 * `skill ship` orchestrator (validate -> critique -> test-triggering).
 *
 * The all-green happy path requires satisfying each gate's preconditions
 * (a converged critique + a triggering.test.md) and is covered by a live smoke;
 * these tests pin the guard and the short-circuit / aggregate-exit behavior.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtemp, mkdir, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { skillCommand } from './skill.js';

// Stub the two dispatch-injected helpers.
const parseSkillsDir = (dir: string) => () => dir;
const parseStringFlag = (args: string[], name: string): string | undefined => {
  const pfx = `${name}=`;
  const a = args.find((x) => x.startsWith(pfx));
  return a ? a.slice(pfx.length) : undefined;
};

describe('skill ship', () => {
  let tmp: string;
  let skillsDir: string;

  beforeEach(async () => {
    tmp = await mkdtemp(join(tmpdir(), 'ship-'));
    skillsDir = join(tmp, 'skills');
    await mkdir(skillsDir, { recursive: true });
  });

  afterEach(async () => {
    await rm(tmp, { recursive: true, force: true });
  });

  it('returns 1 when no skill name is given', async () => {
    const code = await skillCommand(['skill', 'ship'], parseSkillsDir(skillsDir), parseStringFlag);
    expect(code).toBe(1);
  });

  it('returns 1 and short-circuits when the first gate (validate) fails', async () => {
    // No skill exists in skillsDir → validate fails → ship aggregates to exit 1
    // without proceeding to critique/test-triggering.
    const code = await skillCommand(
      ['skill', 'ship', 'nonexistent-skill'],
      parseSkillsDir(skillsDir),
      parseStringFlag,
    );
    expect(code).toBe(1);
  });
});

// A --mock ship is a dry run: it makes no model call and records no status, so
// it can never satisfy the publish gates (critique.ts and test-triggering.ts
// write .critique-status.json / .triggering-status.json only on a real run).
describe('skill ship --mock', () => {
  let tmp: string;
  let skillsDir: string;
  let originalCwd: string;

  const validTriggering = [
    '## Naive Prompt',
    'What should I do?',
    '',
    '## Expected Baseline Failure',
    'Agent guesses.',
    '',
    '## Expected Skill Activation',
    'foo-skill activates.',
    '',
    '## Rationalization Table',
    '| Rationalization | Counter |',
    '|---|---|',
    '| a | b |',
    '| c | d |',
    '| e | f |',
  ].join('\n');

  beforeEach(async () => {
    originalCwd = process.cwd();
    tmp = await mkdtemp(join(tmpdir(), 'ship-mock-'));
    skillsDir = join(tmp, 'skills');
    await mkdir(join(skillsDir, 'foo-skill'), { recursive: true });
    await writeFile(
      join(skillsDir, 'foo-skill', 'SKILL.md'),
      '---\nname: foo-skill\ndescription: Use when foo needs doing.\n---\n\n# Foo\n\nDo foo.\n',
    );
    await writeFile(join(skillsDir, 'foo-skill', 'triggering.test.md'), validTriggering);
    // test-triggering needs a second installed skill for the router to choose from
    await mkdir(join(skillsDir, 'bar-skill'), { recursive: true });
    await writeFile(join(skillsDir, 'bar-skill', 'SKILL.md'), '---\nname: bar-skill\ndescription: Use when bar.\n---\nbody');
    // critique and test-triggering write their logs under a cwd-relative .local/
    process.chdir(tmp);
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    vi.restoreAllMocks();
    await rm(tmp, { recursive: true, force: true });
  });

  it('passes the dry run, says so, and writes no status file', async () => {
    const out: string[] = [];
    vi.spyOn(process.stdout, 'write').mockImplementation(((chunk: unknown) => {
      out.push(String(chunk));
      return true;
    }) as typeof process.stdout.write);
    vi.spyOn(console, 'log').mockImplementation((...a: unknown[]) => {
      out.push(a.map(String).join(' '));
    });

    const code = await skillCommand(
      ['skill', 'ship', 'foo-skill', '--mock'],
      parseSkillsDir(skillsDir),
      parseStringFlag,
    );

    expect(code).toBe(0);
    expect(out.join('')).toContain('passed the dry run');
    const entries = await readdir(join(skillsDir, 'foo-skill'));
    expect(entries.filter((e) => /status/i.test(e))).toEqual([]);
  });
});

describe('skill (unknown subcommand)', () => {
  it('returns 0 for bare `skill` (prints help)', async () => {
    const code = await skillCommand(['skill'], () => '', parseStringFlag);
    expect(code).toBe(0);
  });

  it('returns 1 for an unknown subcommand', async () => {
    const code = await skillCommand(['skill', 'bogus'], () => '', parseStringFlag);
    expect(code).toBe(1);
  });
});
