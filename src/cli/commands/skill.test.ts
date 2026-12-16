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

// skill ship records each real run in the improvement ledger (ASGM Evolution
// Memory, arXiv 2612.12732: every attempt is appended, rejected ones included).
// The gate commands, the recorder and the flag reader are mocked, so no model
// is called and nothing is written; skill.js is re-imported after the mocks.
describe('skill ship records the attempt (arXiv 2612.12732)', () => {
  const validateCommand = vi.fn<(...a: unknown[]) => Promise<number>>();
  const critiqueCommand = vi.fn<(...a: unknown[]) => Promise<number>>();
  const testTriggeringCommand = vi.fn<(...a: unknown[]) => Promise<number>>();
  const recordShipAttempt = vi.fn();
  const readBooleanFlag = vi.fn<(keyPath: readonly string[]) => boolean>();
  const MOCKED = ['./validate.js', './critique.js', './test-triggering.js', '../../self-improvement/ship-record-io.js', '../../settings/read-settings.js'];
  let out: string[];

  async function ship(extra: string[] = []): Promise<number> {
    const { skillCommand: fresh } = await import('./skill.js');
    return fresh(['skill', 'ship', 'foo-skill', ...extra], () => '.claude/skills', parseStringFlag);
  }

  beforeEach(() => {
    vi.resetModules();
    validateCommand.mockReset().mockResolvedValue(0);
    critiqueCommand.mockReset().mockResolvedValue(0);
    testTriggeringCommand.mockReset().mockResolvedValue(0);
    recordShipAttempt.mockReset().mockReturnValue({ recorded: true, id: 'abcdef0123456789', outcome: 'NEUTRAL', labels: [], reason: 'parent x' });
    readBooleanFlag.mockReset().mockReturnValue(false);
    vi.doMock('./validate.js', () => ({ validateCommand }));
    vi.doMock('./critique.js', () => ({ critiqueCommand }));
    vi.doMock('./test-triggering.js', () => ({ testTriggeringCommand }));
    vi.doMock('../../self-improvement/ship-record-io.js', () => ({ recordShipAttempt }));
    vi.doMock('../../settings/read-settings.js', () => ({ readBooleanFlag }));
    out = [];
    vi.spyOn(process.stdout, 'write').mockImplementation(((chunk: unknown) => {
      out.push(String(chunk));
      return true;
    }) as typeof process.stdout.write);
    vi.spyOn(console, 'log').mockImplementation((...a: unknown[]) => {
      out.push(a.map(String).join(' '));
    });
  });

  afterEach(() => {
    for (const m of MOCKED) vi.doUnmock(m);
    vi.resetModules();
    vi.restoreAllMocks();
  });

  it('calls the recorder once on a non-mock ship with every gate result and prints the recorded line', async () => {
    const code = await ship();
    expect(code).toBe(0);
    expect(readBooleanFlag).toHaveBeenCalledWith(['feature_flags', 'improvement_ledger_disabled']);
    expect(recordShipAttempt).toHaveBeenCalledTimes(1);
    const arg = recordShipAttempt.mock.calls[0]![0] as Record<string, unknown>;
    expect(arg).toMatchObject({
      repoRoot: process.cwd(),
      skillsDir: '.claude/skills',
      skillName: 'foo-skill',
      gates: [
        { name: 'validate', ok: true },
        { name: 'critique', ok: true },
        { name: 'test-triggering', ok: true },
      ],
    });
    expect(Number.isFinite(Date.parse(String(arg.now)))).toBe(true);
    expect(out.join('')).toContain('Recorded attempt abcdef0123456789 (NEUTRAL) in .planning/self-improvement/attempts.jsonl');
  });

  it('does not call the recorder on --mock', async () => {
    const code = await ship(['--mock']);
    expect(code).toBe(0);
    expect(recordShipAttempt).not.toHaveBeenCalled();
  });

  it('does not call the recorder when improvement_ledger_disabled is set', async () => {
    readBooleanFlag.mockImplementation((k) => k.join('.') === 'feature_flags.improvement_ledger_disabled');
    const code = await ship();
    expect(code).toBe(0);
    expect(recordShipAttempt).not.toHaveBeenCalled();
  });

  it('passes only the gates that ran when critique fails and the short-circuit stops', async () => {
    critiqueCommand.mockResolvedValue(1);
    recordShipAttempt.mockReturnValue({ recorded: true, id: 'feedface00000000', outcome: 'REJECTED', labels: ['own-test-edited', 'self-judged'], reason: 'parent x' });
    const code = await ship();
    expect(code).toBe(1);
    expect(testTriggeringCommand).not.toHaveBeenCalled();
    expect((recordShipAttempt.mock.calls[0]![0] as { gates: unknown }).gates).toEqual([
      { name: 'validate', ok: true },
      { name: 'critique', ok: false },
    ]);
    expect(out.join('')).toContain('Recorded attempt feedface00000000 (REJECTED) in .planning/self-improvement/attempts.jsonl — labels: own-test-edited, self-judged');
  });

  it('catches a gate that throws, counts it as failed with threw: true, and returns 1', async () => {
    critiqueCommand.mockRejectedValue(new Error('reviewer timed out'));
    const code = await ship();
    expect(code).toBe(1);
    expect((recordShipAttempt.mock.calls[0]![0] as { gates: unknown }).gates).toEqual([
      { name: 'validate', ok: true },
      { name: 'critique', ok: false, threw: true },
    ]);
  });

  it('keeps the exit code when recording fails, and prints a warning', async () => {
    recordShipAttempt.mockImplementation(() => {
      throw new Error('disk full');
    });
    expect(await ship()).toBe(0);
    expect(out.join('')).toContain('Attempt not recorded: disk full');

    recordShipAttempt.mockReset().mockReturnValue({ recorded: false, labels: [], reason: 'SKILL.md not found in /x' });
    expect(await ship()).toBe(0);
    expect(out.join('')).toContain('Attempt not recorded: SKILL.md not found in /x');
  });

  it('prints an unchanged skip only with --verbose', async () => {
    recordShipAttempt.mockReturnValue({ recorded: false, labels: [], reason: 'unchanged since abcdef0123456789' });
    expect(await ship()).toBe(0);
    expect(out.join('')).not.toContain('Attempt not recorded');
    expect(await ship(['--verbose'])).toBe(0);
    expect(out.join('')).toContain('Attempt not recorded: unchanged since abcdef0123456789');
  });

  it('treats a skill outside the repository (user scope) as a quiet skip, not a warning', async () => {
    const reason = 'outside the repository: skill directory /home/u/.claude/skills/foo-skill is not under /repo';
    recordShipAttempt.mockReturnValue({ recorded: false, labels: [], reason });
    expect(await ship()).toBe(0);
    expect(out.join('')).not.toContain('Attempt not recorded');
    expect(await ship(['--verbose'])).toBe(0);
    expect(out.join('')).toContain('Attempt not recorded: ' + reason);
  });
});
