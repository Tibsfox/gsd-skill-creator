/**
 * Tests for ship-record-io against a temporary repository on disk: file
 * collection, append-only recording (ASGM Evolution Memory, arXiv 2612.12732;
 * DGM archive, arXiv 2505.22954) and the never-throws contract.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readAttempts } from './attempt-io.js';
import { collectSkillFiles, DEFAULT_SHIP_PROPOSER, findRepoRoot, recordShipAttempt } from './ship-record-io.js';
import { MISSING_SKILL_REASON_PREFIX, OUTSIDE_REPO_REASON_PREFIX, type ShipGateResult } from './ship-recorder.js';

const NAME = 'commit-style';
const DIR = '.claude/skills/commit-style';
const LEDGER = '.planning/self-improvement/attempts.jsonl';
const PASS: ShipGateResult[] = [
  { name: 'validate', ok: true },
  { name: 'critique', ok: true },
  { name: 'test-triggering', ok: true },
];
const CRITIQUE_FAILS: ShipGateResult[] = [
  { name: 'validate', ok: true },
  { name: 'critique', ok: false },
];

let repo: string;

function put(rel: string, content: string): void {
  const abs = join(repo, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content, 'utf8');
}

function ledgerLines(rel = LEDGER): string[] {
  const abs = join(repo, rel);
  if (!existsSync(abs)) return [];
  return readFileSync(abs, 'utf8').split('\n').filter((l) => l.trim() !== '');
}

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'ship-record-io-'));
});
afterEach(() => {
  rmSync(repo, { recursive: true, force: true });
});

describe('collectSkillFiles', () => {
  it('collects SKILL.md, triggering.test.md and every .md under references/, sorted, repo-relative', () => {
    put(DIR + '/SKILL.md', 'skill');
    put(DIR + '/triggering.test.md', 'routing');
    put(DIR + '/references/b.md', 'b');
    put(DIR + '/references/a.md', 'a');
    put(DIR + '/references/deep/c.md', 'c');
    put(DIR + '/references/notes.txt', 'not markdown');
    put(DIR + '/README.md', 'not under references/');
    const files = collectSkillFiles(join(repo, DIR), repo);
    // Ordinal order after the common prefix: 'S' < 'r' < 't'; 'references/a' < 'references/b' < 'references/deep'.
    expect(files).toEqual([
      { path: DIR + '/SKILL.md', content: 'skill' },
      { path: DIR + '/references/a.md', content: 'a' },
      { path: DIR + '/references/b.md', content: 'b' },
      { path: DIR + '/references/deep/c.md', content: 'c' },
      { path: DIR + '/triggering.test.md', content: 'routing' },
    ]);
  });

  it('skips the optional files when they are missing', () => {
    put(DIR + '/SKILL.md', 'skill');
    expect(collectSkillFiles(join(repo, DIR), repo)).toEqual([{ path: DIR + '/SKILL.md', content: 'skill' }]);
  });

  it('throws when SKILL.md is missing', () => {
    put(DIR + '/triggering.test.md', 'routing');
    expect(() => collectSkillFiles(join(repo, DIR), repo)).toThrow(/SKILL\.md/);
  });
});

describe('recordShipAttempt (append-only, arXiv 2612.12732)', () => {
  beforeEach(() => {
    put(DIR + '/SKILL.md', 'v1');
    put(DIR + '/triggering.test.md', 'routing v1');
  });

  const run = (gates: ShipGateResult[], now: string, extra: Partial<Parameters<typeof recordShipAttempt>[0]> = {}) =>
    recordShipAttempt({ repoRoot: repo, skillsDir: '.claude/skills', skillName: NAME, gates, now, ...extra });

  it('records the first ship as BASELINE in the default ledger and skips an unchanged re-run', () => {
    const first = run(PASS, '2026-12-16T10:00:00.000Z');
    expect(first.recorded).toBe(true);
    expect(first.outcome).toBe('BASELINE');
    // A first ship has no passing parent, so own-test-edited does not apply.
    expect(first.labels).toEqual([]);
    expect(ledgerLines()).toHaveLength(1);
    const { records, errors } = readAttempts(join(repo, LEDGER));
    expect(errors).toEqual([]);
    expect(records[0]!.id).toBe(first.id);
    expect(records[0]!.proposer).toBe(DEFAULT_SHIP_PROPOSER);
    expect(DEFAULT_SHIP_PROPOSER).toBe('unknown');
    expect(records[0]!.target).toEqual({ kind: 'skill', name: NAME, path: DIR + '/SKILL.md' });

    const again = run(PASS, '2026-12-16T11:00:00.000Z');
    expect(again.recorded).toBe(false);
    expect(again.reason).toBe('unchanged since ' + first.id);
    expect(ledgerLines()).toHaveLength(1);
  });

  it('records an edit as NEUTRAL against the passing parent, and a failed critique as REJECTED', () => {
    const first = run(PASS, '2026-12-16T10:00:00.000Z');
    const before = readFileSync(join(repo, LEDGER), 'utf8');
    put(DIR + '/SKILL.md', 'v2');
    const second = run(PASS, '2026-12-16T11:00:00.000Z', { proposer: 'session-b' });
    expect(second.recorded).toBe(true);
    expect(second.outcome).toBe('NEUTRAL');
    expect(second.labels).toEqual([]);
    put(DIR + '/SKILL.md', 'v3');
    const third = run(CRITIQUE_FAILS, '2026-12-16T12:00:00.000Z');
    expect(third.outcome).toBe('REJECTED');

    const text = readFileSync(join(repo, LEDGER), 'utf8');
    expect(text.startsWith(before)).toBe(true); // earlier bytes untouched
    const { records } = readAttempts(join(repo, LEDGER));
    expect(records.map((r) => r.outcome)).toEqual(['BASELINE', 'NEUTRAL', 'REJECTED']);
    expect(records[1]!.parentId).toBe(first.id);
    expect(records[1]!.changedPaths).toEqual([DIR + '/SKILL.md']);
    expect(records[1]!.proposer).toBe('session-b');
    // The rejected attempt builds on the last passing version, the NEUTRAL one.
    expect(records[2]!.parentId).toBe(second.id);
  });

  it('records a passing run after a rejected one, so the newest record is not left REJECTED', () => {
    // v1 passes; a v2 edit is rejected; the content goes back to v1 and passes.
    const first = run(PASS, '2026-12-16T10:00:00.000Z');
    put(DIR + '/SKILL.md', 'v2');
    const rejected = run(CRITIQUE_FAILS, '2026-12-16T11:00:00.000Z');
    expect(rejected).toMatchObject({ recorded: true, outcome: 'REJECTED' });
    put(DIR + '/SKILL.md', 'v1');
    const back = run(PASS, '2026-12-16T12:00:00.000Z');
    expect(back).toMatchObject({ recorded: true, outcome: 'NEUTRAL' });
    const { records } = readAttempts(join(repo, LEDGER));
    expect(records.map((r) => r.outcome)).toEqual(['BASELINE', 'REJECTED', 'NEUTRAL']);
    expect(records[2]!.parentId).toBe(first.id);
    // The passing run is now the newest, so the next unchanged pass is skipped.
    const again = run(PASS, '2026-12-16T13:00:00.000Z');
    expect(again.recorded).toBe(false);
    expect(again.reason).toBe('unchanged since ' + back.id);
    expect(ledgerLines()).toHaveLength(3);
  });

  it('accepts an absolute skillsDir inside the repository and a custom relative ledger path', () => {
    const res = run(PASS, '2026-12-16T10:00:00.000Z', { skillsDir: join(repo, '.claude/skills'), ledgerPath: 'custom/ledger.jsonl' });
    expect(res.recorded).toBe(true);
    expect(ledgerLines('custom/ledger.jsonl')).toHaveLength(1);
    expect(ledgerLines()).toHaveLength(0);
  });

  it('does not record a skill directory outside the repository', () => {
    const outside = mkdtempSync(join(tmpdir(), 'ship-record-outside-'));
    try {
      mkdirSync(join(outside, NAME), { recursive: true });
      writeFileSync(join(outside, NAME, 'SKILL.md'), 'x');
      const res = run(PASS, '2026-12-16T10:00:00.000Z', { skillsDir: outside });
      expect(res.recorded).toBe(false);
      expect(res.reason.startsWith(OUTSIDE_REPO_REASON_PREFIX)).toBe(true);
      expect(OUTSIDE_REPO_REASON_PREFIX).toBe('outside the repository: ');
      expect(ledgerLines()).toHaveLength(0);
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });

  it('never throws: a missing skill, a missing SKILL.md and an unreadable ledger come back as recorded false', () => {
    const missing = run(PASS, '2026-12-16T10:00:00.000Z', { skillName: 'no-such-skill' });
    expect(missing).toMatchObject({ recorded: false, labels: [] });
    expect(missing.reason).toMatch(/not found/);
    // A mistyped name is a skip the CLI keeps quiet, so the reason carries the skip prefix.
    expect(MISSING_SKILL_REASON_PREFIX).toBe('skill directory not found: ');
    expect(missing.reason).toBe(MISSING_SKILL_REASON_PREFIX + '.claude/skills/no-such-skill');

    mkdirSync(join(repo, '.claude/skills/empty-skill'), { recursive: true });
    const noSkillMd = run(PASS, '2026-12-16T10:00:00.000Z', { skillName: 'empty-skill' });
    expect(noSkillMd.recorded).toBe(false);
    expect(noSkillMd.reason).toMatch(/SKILL\.md/);

    mkdirSync(join(repo, 'ledger-is-a-dir'), { recursive: true });
    const badLedger = run(PASS, '2026-12-16T10:00:00.000Z', { ledgerPath: 'ledger-is-a-dir' });
    expect(badLedger.recorded).toBe(false);
    expect(badLedger.reason.length).toBeGreaterThan(0);

    const badTime = run(PASS, 'not a time');
    expect(badTime.recorded).toBe(false);
    expect(badTime.reason).toMatch(/createdAt/);
    expect(ledgerLines()).toHaveLength(0);
  });

  it('keeps one chain per directory when a skill name lives in project-claude/skills and .claude/skills', () => {
    // Source: SKILL.md + routing test (skill-forge's --skills-dir project-claude/skills);
    // installed copy: SKILL.md only (--project). Same name, same SKILL.md bytes.
    const SRC_DIR = 'project-claude/skills/' + NAME;
    put(SRC_DIR + '/SKILL.md', 'v1');
    put(SRC_DIR + '/triggering.test.md', 'routing v1');
    rmSync(join(repo, DIR, 'triggering.test.md'));

    const src = run(PASS, '2026-12-16T10:00:00.000Z', { skillsDir: 'project-claude/skills' });
    expect(src).toMatchObject({ recorded: true, outcome: 'BASELINE', labels: [] });
    const inst = run(PASS, '2026-12-16T11:00:00.000Z', { skillsDir: '.claude/skills' });
    expect(inst).toMatchObject({ recorded: true, outcome: 'BASELINE', labels: [] });
    // The unchanged source again: nothing new, and its parent is still its own BASELINE.
    const again = run(PASS, '2026-12-16T12:00:00.000Z', { skillsDir: 'project-claude/skills' });
    expect(again.recorded).toBe(false);
    expect(again.reason).toBe('unchanged since ' + src.id);

    const { records } = readAttempts(join(repo, LEDGER));
    expect(records.map((r) => r.id)).toEqual([src.id, inst.id]);
    expect(records[1]!.parentId).toBeNull();
    expect(records[1]!.changedPaths).toEqual([DIR + '/SKILL.md']);
  });
});

describe('findRepoRoot (the directory git rev-parse --show-toplevel reports)', () => {
  it('returns the nearest directory at or above the start that holds a .git entry', () => {
    const root = realpathSync(repo);
    mkdirSync(join(root, '.git'));
    mkdirSync(join(root, 'a', 'b'), { recursive: true });
    expect(findRepoRoot(join(root, 'a', 'b'))).toBe(root);
    expect(findRepoRoot(root)).toBe(root);
    // A nested repository is its own root.
    mkdirSync(join(root, 'a', '.git'));
    expect(findRepoRoot(join(root, 'a', 'b'))).toBe(join(root, 'a'));
  });

  it('accepts a .git file, as in a git worktree', () => {
    const root = realpathSync(repo);
    writeFileSync(join(root, '.git'), 'gitdir: /elsewhere/.git/worktrees/x\n');
    mkdirSync(join(root, 'sub'));
    expect(findRepoRoot(join(root, 'sub'))).toBe(root);
  });

  // stopAt bounds the walk: it is the last directory examined, so what sits
  // above it (the temp directory's own ancestors included) cannot decide the result.
  it('returns null when no directory from the start up to stopAt has a .git entry, even with one above stopAt', () => {
    const root = realpathSync(repo);
    mkdirSync(join(root, '.git'));
    mkdirSync(join(root, 'inner', 'x', 'y'), { recursive: true });
    expect(findRepoRoot(join(root, 'inner', 'x', 'y'), join(root, 'inner'))).toBeNull();
    // Without the boundary the walk goes on up and finds root.
    expect(findRepoRoot(join(root, 'inner', 'x', 'y'))).toBe(root);
  });

  it('examines stopAt itself', () => {
    const root = realpathSync(repo);
    mkdirSync(join(root, 'inner', '.git'), { recursive: true });
    mkdirSync(join(root, 'inner', 'x'), { recursive: true });
    expect(findRepoRoot(join(root, 'inner', 'x'), join(root, 'inner'))).toBe(join(root, 'inner'));
    expect(findRepoRoot(join(root, 'inner'), join(root, 'inner'))).toBe(join(root, 'inner'));
  });

  it('returns null for a start outside stopAt, examining nothing', () => {
    const root = realpathSync(repo);
    mkdirSync(join(root, '.git'));
    mkdirSync(join(root, 'a'));
    mkdirSync(join(root, 'b'));
    expect(findRepoRoot(join(root, 'a'), join(root, 'b'))).toBeNull();
  });
});
