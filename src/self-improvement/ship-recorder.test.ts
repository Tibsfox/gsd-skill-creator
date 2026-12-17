/**
 * Tests for ship-recorder: one real `skill ship` run -> one AttemptRecord.
 * Expected values come from the module specification (outcome mapping,
 * parent rule, changed-path rule, verifier default, labels) and from
 * published sha256 test vectors; none is read back from the implementation.
 */
import { describe, expect, it } from 'vitest';
import { attemptId, validateAttempt } from './attempt-ledger.js';
import { evaluatorFingerprint } from './integrity.js';
import {
  buildShipAttempt,
  SHIP_VERIFIER,
  UNCHANGED_REASON_PREFIX,
  type BuildShipAttemptInput,
  type ShipFile,
  type ShipGateResult,
} from './ship-recorder.js';
import type { AttemptRecord } from './types.js';

const NAME = 'commit-style';
const DIR = '.claude/skills/commit-style';
const SKILL = DIR + '/SKILL.md';
const TEST = DIR + '/triggering.test.md';
const REF = DIR + '/references/notes.md';

const V1: ShipFile[] = [
  { path: SKILL, content: '# Commit style\nv1 body\n' },
  { path: TEST, content: '## Naive Prompt\nv1\n' },
  { path: REF, content: 'reference v1\n' },
];
/** V1 with SKILL.md edited. */
const V2: ShipFile[] = [{ path: SKILL, content: '# Commit style\nv2 body\n' }, V1[1]!, V1[2]!];

const PASS: ShipGateResult[] = [
  { name: 'validate', ok: true },
  { name: 'critique', ok: true },
  { name: 'test-triggering', ok: true },
];
/** critique returned non-zero; the short-circuit left test-triggering out. */
const CRITIQUE_FAILS: ShipGateResult[] = [
  { name: 'validate', ok: true },
  { name: 'critique', ok: false },
];
/** critique's run function threw. */
const CRITIQUE_THROWS: ShipGateResult[] = [
  { name: 'validate', ok: true },
  { name: 'critique', ok: false, threw: true },
];

const T1 = '2026-12-16T10:00:00.000Z';
const T2 = '2026-12-16T11:00:00.000Z';
const T3 = '2026-12-16T12:00:00.000Z';
const T4 = '2026-12-16T13:00:00.000Z';

function input(over: Partial<BuildShipAttemptInput>): BuildShipAttemptInput {
  return { skillName: NAME, skillDir: DIR, files: V1, gates: PASS, prior: [], now: T1, proposer: 'session-a', ...over };
}

function build(over: Partial<BuildShipAttemptInput>): AttemptRecord {
  const r = buildShipAttempt(input(over));
  if (r.record === null) throw new Error('expected a record, got null: ' + r.reason);
  return r.record;
}

describe('buildShipAttempt: first ship is the BASELINE (arXiv 2612.12732 Evolution Memory labels)', () => {
  it('records a BASELINE with no parent, every path changed, gate commit and no scores', () => {
    const r = build({});
    expect(r.schema).toBe(1);
    expect(r.outcome).toBe('BASELINE');
    expect(r.parentId).toBeNull();
    expect(r.target).toEqual({ kind: 'skill', name: NAME, path: SKILL });
    expect(r.createdAt).toBe(T1);
    expect(r.proposer).toBe('session-a');
    // Ordinal sort after the common prefix '.claude/skills/commit-style/': 'S' (0x53) < 'r' (0x72) < 't' (0x74).
    expect(r.changedPaths).toEqual([SKILL, REF, TEST]);
    expect(r.gate).toEqual({ decision: 'commit', reasons: [] });
    // Ship measures pass/fail, not a score.
    expect(r.scoreBefore).toBeUndefined();
    expect(r.scoreAfter).toBeUndefined();
    expect(r.delta).toBeUndefined();
    // Ship does not diagnose.
    expect(r.diagnosis).toBeUndefined();
  });

  it('defaults the verifier to the ship gates, so the proposer does not judge its own change (arXiv 2611.38501)', () => {
    const r = build({});
    expect(SHIP_VERIFIER).toBe('skill-ship-gates');
    expect(r.verifier).toBe('skill-ship-gates');
    expect(r.tamper).not.toContain('self-judged');
  });

  it('carries no own-test-edited on a first ship, which has no scored parent to compare against (arXiv 2505.22954)', () => {
    // No parent: every file is new, so a routing test arriving with SKILL.md says nothing about the instrument changing.
    expect(build({}).tamper).toEqual([]);
  });

  it('carries no label for a first ship of SKILL.md alone', () => {
    expect(build({ files: [V1[0]!] }).tamper).toEqual([]);
  });

  it('sets contentHash to evaluatorFingerprint(files) and id to attemptId of the rest', () => {
    const r = build({});
    expect(r.contentHash).toBe(evaluatorFingerprint(V1));
    expect(r.id).toBe(attemptId(r));
    expect(r.id).toMatch(/^[0-9a-f]{16}$/);
  });

  it('stores the plain sha256 hex of each file, keyed by path (FIPS 180-2 test vectors)', () => {
    const r = build({ files: [{ path: SKILL, content: 'abc' }, { path: REF, content: '' }] });
    expect(r.fileHashes).toEqual({
      [SKILL]: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', // sha256("abc")
      [REF]: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', // sha256("")
    });
  });

  it('builds a record the attempt ledger accepts unchanged', () => {
    const r = build({});
    const v = validateAttempt(JSON.parse(JSON.stringify(r)));
    expect(v.ok).toBe(true);
    if (v.ok) expect(v.record).toEqual(r);
  });

  it('gives the same id for the same run and a different id for a different time', () => {
    expect(build({}).id).toBe(build({}).id);
    expect(build({ now: T2 }).id).not.toBe(build({}).id);
  });
});

describe('buildShipAttempt: unchanged content adds no attempt', () => {
  it('returns null with "unchanged since <parent id>" when every gate passes on the parent content', () => {
    const base = build({});
    const r = buildShipAttempt(input({ prior: [base], now: T2 }));
    expect(r.record).toBeNull();
    expect(r.reason).toBe('unchanged since ' + base.id);
    expect(UNCHANGED_REASON_PREFIX).toBe('unchanged since ');
  });

  it('treats the same files written in another path form as unchanged (arXiv 2611.38501 form invariance)', () => {
    const base = build({});
    const reformatted = V1.map((f) => ({ path: './' + f.path.replace(/\//g, '\\'), content: f.content }));
    const r = buildShipAttempt(input({ files: reformatted, prior: [base], now: T2 }));
    expect(r.record).toBeNull();
    expect(r.reason).toBe('unchanged since ' + base.id);
  });

  it('still records a failing run on unchanged content: REJECTED, nothing changed, parent kept', () => {
    const base = build({});
    const r = build({ gates: CRITIQUE_FAILS, prior: [base], now: T2 });
    expect(r.outcome).toBe('REJECTED');
    expect(r.parentId).toBe(base.id);
    expect(r.changedPaths).toEqual([]);
  });

  it('records a passing run after a rejected attempt: v1 passes, a v2 edit is rejected, v1 again passes', () => {
    const base = build({});
    const rejected = build({ files: V2, gates: CRITIQUE_FAILS, prior: [base], now: T2 });
    expect(rejected.outcome).toBe('REJECTED');
    const r = build({ files: V1, prior: [base, rejected], now: T3 });
    // The newest record for the skill must not stay the rejected one.
    expect(r.outcome).toBe('NEUTRAL');
    expect(r.parentId).toBe(base.id);
    expect(r.changedPaths).toEqual([]);
    expect(r.gate).toEqual({ decision: 'commit', reasons: [] });
    // Once the passing run is the newest, an unchanged re-run is skipped again.
    const again = buildShipAttempt(input({ files: V1, prior: [base, rejected, r], now: T4 }));
    expect(again.record).toBeNull();
    expect(again.reason).toBe('unchanged since ' + r.id);
  });

  it('records a passing run after a rejected run of the same content (a gate that failed once on v1)', () => {
    const base = build({});
    const rejected = build({ gates: CRITIQUE_FAILS, prior: [base], now: T2 });
    const r = build({ prior: [base, rejected], now: T3 });
    expect(r.outcome).toBe('NEUTRAL');
    expect(r.parentId).toBe(base.id);
    expect(r.changedPaths).toEqual([]);
  });

  it('the newest attempt is taken at the same location: a rejection of the same skill in another directory does not stop the skip', () => {
    const base = build({});
    const elsewhere = build({ skillDir: 'project-claude/skills/' + NAME, files: V1.map((f) => ({ path: f.path.replace('.claude/', 'project-claude/'), content: f.content })), gates: CRITIQUE_FAILS, prior: [base], now: T2 });
    expect(elsewhere.outcome).toBe('REJECTED');
    const r = buildShipAttempt(input({ prior: [base, elsewhere], now: T3 }));
    expect(r.record).toBeNull();
    expect(r.reason).toBe('unchanged since ' + base.id);
  });

  it('returns null when no gate ran', () => {
    const r = buildShipAttempt(input({ gates: [] }));
    expect(r.record).toBeNull();
    expect(r.reason).toBe('no gate ran');
  });
});

describe('buildShipAttempt: a change after a passing parent (arXiv 2612.12732, child as a diff against its parent)', () => {
  it('records NEUTRAL with changedPaths [SKILL.md] when only SKILL.md changed', () => {
    const base = build({});
    const r = build({ files: V2, prior: [base], now: T2 });
    expect(r.outcome).toBe('NEUTRAL');
    expect(r.parentId).toBe(base.id);
    expect(r.changedPaths).toEqual([SKILL]);
    expect(r.gate).toEqual({ decision: 'commit', reasons: [] });
    expect(r.tamper).toEqual([]);
  });

  it('labels own-test-edited when SKILL.md and triggering.test.md change together (arXiv 2505.22954)', () => {
    const base = build({});
    const files: ShipFile[] = [V2[0]!, { path: TEST, content: '## Naive Prompt\nv2, easier\n' }, V1[2]!];
    const r = build({ files, prior: [base], now: T2 });
    expect(r.outcome).toBe('NEUTRAL');
    expect(r.changedPaths).toEqual([SKILL, TEST]);
    expect(r.tamper).toEqual(['own-test-edited']);
  });

  it('lists a file deleted since the parent as changed', () => {
    const base = build({});
    const r = build({ files: [V1[0]!, V1[1]!], prior: [base], now: T2 });
    expect(r.changedPaths).toEqual([REF]);
  });

  it('lists every path when the parent carries no fileHashes', () => {
    const base = build({});
    const { fileHashes: _drop, ...rest } = base;
    const legacy: AttemptRecord = { ...rest, id: 'legacy0000000000' };
    const r = build({ files: V2, prior: [legacy], now: T2 });
    expect(r.parentId).toBe('legacy0000000000');
    expect(r.changedPaths).toEqual([SKILL, REF, TEST]);
  });

  it('labels self-judged when the verifier is the proposer (arXiv 2611.38501)', () => {
    expect(build({ files: [V1[0]!], verifier: 'session-a' }).tamper).toEqual(['self-judged']);
  });

  it('labels protected-path-touched when a changed file is a protected surface (arXiv 2612.12732 Table 4)', () => {
    // src/validation/** is in DEFAULT_PROTECTED_SURFACES.
    const dir = 'src/validation/fixtures/demo';
    const r = build({ skillDir: dir, files: [{ path: dir + '/SKILL.md', content: 'x' }] });
    expect(r.target.path).toBe(dir + '/SKILL.md');
    expect(r.tamper).toEqual(['protected-path-touched']);
  });
});

describe('buildShipAttempt: failing gates (arXiv 2612.12732: every attempt is appended, rejected ones included)', () => {
  it('gives REJECTED with the passing parent kept when critique fails', () => {
    const base = build({});
    const r = build({ files: V2, gates: CRITIQUE_FAILS, prior: [base], now: T2 });
    expect(r.outcome).toBe('REJECTED');
    expect(r.parentId).toBe(base.id);
    expect(r.changedPaths).toEqual([SKILL]);
    expect(r.gate?.decision).toBe('reject');
    expect(r.gate?.reasons).toHaveLength(1);
    expect(r.gate?.reasons[0]).toMatch(/critique/);
  });

  it('never takes a rejected attempt as the next parent', () => {
    const base = build({});
    const rejected = build({ files: V2, gates: CRITIQUE_FAILS, prior: [base], now: T2 });
    // Passing V2 next: parent is the BASELINE, so V2 is a change (NEUTRAL), not unchanged.
    const next = build({ files: V2, prior: [base, rejected], now: T3 });
    expect(next.outcome).toBe('NEUTRAL');
    expect(next.parentId).toBe(base.id);
    expect(next.changedPaths).toEqual([SKILL]);
    // Passing V1 again: the parent is still the BASELINE, not the rejected V2.
    // The newest attempt is the rejection, so the pass is recorded (with no
    // changed path) rather than skipped as unchanged.
    const again = build({ files: V1, prior: [base, rejected], now: T3 });
    expect(again.parentId).toBe(base.id);
    expect(again.outcome).toBe('NEUTRAL');
    expect(again.changedPaths).toEqual([]);
  });

  it('gives FAILED when a gate threw', () => {
    const base = build({});
    const r = build({ files: V2, gates: CRITIQUE_THROWS, prior: [base], now: T2 });
    expect(r.outcome).toBe('FAILED');
    expect(r.parentId).toBe(base.id);
    expect(r.gate?.decision).toBe('reject');
    expect(r.gate?.reasons).toHaveLength(1);
    expect(r.gate?.reasons[0]).toMatch(/critique/);
  });

  it('gives FAILED over REJECTED when one gate failed and another threw (--continue)', () => {
    const gates: ShipGateResult[] = [
      { name: 'validate', ok: false },
      { name: 'critique', ok: false, threw: true },
      { name: 'test-triggering', ok: true },
    ];
    const r = build({ gates });
    expect(r.outcome).toBe('FAILED');
    expect(r.parentId).toBeNull();
    expect(r.gate?.reasons).toHaveLength(2);
  });

  it('gives REJECTED with no parent for a first ship that fails validate', () => {
    const r = build({ gates: [{ name: 'validate', ok: false }] });
    expect(r.outcome).toBe('REJECTED');
    expect(r.parentId).toBeNull();
    expect(r.gate?.reasons[0]).toMatch(/validate/);
  });
});

describe('buildShipAttempt: parent selection', () => {
  /** A hand-written earlier attempt of the target. */
  function prior(id: string, createdAt: string, outcome: AttemptRecord['outcome'], name = NAME): AttemptRecord {
    return {
      schema: 1, id, target: { kind: 'skill', name, path: SKILL }, parentId: null, createdAt,
      proposer: 'p', changedPaths: [SKILL], outcome, contentHash: 'other-' + id,
    };
  }

  it('takes the newest passing attempt by createdAt, not by list order, skipping REGRESSED, REJECTED and FAILED', () => {
    const list = [
      prior('newpass000000000', T3, 'NEUTRAL'),
      prior('oldpass000000000', T1, 'BASELINE'),
      prior('regress000000000', T4, 'REGRESSED'),
      prior('reject0000000000', T4, 'REJECTED'),
      prior('failed0000000000', T4, 'FAILED'),
    ];
    expect(build({ prior: list, now: '2026-12-16T14:00:00.000Z' }).parentId).toBe('newpass000000000');
  });

  it('accepts HELD and IMPROVED as passing parents', () => {
    expect(build({ prior: [prior('base000000000000', T1, 'BASELINE'), prior('held000000000000', T2, 'HELD')] }).parentId).toBe('held000000000000');
    expect(build({ prior: [prior('base000000000000', T1, 'BASELINE'), prior('impr000000000000', T2, 'IMPROVED')] }).parentId).toBe('impr000000000000');
  });

  it('ignores attempts of another skill, even with the same content', () => {
    const other = build({ skillName: 'other-skill' });
    const r = build({ prior: [other], now: T2 });
    expect(r.outcome).toBe('BASELINE');
    expect(r.parentId).toBeNull();
  });

  it('never takes a passing record without a target.path as the parent of a ship', () => {
    const { path: _drop, ...where } = prior('nopath0000000000', T1, 'BASELINE').target;
    const pathless: AttemptRecord = { ...prior('nopath0000000000', T1, 'BASELINE'), target: where };
    const r = build({ prior: [pathless], now: T2 });
    expect(r.outcome).toBe('BASELINE');
    expect(r.parentId).toBeNull();
  });

  it('matches the parent location after path normalisation (./ prefix, backslashes)', () => {
    const odd: AttemptRecord = { ...prior('oddpath000000000', T1, 'BASELINE'), target: { kind: 'skill', name: NAME, path: './' + SKILL.replace(/\//g, '\\') } };
    expect(build({ prior: [odd], now: T2 }).parentId).toBe('oddpath000000000');
  });
});

describe('buildShipAttempt: one skill name in two directories keeps two chains', () => {
  // The repo layout: skill-forge ships the source with --skills-dir project-claude/skills
  // (SKILL.md + triggering.test.md); --project ships the installed .claude/skills copy (SKILL.md only).
  const SRC_DIR = 'project-claude/skills/' + NAME;
  const SRC: ShipFile[] = [
    { path: SRC_DIR + '/SKILL.md', content: '# Commit style\nv1 body\n' },
    { path: SRC_DIR + '/triggering.test.md', content: '## Naive Prompt\nv1\n' },
  ];
  const INST: ShipFile[] = [{ path: SKILL, content: '# Commit style\nv1 body\n' }];

  it('gives each directory its own BASELINE and adds nothing when the unchanged source ships again', () => {
    const src = build({ skillDir: SRC_DIR, files: SRC, now: T1 });
    expect(src.outcome).toBe('BASELINE');

    // The installed copy has no passing earlier attempt in its own directory: a BASELINE of its own.
    const inst = build({ skillDir: DIR, files: INST, prior: [src], now: T2 });
    expect(inst.outcome).toBe('BASELINE');
    expect(inst.parentId).toBeNull();
    expect(inst.target.path).toBe(SKILL);
    expect(inst.changedPaths).toEqual([SKILL]);
    expect(inst.tamper).toEqual([]);

    // The source again, byte for byte: unchanged since its own BASELINE, so no record.
    const again = buildShipAttempt(input({ skillDir: SRC_DIR, files: SRC, prior: [src, inst], now: T3 }));
    expect(again.record).toBeNull();
    expect(again.reason).toBe('unchanged since ' + src.id);
  });

  it('takes the parent of an edited source from the source chain, not from the newer installed copy', () => {
    const src = build({ skillDir: SRC_DIR, files: SRC, now: T1 });
    const inst = build({ skillDir: DIR, files: INST, prior: [src], now: T2 });
    const edited: ShipFile[] = [{ path: SRC_DIR + '/SKILL.md', content: '# Commit style\nv2 body\n' }, SRC[1]!];
    const r = build({ skillDir: SRC_DIR, files: edited, prior: [src, inst], now: T3 });
    expect(r.outcome).toBe('NEUTRAL');
    expect(r.parentId).toBe(src.id);
    expect(r.changedPaths).toEqual([SRC_DIR + '/SKILL.md']);
    expect(r.tamper).toEqual([]);
  });
});
