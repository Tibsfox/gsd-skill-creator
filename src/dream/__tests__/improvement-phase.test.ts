/**
 * Tests for the 'improvement' dream phase (src/dream/improvement-phase.ts).
 *
 * Expected values come from the task specification and the paper evidence
 * (MAST mode list, arXiv 2503.13657; ADIAS issue identity, arXiv 2608.06410;
 * DGM parent weights, arXiv 2505.22954), or are worked out by hand in the
 * comments. All records are synthetic. No clock: NOW is a fixed instant.
 */

import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import type { AttemptRecord, ChangeCategory, OutcomeLabel } from '../../self-improvement/types.js';
import {
  FAILURE_VOCABULARY,
  normaliseFailureLabel,
  issueLedger,
  failedRetryRuns,
  improvementPhase,
} from '../improvement-phase.js';

const DAY = 86_400_000;
const BASE = Date.UTC(2026, 11, 1); // 2026-12-01T00:00:00Z
/** 2026-12-31T00:00:00Z */
const NOW = Date.UTC(2026, 11, 31);
const iso = (day: number): string => new Date(BASE + day * DAY).toISOString();

type Over = Partial<AttemptRecord> & { name?: string; kind?: AttemptRecord['target']['kind'] };

/** A minimal valid attempt on skill 'alpha' unless overridden. */
function att(id: string, day: number, outcome: OutcomeLabel, over: Over = {}): AttemptRecord {
  const { name, kind, ...rest } = over;
  return {
    schema: 1,
    id,
    target: { kind: kind ?? 'skill', name: name ?? 'alpha' },
    parentId: null,
    createdAt: iso(day),
    proposer: 'proposer-x',
    changedPaths: [],
    outcome,
    ...rest,
  };
}

/** A diagnosis with a failure label. */
const lbl = (failureLabel: string, categories: ChangeCategory[] = []): Over => ({ diagnosis: { failureLabel, categories } });

/** Reference sha of finding-identity: sha256 with a NUL after each part. */
const refSha = (parts: string[]): string => createHash('sha256').update(parts.map((p) => p + '\0').join('')).digest('hex');

const STAGES = ['Lucid dreaming', 'REM', 'Hypnagogia', 'Dream walk', 'Synaptic homeostasis', 'NREM'];

// ─── Vocabulary ──────────────────────────────────────────────────────────────

describe('FAILURE_VOCABULARY (MAST, arXiv 2503.13657)', () => {
  it('holds the 14 MAST modes in 3 categories plus other', () => {
    expect(FAILURE_VOCABULARY).toHaveLength(15);
    const ids = FAILURE_VOCABULARY.map((m) => m.id);
    expect(ids).toEqual([
      'FM-1.1', 'FM-1.2', 'FM-1.3', 'FM-1.4', 'FM-1.5',
      'FM-2.1', 'FM-2.2', 'FM-2.3', 'FM-2.4', 'FM-2.5', 'FM-2.6',
      'FM-3.1', 'FM-3.2', 'FM-3.3',
      'other',
    ]);
    // FC1 has 5 modes, FC2 6, FC3 3 (the evidence's step list).
    const byCat = (c: string) => FAILURE_VOCABULARY.filter((m) => m.categoryId === c).length;
    expect([byCat('FC1'), byCat('FC2'), byCat('FC3'), byCat('other')]).toEqual([5, 6, 3, 1]);
    expect(FAILURE_VOCABULARY.find((m) => m.categoryId === 'FC1')!.category).toBe('System Design Issues');
    expect(FAILURE_VOCABULARY.find((m) => m.categoryId === 'FC2')!.category).toBe('Inter-Agent Misalignment');
    expect(FAILURE_VOCABULARY.find((m) => m.categoryId === 'FC3')!.category).toBe('Task Verification');
  });

  it('names the modes as the evidence gives them', () => {
    const name = (id: string) => FAILURE_VOCABULARY.find((m) => m.id === id)!.name;
    expect(name('FM-1.1')).toBe('Disobey Task Specification');
    expect(name('FM-1.2')).toBe('Disobey Role Specification');
    expect(name('FM-1.4')).toBe('Loss of Conversation History');
    expect(name('FM-1.5')).toBe('Unaware of Termination Conditions');
    expect(name('FM-2.2')).toBe('Fail to Ask for Clarification');
    expect(name('FM-2.4')).toBe('Information Withholding');
    expect(name('FM-2.5')).toBe("Ignored Other Agent's Input");
    expect(name('FM-2.6')).toBe('Reasoning-Action Mismatch');
    expect(name('FM-3.2')).toBe('No or Incomplete Verification');
    expect(name('FM-3.3')).toBe('Incorrect Verification');
  });
});

describe('normaliseFailureLabel (arXiv 2503.13657)', () => {
  it('maps a mode id, case-insensitive, to the mode id', () => {
    expect(normaliseFailureLabel('FM-2.4')).toBe('FM-2.4');
    expect(normaliseFailureLabel('fm-2.4')).toBe('FM-2.4');
    expect(normaliseFailureLabel('FM2.4')).toBe('FM-2.4');
    expect(normaliseFailureLabel('2.4')).toBe('FM-2.4');
    expect(normaliseFailureLabel('  FM-1.2  ')).toBe('FM-1.2');
  });

  it('maps a mode name, case-insensitive, to the mode id', () => {
    expect(normaliseFailureLabel('Information Withholding')).toBe('FM-2.4');
    expect(normaliseFailureLabel('INFORMATION WITHHOLDING')).toBe('FM-2.4');
    expect(normaliseFailureLabel('information-withholding')).toBe('FM-2.4');
    expect(normaliseFailureLabel("Ignored Other Agent's Input")).toBe('FM-2.5');
    expect(normaliseFailureLabel('reasoning-action mismatch')).toBe('FM-2.6');
    expect(normaliseFailureLabel('disobey role specification')).toBe('FM-1.2');
  });

  it('keeps similar symptoms with different root causes apart (FM-2.4, FM-2.5, FM-1.4)', () => {
    const got = ['Information Withholding', "Ignored Other Agent's Input", 'Loss of Conversation History'].map((l) => normaliseFailureLabel(l));
    expect(got).toEqual(['FM-2.4', 'FM-2.5', 'FM-1.4']);
  });

  it('gives other for labels outside the closed set: MAST is not exhaustive', () => {
    // ASGM's Case 1 label (arXiv 2612.12732) is not a MAST mode.
    expect(normaliseFailureLabel('unverified requirement')).toBe('other');
    expect(normaliseFailureLabel('FM-4.1')).toBe('other');
    expect(normaliseFailureLabel('FM-1.6')).toBe('other');
    expect(normaliseFailureLabel('')).toBe('other');
    expect(normaliseFailureLabel('other')).toBe('other');
    // An id followed by a different mode's name matches neither reading.
    expect(normaliseFailureLabel('FM-2.4 Step Repetition')).toBe('other');
  });

  it('accepts an id followed by its own name', () => {
    expect(normaliseFailureLabel('FM-2.4 Information Withholding')).toBe('FM-2.4');
    expect(normaliseFailureLabel('FM-1.3: Step Repetition')).toBe('FM-1.3');
  });

  it('keeps undefined as undefined', () => {
    expect(normaliseFailureLabel(undefined)).toBeUndefined();
    expect(normaliseFailureLabel()).toBeUndefined();
  });
});

// ─── Issue ledger ────────────────────────────────────────────────────────────

describe('issueLedger (ADIAS arXiv 2608.06410, CIG arXiv 2610.05039)', () => {
  it('leaves attempts with no failure label out', () => {
    expect(issueLedger([att('a1', 1, 'REJECTED'), att('a2', 2, 'REGRESSED', { diagnosis: { categories: ['tools'] } })])).toEqual([]);
  });

  it('merges two spellings of one mode into one issue with a stable key (ADIAS issue identity)', () => {
    const issues = issueLedger([
      att('a1', 1, 'REJECTED', lbl('fm-2.4')),
      att('a2', 2, 'REGRESSED', lbl('Information Withholding')),
    ]);
    expect(issues).toHaveLength(1);
    const i = issues[0]!;
    expect(i.label).toBe('FM-2.4');
    expect(i.target).toEqual({ kind: 'skill', name: 'alpha' });
    expect(i.interventions).toEqual(['a1', 'a2']);
    expect(i.outcomes).toEqual(['REJECTED', 'REGRESSED']);
    expect(i.open).toBe(true);
    // key = sha([kind, name, label]) as finding-identity defines sha.
    expect(i.key).toBe(refSha(['skill', 'alpha', 'FM-2.4']));
  });

  it('does not let the target path change the key', () => {
    const a = issueLedger([att('a1', 1, 'REJECTED', { ...lbl('FM-1.3'), target: { kind: 'skill', name: 'alpha', path: 'x/SKILL.md' } })]);
    const b = issueLedger([att('b1', 1, 'REJECTED', { ...lbl('FM-1.3'), target: { kind: 'skill', name: 'alpha', path: 'y/SKILL.md' } })]);
    expect(a[0]!.key).toBe(b[0]!.key);
    expect(a[0]!.key).toBe(refSha(['skill', 'alpha', 'FM-1.3']));
  });

  it('keeps the same label on two targets as two issues, sorted by kind then name', () => {
    const issues = issueLedger([
      att('s1', 1, 'REJECTED', lbl('FM-1.3')),
      att('g1', 2, 'REJECTED', { ...lbl('FM-1.3'), kind: 'agent', name: 'zeta' }),
    ]);
    expect(issues.map((i) => [i.target.kind, i.target.name])).toEqual([['agent', 'zeta'], ['skill', 'alpha']]);
    expect(issues[0]!.key).not.toBe(issues[1]!.key);
  });

  it('is open until an intervention is IMPROVED', () => {
    const closed = issueLedger([att('a1', 1, 'REJECTED', lbl('FM-3.2')), att('a2', 2, 'IMPROVED', lbl('FM-3.2'))]);
    expect(closed[0]!.open).toBe(false);
    const open = issueLedger([att('a1', 1, 'NEUTRAL', lbl('FM-3.2')), att('a2', 2, 'HELD', lbl('FM-3.2'))]);
    expect(open[0]!.open).toBe(true);
  });

  it('orders interventions by instant, not by input order or string (zone offsets)', () => {
    // 2026-12-05T10:00:00+02:00 is 08:00Z, earlier than 2026-12-05T09:00:00Z.
    const late = { ...att('late', 0, 'REJECTED', lbl('FM-1.1')), createdAt: '2026-12-05T09:00:00Z' };
    const early = { ...att('early', 0, 'REGRESSED', lbl('FM-1.1')), createdAt: '2026-12-05T10:00:00+02:00' };
    expect(issueLedger([late, early])[0]!.interventions).toEqual(['early', 'late']);
  });

  it('counts a repeated line (same id) once', () => {
    const a = att('a1', 1, 'REJECTED', lbl('FM-1.3'));
    expect(issueLedger([a, a])[0]!.interventions).toEqual(['a1']);
  });

  it('never returns the raw label text: an unknown label becomes other', () => {
    const issues = issueLedger([att('a1', 1, 'REJECTED', lbl('private words here'))]);
    expect(issues[0]!.label).toBe('other');
    expect(JSON.stringify(issues)).not.toContain('private words here');
  });
});

// ─── Failed retry runs ───────────────────────────────────────────────────────

describe('failedRetryRuns (QueenBee arXiv 2606.27492: repeatedly refuted directions)', () => {
  it('returns the trailing run of REJECTED, REGRESSED, FAILED with the categories tried', () => {
    const runs = failedRetryRuns([
      att('a1', 1, 'IMPROVED'),
      att('a2', 2, 'REJECTED', { diagnosis: { categories: ['tools'] } }),
      att('a3', 3, 'REGRESSED', { diagnosis: { categories: ['context', 'tools'] } }),
      att('a4', 4, 'FAILED'),
    ]);
    expect(runs).toEqual([{
      target: { kind: 'skill', name: 'alpha' },
      attemptIds: ['a2', 'a3', 'a4'],
      outcomes: ['REJECTED', 'REGRESSED', 'FAILED'],
      // Union in CHANGE_CATEGORIES order (roles, routing, context, tools, ...).
      categories: ['context', 'tools'],
    }]);
  });

  it('uses time order, not input order', () => {
    const runs = failedRetryRuns([att('a4', 4, 'FAILED'), att('a2', 2, 'REJECTED'), att('a1', 1, 'IMPROVED'), att('a3', 3, 'REGRESSED')]);
    expect(runs[0]!.attemptIds).toEqual(['a2', 'a3', 'a4']);
  });

  it('reports nothing when the latest attempt broke the run', () => {
    expect(failedRetryRuns([att('a1', 1, 'REJECTED'), att('a2', 2, 'REJECTED'), att('a3', 3, 'NEUTRAL')])).toEqual([]);
  });

  it('treats HELD as the end of a run', () => {
    expect(failedRetryRuns([att('a1', 1, 'REJECTED'), att('a2', 2, 'HELD'), att('a3', 3, 'FAILED')])).toEqual([]);
  });

  it('applies minRun (default 2)', () => {
    const one = [att('a1', 1, 'IMPROVED'), att('a2', 2, 'REJECTED')];
    expect(failedRetryRuns(one)).toEqual([]);
    expect(failedRetryRuns(one, 1)).toHaveLength(1);
    const two = [att('a1', 1, 'FAILED'), att('a2', 2, 'REJECTED')];
    expect(failedRetryRuns(two)).toHaveLength(1);
    expect(failedRetryRuns(two, 3)).toEqual([]);
  });

  it('does not count a repeated line twice', () => {
    const a = att('a2', 2, 'REJECTED');
    expect(failedRetryRuns([att('a1', 1, 'IMPROVED'), a, a])).toEqual([]);
  });

  it('works per target, sorted by kind then name', () => {
    const runs = failedRetryRuns([
      att('s1', 1, 'REJECTED'), att('s2', 2, 'FAILED'),
      att('g1', 1, 'REGRESSED', { kind: 'agent', name: 'zeta' }), att('g2', 2, 'REGRESSED', { kind: 'agent', name: 'zeta' }),
    ]);
    expect(runs.map((r) => r.target.kind + ' ' + r.target.name)).toEqual(['agent zeta', 'skill alpha']);
  });
});

// ─── Phase ───────────────────────────────────────────────────────────────────

describe('improvementPhase: shape', () => {
  it('gives the phase with zero stats and no findings for no attempts', () => {
    const p = improvementPhase({ attempts: [], nowMs: NOW });
    expect(p.id).toBe('improvement');
    expect(p.title).toBe('Self-improvement ledger');
    expect(STAGES).toContain(p.stage);
    // A replay of past attempts: the stage of the replay and runtime-passes phases.
    expect(p.stage).toBe('NREM');
    expect(p.findings).toEqual([]);
    expect(p.stats).toEqual({
      attempts: 0, targets: 0,
      BASELINE: 0, IMPROVED: 0, REGRESSED: 0, NEUTRAL: 0, REJECTED: 0, FAILED: 0, HELD: 0,
      'tamper-labelled': 0, held: 0, 'open issues': 0, 'parse errors': 0,
    });
    expect(p.summary.length).toBeGreaterThan(0);
    expect(p.summary.trim().split(/\.\s/)).toHaveLength(1);
  });

  it('cites the papers its rules come from', () => {
    const arxiv = improvementPhase({ attempts: [], nowMs: NOW }).papers.map((x) => x.arxiv);
    for (const id of ['2612.12732', '2505.22954', '2503.13657', '2608.06410', '2610.05039']) expect(arxiv).toContain(id);
    for (const x of improvementPhase({ attempts: [], nowMs: NOW }).papers) expect(x.use.length).toBeGreaterThan(0);
  });

  it('counts attempts, targets and each outcome label, a repeated line once, and passes parse errors through', () => {
    const dup = att('n1', 4, 'NEUTRAL');
    const p = improvementPhase({
      attempts: [
        att('b1', 1, 'BASELINE'), att('i1', 2, 'IMPROVED'), att('r1', 3, 'REGRESSED'), dup, dup,
        att('j1', 5, 'REJECTED', { name: 'beta' }), att('j2', 6, 'REJECTED', { name: 'beta' }), att('f1', 7, 'FAILED', { kind: 'agent', name: 'beta' }),
        att('h1', 20, 'HELD', { name: 'gamma' }),
      ],
      nowMs: NOW,
      parseErrors: 3,
    });
    // 9 lines, n1 twice -> 8 attempts; targets skill alpha, skill beta, agent beta, skill gamma -> 4.
    expect(p.stats).toMatchObject({
      attempts: 8, targets: 4,
      BASELINE: 1, IMPROVED: 1, REGRESSED: 1, NEUTRAL: 1, REJECTED: 2, FAILED: 1, HELD: 1,
      'parse errors': 3,
    });
  });
});

describe('improvementPhase: failed retry runs (arXiv 2606.27492, 2612.12732)', () => {
  it('raises retry-<n> with the spec title, action and the outcomes and categories in the detail', () => {
    const p = improvementPhase({
      attempts: [
        att('a1', 1, 'IMPROVED'),
        att('a2', 2, 'REJECTED', { diagnosis: { categories: ['tools'] } }),
        att('a3', 3, 'REGRESSED', { diagnosis: { categories: ['context', 'tools'] } }),
        att('a4', 4, 'FAILED'),
      ],
      nowMs: NOW,
    });
    const f = p.findings.filter((x) => x.id.startsWith('retry-'));
    expect(f).toHaveLength(1);
    expect(f[0]!.id).toBe('retry-1');
    expect(f[0]!.severity).toBe('review');
    expect(f[0]!.title).toBe('Repeated failed attempts on skill alpha');
    expect(f[0]!.action).toBe('Read these attempts before proposing another change of the same kind; change the diagnosis, not only the edit.');
    expect(f[0]!.detail).toContain('REJECTED, REGRESSED, FAILED');
    expect(f[0]!.detail).toContain('context, tools');
  });
});

describe('improvementPhase: integrity labels (arXiv 2505.22954 objective hacking)', () => {
  it('raises one tamper-<n> per target, naming the labels, numbered by kind then name', () => {
    const p = improvementPhase({
      attempts: [
        att('a1', 1, 'IMPROVED', { tamper: ['own-test-edited'] }),
        att('a2', 2, 'IMPROVED', { tamper: ['own-test-edited', 'protected-path-touched'] }),
        att('a3', 3, 'NEUTRAL'),
        att('z1', 1, 'IMPROVED', { kind: 'agent', name: 'zeta', tamper: ['self-judged'] }),
      ],
      nowMs: NOW,
    });
    const f = p.findings.filter((x) => x.id.startsWith('tamper-'));
    expect(f.map((x) => x.id)).toEqual(['tamper-1', 'tamper-2']);
    // 'agent' sorts before 'skill'.
    expect(f[0]!.title).toContain('agent zeta');
    expect(f[0]!.detail).toContain('self-judged');
    expect(f[1]!.title).toContain('skill alpha');
    expect(f[1]!.detail).toContain('own-test-edited');
    expect(f[1]!.detail).toContain('protected-path-touched');
    for (const x of f) expect(x.severity).toBe('review');
    // Three attempts carry labels.
    expect(p.stats['tamper-labelled']).toBe(3);
  });
});

describe('improvementPhase: held attempts', () => {
  // NOW is 2026-12-31T00:00Z. Day 15 = 12-16 (15 days old), day 16 = 12-17
  // (exactly 14 days), day 17 = 12-18 (13 days).
  const attempts = [att('h15', 15, 'HELD'), att('h14', 16, 'HELD'), att('h13', 17, 'HELD', { name: 'beta' })];

  it('lists HELD attempts strictly older than 14 days by default', () => {
    const p = improvementPhase({ attempts, nowMs: NOW });
    const f = p.findings.filter((x) => x.id === 'held');
    expect(f).toHaveLength(1);
    expect(f[0]!.severity).toBe('info');
    expect(f[0]!.detail).toContain('skill alpha');
    expect(f[0]!.detail).toContain('15 days');
    expect(f[0]!.detail).not.toContain('beta');
    expect(p.stats.held).toBe(1);
    expect(p.stats.HELD).toBe(3);
  });

  it('honours heldDays', () => {
    const p = improvementPhase({ attempts, nowMs: NOW, heldDays: 10 });
    expect(p.stats.held).toBe(3);
    expect(improvementPhase({ attempts, nowMs: NOW, heldDays: 20 }).findings.filter((x) => x.id === 'held')).toEqual([]);
  });
});

describe('improvementPhase: open issues (ADIAS arXiv 2608.06410)', () => {
  it('raises issue-<n> for open issues with two or more interventions and counts every open issue', () => {
    const p = improvementPhase({
      attempts: [
        att('a1', 1, 'REJECTED', lbl('FM-1.3')), att('a2', 2, 'NEUTRAL', lbl('Step Repetition')),
        att('b1', 1, 'REGRESSED', { ...lbl('FM-1.3'), name: 'beta' }),
        att('g1', 1, 'REJECTED', { ...lbl('2.4'), name: 'gamma' }), att('g2', 2, 'IMPROVED', { ...lbl('2.4'), name: 'gamma' }), att('g3', 3, 'REGRESSED', { ...lbl('2.4'), name: 'gamma' }),
      ],
      nowMs: NOW,
    });
    const f = p.findings.filter((x) => x.id.startsWith('issue-'));
    expect(f).toHaveLength(1);
    expect(f[0]!.id).toBe('issue-1');
    expect(f[0]!.severity).toBe('review');
    expect(f[0]!.title).toContain('FM-1.3');
    expect(f[0]!.title).toContain('skill alpha');
    expect(f[0]!.detail).toContain('REJECTED, NEUTRAL');
    // alpha FM-1.3 (2 interventions) and beta FM-1.3 (1) are open; gamma FM-2.4 has an IMPROVED.
    expect(p.stats['open issues']).toBe(2);
  });
});

describe('improvementPhase: prediction calibration (arXiv 2610.14662)', () => {
  const withPred = (id: string, day: number, expectedDelta: number, delta: number) =>
    att(id, day, delta > 0 ? 'IMPROVED' : 'REGRESSED', { parentId: 'p', prediction: { expectedDelta }, delta });

  it('stays silent below n = 3', () => {
    const p = improvementPhase({ attempts: [withPred('c1', 1, 0.3, 0.1), withPred('c2', 2, 0.2, 0.25)], nowMs: NOW });
    expect(p.findings.filter((x) => x.id === 'calibration')).toEqual([]);
  });

  it('reports mean absolute and signed error at n = 3 (positive = over-optimistic)', () => {
    // errors expected - actual: 0.3-0.1 = 0.2; 0.2-0.25 = -0.05; 0.1-(-0.05) = 0.15.
    // mean |e| = 0.4/3 = 0.1333 -> 0.133; mean e = 0.3/3 = 0.1;
    // signs agree for c1 and c2, not c3 -> 2/3 = 66.667%.
    const p = improvementPhase({ attempts: [withPred('c1', 1, 0.3, 0.1), withPred('c2', 2, 0.2, 0.25), withPred('c3', 3, 0.1, -0.05)], nowMs: NOW });
    const f = p.findings.filter((x) => x.id === 'calibration');
    expect(f).toHaveLength(1);
    expect(f[0]!.severity).toBe('info');
    expect(f[0]!.title).toContain('3 attempts');
    expect(f[0]!.detail).toContain('Mean absolute error 0.133');
    expect(f[0]!.detail).toContain('mean signed error 0.1 ');
    expect(f[0]!.detail).toContain('over-optimistic');
    expect(f[0]!.detail).toContain('66.667%');
    expect(f[0]!.detail).not.toContain('NaN');
  });
});

describe('improvementPhase: stepping stones (DGM parent weights, arXiv 2505.22954)', () => {
  // Target alpha: A (0.6, BASELINE) with three functioning children B (0.4),
  // C (0.65), D (0.62). DGM weight sigma(10(a - 0.5)) / (1 + children):
  //   A sigma(1)/4   = 0.731059/4 = 0.182765
  //   B sigma(-1)/1  = 0.268941
  //   C sigma(1.5)/1 = 0.817574
  //   D sigma(1.2)/1 = 0.768525
  // sum 2.037805; normalised C 0.401, D 0.377, B 0.132, A 0.090.
  // Top 3: C, D, B. The lower-scoring B (0.4) outranks A (0.6).
  // Ids have attemptId's form (16 hex characters), so the finding prints them.
  const [A, B, C, D] = ['aaaaaaaaaaaaaaaa', 'bbbbbbbbbbbbbbbb', 'cccccccccccccccc', 'dddddddddddddddd'];
  const alpha = [
    att(A, 1, 'BASELINE', { scoreAfter: 0.6 }),
    att(B, 2, 'REGRESSED', { parentId: A, scoreBefore: 0.6, scoreAfter: 0.4 }),
    att(C, 3, 'IMPROVED', { parentId: A, scoreBefore: 0.6, scoreAfter: 0.65 }),
    att(D, 4, 'IMPROVED', { parentId: A, scoreBefore: 0.6, scoreAfter: 0.62 }),
  ];
  // Target beta: two scored variants and a FAILED one with a score: not a scored variant.
  const beta = [
    att('E', 1, 'BASELINE', { name: 'beta', scoreAfter: 0.5 }),
    att('F', 2, 'IMPROVED', { name: 'beta', parentId: 'E', scoreAfter: 0.7 }),
    att('G', 3, 'FAILED', { name: 'beta', parentId: 'F', scoreAfter: 0.9 }),
  ];

  it('lists the top 3 for a target with 3 or more scored variants, with the spec action', () => {
    const p = improvementPhase({ attempts: [...alpha, ...beta], nowMs: NOW });
    const f = p.findings.filter((x) => x.id.startsWith('stones-'));
    expect(f).toHaveLength(1);
    expect(f[0]!.id).toBe('stones-1');
    expect(f[0]!.severity).toBe('info');
    expect(f[0]!.title).toContain('skill alpha');
    expect(f[0]!.action).toBe('Extend from one of these rather than only from the latest version');
    const d = f[0]!.detail;
    const pos = [C, D, B].map((s) => d.indexOf(s + ' ('));
    expect(pos.every((x) => x >= 0)).toBe(true);
    expect(pos[0]! < pos[1]! && pos[1]! < pos[2]!).toBe(true);
    expect(d).not.toContain(A);
    expect(d).toContain('weight 0.401');
    expect(d).toContain('weight 0.377');
    expect(d).toContain('weight 0.132');
    expect(d).toContain('4 scored variants');
  });

  it('names a variant by its date when its id is not a content hash', () => {
    // Same scores as above, ids not in attemptId's form: C (day 3 = 2026-12-04), D (12-05), B (12-03).
    const odd = [
      att('root-x', 1, 'BASELINE', { scoreAfter: 0.6 }),
      att('kid-b', 2, 'REGRESSED', { parentId: 'root-x', scoreAfter: 0.4 }),
      att('kid-c', 3, 'IMPROVED', { parentId: 'root-x', scoreAfter: 0.65 }),
      att('kid-d', 4, 'IMPROVED', { parentId: 'root-x', scoreAfter: 0.62 }),
    ];
    const d = improvementPhase({ attempts: odd, nowMs: NOW }).findings.find((x) => x.id === 'stones-1')!.detail;
    expect(d).not.toContain('kid-');
    const pos = ['variant of 2026-12-04', 'variant of 2026-12-05', 'variant of 2026-12-03'].map((s) => d.indexOf(s));
    expect(pos.every((x) => x >= 0)).toBe(true);
    expect(pos[0]! < pos[1]! && pos[1]! < pos[2]!).toBe(true);
  });
});

describe('improvementPhase: privacy and determinism', () => {
  const SENTINELS = ['SENTINEL-NOTE', 'SENTINEL-SUMMARY', 'SENTINEL-LABEL', 'SENTINEL-RATIONALE', 'SENTINEL-REASON', 'SENTINEL-PATH', 'SENTINEL-PROPOSER', 'SENTINEL-VERIFIER', 'SENTINEL-ID'];
  const mk = (id: string, day: number, outcome: OutcomeLabel, extra: Over = {}): AttemptRecord => att('SENTINEL-ID-' + id, day, outcome, {
    notes: 'SENTINEL-NOTE',
    diagnosis: { failureLabel: 'SENTINEL-LABEL', categories: ['instructions'], summary: 'SENTINEL-SUMMARY' },
    prediction: { expectedDelta: 0.1, rationale: 'SENTINEL-RATIONALE' },
    gate: { decision: 'reject', reasons: ['SENTINEL-REASON'] },
    target: { kind: 'skill', name: 'alpha', path: 'SENTINEL-PATH/SKILL.md' },
    proposer: 'SENTINEL-PROPOSER',
    verifier: 'SENTINEL-VERIFIER',
    tamper: ['self-judged'],
    ...extra,
  });
  // Built so that every finding kind fires: three scored variants (p1, p3, p4:
  // stones), a HELD attempt 27 days old (held), three predicted and measured
  // deltas (calibration), one 'other' issue with six interventions and no
  // IMPROVED (issue), tamper labels on every attempt (tamper), and the last
  // two attempts REJECTED then FAILED (retry).
  const P1 = 'SENTINEL-ID-p1';
  const attempts = [
    mk('p1', 1, 'BASELINE', { scoreAfter: 0.5, delta: 0.05 }),
    mk('p2', 2, 'REGRESSED', { parentId: P1, scoreAfter: 0.45 }),
    mk('p3', 3, 'HELD', { parentId: P1, scoreAfter: 0.55 }),
    mk('p4', 4, 'NEUTRAL', { parentId: P1, scoreAfter: 0.5, delta: 0 }),
    mk('p5', 5, 'REJECTED', { parentId: P1, delta: -0.1 }),
    mk('p6', 6, 'FAILED', { parentId: P1 }),
  ];

  it('copies no note, summary, raw label, rationale, gate reason, path, proposer or verifier into the phase', () => {
    const p = improvementPhase({ attempts, nowMs: NOW });
    // Every finding kind is present, so the scan covers all of them.
    const kinds = new Set(p.findings.map((f) => f.id.replace(/-\d+$/, '')));
    expect([...kinds].sort()).toEqual(['calibration', 'held', 'issue', 'retry', 'stones', 'tamper']);
    const text = JSON.stringify(p);
    for (const s of SENTINELS) expect(text).not.toContain(s);
  });

  it('names no memory and cites no evidence in any finding; finding ids are unique', () => {
    const p = improvementPhase({ attempts, nowMs: NOW });
    for (const f of p.findings) {
      expect(f.memoryIds).toEqual([]);
      expect(f.evidence).toEqual([]);
    }
    expect(new Set(p.findings.map((f) => f.id)).size).toBe(p.findings.length);
  });

  it('gives the same phase for the same attempts in another input order', () => {
    const a = improvementPhase({ attempts, nowMs: NOW });
    const b = improvementPhase({ attempts: [...attempts].reverse(), nowMs: NOW });
    expect(b).toEqual(a);
  });

  it('writes a target name in a withheld class as (withheld name)', () => {
    // 'private' and 'credential' are withheld classes of memory-docs isWithheldText.
    const p = improvementPhase({
      attempts: [
        att('w1', 1, 'REJECTED', { kind: 'memory-rule', name: 'private-notes-rule', tamper: ['self-judged'] }),
        att('w2', 2, 'FAILED', { kind: 'memory-rule', name: 'private-notes-rule' }),
      ],
      nowMs: NOW,
    });
    expect(p.findings.length).toBeGreaterThanOrEqual(2);
    expect(JSON.stringify(p)).not.toContain('private-notes-rule');
    expect(p.findings.find((f) => f.id === 'retry-1')!.title).toBe('Repeated failed attempts on memory-rule (withheld name)');
  });

  it('keeps NaN out of the stats', () => {
    const p = improvementPhase({ attempts, nowMs: NOW });
    for (const v of Object.values(p.stats)) if (typeof v === 'number') expect(Number.isFinite(v)).toBe(true);
  });
});
