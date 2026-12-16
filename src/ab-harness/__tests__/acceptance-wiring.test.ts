/**
 * Advisory acceptance gate wired into runAB (src/ab-harness/coordinator.ts).
 *
 * Spec (ab-acceptance): after the sign-test verdict and before commit/abort,
 * unless feature_flags.acceptance_gate_disabled is true (or the
 * acceptanceGate option overrides it), runAB pairs the outcomes by session,
 * calls decideAcceptance (open-range scores reach SAGE as the sign of each
 * paired difference with rho taken over all paired sessions, rhoBase 'all';
 * binary scores unchanged with the paper's rho = l/n_S, rhoBase 'solved'),
 * records verdict.acceptance, and warns
 * 'Acceptance gate: <decision> (SAGE/PACE): <first reason>' when the sign test
 * says commit-B and the gate does not commit. The commit decision is
 * unchanged. A gate error becomes a warning and never fails the experiment.
 *
 * Expected numbers below are derived by hand from the rules in
 * arXiv 2609.36043 (SAGE) and arXiv 2606.08106 (PACE) with the gate's
 * defaults (SAGE lambda = 1, alpha = 0.05, tau = 0.05; PACE bet = 0.5,
 * alpha = 0.05 so the wealth threshold is 1/0.05 = 20), and from the sign
 * test rules in src/ab-harness/stats.ts (two-sided binomial, ties = half-win,
 * commit-B iff meanDelta > noise floor and p < alpha, minimum 10 sessions).
 *
 * The flag reader and the gate are partially mocked: the flag so that
 * "on by default" does not depend on the operator's local
 * .claude/gsd-skill-creator.json, the gate only to observe its input and to
 * plant one failure. Both pass through to the real code otherwise.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { promises as fs } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import type { AcceptanceOptions } from '../../self-improvement/acceptance-gate.js';
import type { ItemScore } from '../../self-improvement/types.js';

// ─── Partial mocks ───────────────────────────────────────────────────────────

const state = vi.hoisted(() => ({
  /** Value the kill switch reads as. */
  gateDisabled: false,
  /** Key paths readBooleanFlag was asked for. */
  flagReads: [] as string[][],
  /** When set, the next decideAcceptance call throws this message. */
  throwNext: null as string | null,
  /** Arguments of each decideAcceptance call. */
  gateCalls: [] as Array<{ items: ItemScore[]; opts: AcceptanceOptions | undefined }>,
}));

vi.mock('../../settings/read-settings.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../settings/read-settings.js')>();
  return {
    ...actual,
    readBooleanFlag: (keyPath: readonly string[], candidatePaths?: readonly string[]): boolean => {
      state.flagReads.push([...keyPath]);
      if (keyPath.length === 2 && keyPath[0] === 'feature_flags' && keyPath[1] === 'acceptance_gate_disabled') {
        return state.gateDisabled;
      }
      return actual.readBooleanFlag(keyPath, candidatePaths);
    },
  };
});

vi.mock('../../self-improvement/acceptance-gate.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../self-improvement/acceptance-gate.js')>();
  return {
    ...actual,
    decideAcceptance: (items: readonly ItemScore[], opts?: AcceptanceOptions) => {
      state.gateCalls.push({ items: items.map((it) => ({ ...it })), opts });
      if (state.throwNext !== null) {
        const msg = state.throwNext;
        state.throwNext = null;
        throw new Error(msg);
      }
      return actual.decideAcceptance(items, opts);
    },
  };
});

// Imported after the mocks are registered (vi.mock is hoisted above imports).
import { runAB, type RunABOptions } from '../coordinator.js';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const BASE_CONTENT = [
  '# Acceptance Wiring Skill',
  '## Description',
  'Deterministic fixture body for the advisory acceptance gate tests.',
  '## Instructions',
  'Follow the JSON schema precisely.',
  'Use only the allowed keys.',
  'Return a complete object.',
  '## Example output',
  '{"status": "ok", "items": [], "count": 0}',
  '## Notes',
  'The score is driven by the test runner, not by this content.',
  'Both variants share this long base so the M4 delta bound holds.',
].join('\n');

const PARENT_BODY = BASE_CONTENT + '\n## Variant\nThis is the trunk (A) version.\n';
const VARIANT_BODY = BASE_CONTENT + '\n## Variant\nThis is the variant (B) version.\n';

const GATE_WARNING_PREFIX = 'Acceptance gate: ';
const GATE_ERROR_PREFIX = 'Acceptance gate error: ';

/**
 * Scorer from a per-session table. Records the session indices it saw so a
 * test can check they are 1..n (M4 explore numbers a fresh branch's sessions
 * exploreSessionCount + i + 1).
 */
function tableScorer(score: (session: number, variant: 'A' | 'B') => number, seen: Set<number>) {
  return async (_body: string, idx: number, variant: 'A' | 'B'): Promise<string> => {
    seen.add(idx);
    return String(score(idx, variant));
  };
}

function range(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i + 1);
}

let tmpDir: string;

async function run(extra: Partial<RunABOptions> & Pick<RunABOptions, 'runSkill'>) {
  const trunkPath = join(tmpDir, 'skill.md');
  await fs.writeFile(trunkPath, PARENT_BODY, 'utf8');
  const result = await runAB({
    skillName: 'acceptance-wiring',
    trunkBody: PARENT_BODY,
    variantBody: VARIANT_BODY,
    trunkPath,
    tractability: 'tractable',
    alpha: 0.10,
    baseNoiseFloor: 2.0,
    branchesDir: join(tmpDir, 'branches'),
    traceDir: join(tmpDir, 'traces'),
    settings: { enabled: true },
    ...extra,
  });
  return { result, trunkPath };
}

function gateWarnings(warnings: readonly string[]): string[] {
  return warnings.filter((w) => w.startsWith(GATE_WARNING_PREFIX));
}

beforeEach(async () => {
  tmpDir = join(tmpdir(), `ab-acceptance-wiring-${randomUUID()}`);
  await fs.mkdir(tmpDir, { recursive: true });
  state.gateDisabled = false;
  state.flagReads = [];
  state.throwNext = null;
  state.gateCalls = [];
});

afterEach(async () => {
  await fs.rm(tmpDir, { recursive: true, force: true });
});

// ─── On by default ───────────────────────────────────────────────────────────

describe('acceptance gate is on by default (kill switch acceptance_gate_disabled unset)', () => {
  it('records verdict.acceptance and reads the kill switch at feature_flags.acceptance_gate_disabled', async () => {
    const seen = new Set<number>();
    const { result } = await run({
      samplesPerVariant: 15,
      runSkill: tableScorer((_s, v) => (v === 'A' ? 40 : 50), seen),
    });
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;
    expect(state.flagReads).toContainEqual(['feature_flags', 'acceptance_gate_disabled']);
    expect(state.gateCalls).toHaveLength(1);
    // 15 sessions paired by session id: one ItemScore per session.
    expect(state.gateCalls[0]!.items).toHaveLength(15);
    expect(result.verdict.acceptance).toBeDefined();
    const acc = result.verdict.acceptance!;
    expect(['commit', 'reject', 'hold']).toContain(acc.decision);
    expect(acc.reasons.length).toBeGreaterThan(0);
  });
});

// ─── Sign test commits, gate holds: warning, commit unchanged ────────────────

describe('sign test commits but the gate holds: advisory warning (arXiv 2609.36043, 2606.08106)', () => {
  it('constant trunk 40 vs 50 over 15 sessions: each paired difference is a win, SAGE and PACE commit, no warning', async () => {
    // Scores are not binary, so SAGE reads the sign of each paired difference:
    // 50 > 40 on all 15 sessions gives 15 wins (before 0, after 1).
    // SAGE: w = 15, l = 0, m = 15, rho = l/n = 0/15 = 0 (rhoBase 'all'), delta_lambda = 15,
    //   p_lambda = Pr[Bin(15, 1/2) >= 15] = 1/32768 < 0.05: commit.
    // PACE: every session is a discordant win (50 > 40); wealth 1.5^k first
    //   reaches 20 at k = 8 (1.5^7 = 17.09, 1.5^8 = 25.62890625), so PACE
    //   commits after 8 discordant items (arXiv 2606.08106 worked example).
    // Gate: both commit. Sign test: meanDelta = 10 > floor 2.0, 15/15 wins,
    //   p = 2 * 0.5^15 = 6.1e-5 < 0.10: commit-B. They agree: no warning.
    // (Under the earlier median-threshold rule every trunk item counted as
    // solved, SAGE saw w = 0 and the gate held on a uniform gain.)
    const seen = new Set<number>();
    const { result, trunkPath } = await run({
      samplesPerVariant: 15,
      runSkill: tableScorer((_s, v) => (v === 'A' ? 40 : 50), seen),
    });
    expect([...seen].sort((a, b) => a - b)).toEqual(range(15));
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;
    expect(state.gateCalls[0]!.opts?.sageItems?.every((it) => it.before === 0 && it.after === 1)).toBe(true);
    expect(state.gateCalls[0]!.opts?.sage?.rhoBase).toBe('all');

    const acc = result.verdict.acceptance!;
    expect(acc.decision).toBe('commit');
    expect(acc.sage).toMatchObject({ w: 15, l: 0, deltaLambda: 15, rho: 0 });
    expect(acc.sage.pLambda).toBeCloseTo(1 / 32768, 12);
    expect(acc.pace.discordant).toBe(8);
    expect(acc.pace.wealth).toBeCloseTo(25.62890625, 10);

    expect(result.verdict.decision).toBe('commit-B');
    expect(result.committed).toBe(true);
    expect(await fs.readFile(trunkPath, 'utf8')).toBe(VARIANT_BODY);
    expect(gateWarnings(result.verdict.warnings)).toEqual([]);
    // The E-4 caveat is still there.
    expect(result.verdict.warnings.some((w) => w.includes('E-4'))).toBe(true);
  });

  it('binary scores, 2 regressions then 10 wins: rho = 2/2 exceeds tau, gate holds while the sign test commits', async () => {
    // Sessions 1-2: A = 1, B = 0 (regressions). Sessions 3-12: A = 0, B = 1 (wins).
    // Binary scores, so the pass threshold is 1.
    // SAGE: w = 10, l = 2, n_S = 2 (only sessions 1-2 are solved by A),
    //   delta_lambda = 10 - 1*2 = 8 > 0,
    //   p_lambda = Pr[Bin(12, 1/2) >= 10] = (C(12,10) + C(12,11) + C(12,12)) / 2^12
    //            = (66 + 12 + 1) / 4096 = 79/4096 < 0.05,
    //   rho = 2/2 = 1 > tau = 0.05, so SAGE abstains.
    //   Reject needs l > lambda*w: 2 > 10 is false, so not a reject.
    // PACE: two losses then ten wins, wealth 0.5 * 0.5 * 1.5^10
    //   = 0.25 * 57.6650390625 = 14.416259765625 < 20 after all 12 discordant
    //   items: PACE continues. Gate: hold.
    // Sign test (floor 0.1): meanA = 2/12, meanB = 10/12, delta = 8/12 > 0.1;
    //   10 wins of 12, p = 2 * Pr[Bin(12, 1/2) <= 2] = 2 * 79/4096 = 0.0386 < 0.10:
    //   commit-B.
    const seen = new Set<number>();
    const { result } = await run({
      samplesPerVariant: 12,
      baseNoiseFloor: 0.1,
      runSkill: tableScorer((s, v) => (s <= 2 ? (v === 'A' ? 1 : 0) : (v === 'A' ? 0 : 1)), seen),
    });
    expect([...seen].sort((a, b) => a - b)).toEqual(range(12));
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;
    expect(state.gateCalls[0]!.opts?.sageItems).toEqual(state.gateCalls[0]!.items);

    const acc = result.verdict.acceptance!;
    expect(acc.decision).toBe('hold');
    expect(acc.sage.w).toBe(10);
    expect(acc.sage.l).toBe(2);
    expect(acc.sage.deltaLambda).toBe(8);
    expect(acc.sage.rho).toBe(1);
    // Binary scores keep the paper's denominator n_S (items A solves).
    expect(acc.sage.rhoBase).toBe('solved');
    expect(state.gateCalls[0]!.opts?.sage?.rhoBase).toBe('solved');
    expect(acc.sage.pLambda).toBeCloseTo(79 / 4096, 10);
    expect(acc.pace.discordant).toBe(12);
    expect(acc.pace.wealth).toBeCloseTo(14.416259765625, 10);

    expect(result.verdict.decision).toBe('commit-B');
    expect(result.committed).toBe(true);
    const gw = gateWarnings(result.verdict.warnings);
    expect(gw).toEqual(['Acceptance gate: hold (SAGE/PACE): ' + acc.reasons[0]]);
  });
});

// ─── Gate agrees: no warning ─────────────────────────────────────────────────

describe('gate commits alongside the sign test: no acceptance warning (arXiv 2609.36043, 2606.08106)', () => {
  it('binary scores, 8 wins then 4 ties: p_lambda = 1/256 (the paper\'s 8-to-0 example), gate commits', async () => {
    // Sessions 1-8: A = 0, B = 1 (wins). Sessions 9-12: A = 1, B = 1 (ties).
    // Binary scores, threshold 1. SAGE: w = 8, l = 0, n_S = 4,
    //   delta_lambda = 8, rho = 0/4 = 0, p_lambda = Pr[Bin(8, 1/2) >= 8]
    //   = 1/256 = 0.00390625 < 0.05: commit.
    // PACE: 8 straight discordant wins, wealth 1.5^8 = 25.62890625 >= 20: commit.
    // Gate: both commit, decision commit.
    // Sign test (floor 0.1): meanA = 4/12, meanB = 1, delta = 0.667 > 0.1;
    //   wins = 8 + 4*0.5 = 10 of 12, p = 2 * 79/4096 = 0.0386 < 0.10: commit-B.
    const seen = new Set<number>();
    const { result } = await run({
      samplesPerVariant: 12,
      baseNoiseFloor: 0.1,
      runSkill: tableScorer((s, v) => (s <= 8 ? (v === 'A' ? 0 : 1) : 1), seen),
    });
    expect([...seen].sort((a, b) => a - b)).toEqual(range(12));
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;
    expect(state.gateCalls[0]!.opts?.sageItems).toEqual(state.gateCalls[0]!.items);

    const acc = result.verdict.acceptance!;
    expect(acc.decision).toBe('commit');
    expect(acc.sage.w).toBe(8);
    expect(acc.sage.l).toBe(0);
    expect(acc.sage.deltaLambda).toBe(8);
    expect(acc.sage.rho).toBe(0);
    expect(acc.sage.pLambda).toBeCloseTo(1 / 256, 12);
    expect(acc.pace.discordant).toBe(8);
    expect(acc.pace.wealth).toBeCloseTo(25.62890625, 10);

    expect(result.verdict.decision).toBe('commit-B');
    expect(result.committed).toBe(true);
    expect(gateWarnings(result.verdict.warnings)).toEqual([]);
  });

  it('graded scores reach SAGE as the sign of each paired difference: trunk 40/60 alternating, B = 70', async () => {
    // 16 sessions: odd sessions A = 40, even sessions A = 60; B = 70 always.
    // Not binary: B > A on every session, so 16 wins (before 0, after 1).
    // SAGE: w = 16, l = 0, rho = l/n = 0/16 = 0 (rhoBase 'all'), delta_lambda = 16,
    //   p_lambda = Pr[Bin(16, 1/2) >= 16] = 1/65536 < 0.05: commit.
    // PACE: every session is a discordant win (70 > 40, 70 > 60); commit at
    //   the 8th, wealth 1.5^8 = 25.62890625.
    // Gate: commit. Sign test: meanA = 50, meanB = 70, delta 20 > 2,
    //   16/16 wins: commit-B.
    const seen = new Set<number>();
    const { result } = await run({
      samplesPerVariant: 16,
      runSkill: tableScorer((s, v) => (v === 'A' ? (s % 2 === 1 ? 40 : 60) : 70), seen),
    });
    expect([...seen].sort((a, b) => a - b)).toEqual(range(16));
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;
    expect(state.gateCalls[0]!.opts?.sageItems).toHaveLength(16);

    const acc = result.verdict.acceptance!;
    expect(acc.decision).toBe('commit');
    expect(acc.sage.w).toBe(16);
    expect(acc.sage.l).toBe(0);
    expect(acc.sage.rho).toBe(0);
    expect(acc.sage.pLambda).toBeCloseTo(1 / 65536, 12);
    expect(acc.pace.discordant).toBe(8);
    expect(acc.pace.wealth).toBeCloseTo(25.62890625, 10);
    expect(result.verdict.decision).toBe('commit-B');
    expect(gateWarnings(result.verdict.warnings)).toEqual([]);
  });

  it('sign test keeps A and the gate rejects: acceptance recorded, no warning (the warning is only for commit-B)', async () => {
    // A = 55, B = 45 over 15 sessions: B < A on every session, so 15
    // regressions (before 1, after 0).
    // SAGE (open-range scores, so rhoBase 'all': rho over all n = 15 paired sessions): w = 0, l = 15,
    //   delta_lambda = 0 - 15 = -15, rho = 15/15 = 1, p_lambda = Pr[Bin(15, 1/2) >= 0] = 1.
    //   Abstain; l > lambda*w (15 > 0) and rho > tau: reject.
    // PACE: 15 discordant losses, wealth 0.5^15 = 3.0517578125e-5, continue.
    // Sign test: meanDelta = -10, not > floor: keep-A.
    const seen = new Set<number>();
    const { result, trunkPath } = await run({
      samplesPerVariant: 15,
      runSkill: tableScorer((_s, v) => (v === 'A' ? 55 : 45), seen),
    });
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;
    const acc = result.verdict.acceptance!;
    expect(acc.decision).toBe('reject');
    expect(acc.sage).toEqual({ w: 0, l: 15, deltaLambda: -15, rho: 1, rhoBase: 'all', pLambda: 1 });
    expect(acc.pace.discordant).toBe(15);
    expect(acc.pace.wealth).toBeCloseTo(Math.pow(0.5, 15), 15);
    expect(result.verdict.decision).toBe('keep-A');
    expect(result.committed).toBe(false);
    expect(await fs.readFile(trunkPath, 'utf8')).toBe(PARENT_BODY);
    expect(gateWarnings(result.verdict.warnings)).toEqual([]);
  });
});

// ─── Kill switch and override ────────────────────────────────────────────────

describe('kill switch feature_flags.acceptance_gate_disabled and the acceptanceGate override', () => {
  it('switch set: no acceptance, no gate call, no gate warning, sign test verdict unchanged', async () => {
    state.gateDisabled = true;
    const seen = new Set<number>();
    const { result, trunkPath } = await run({
      samplesPerVariant: 15,
      runSkill: tableScorer((_s, v) => (v === 'A' ? 40 : 50), seen),
    });
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;
    expect(state.flagReads).toContainEqual(['feature_flags', 'acceptance_gate_disabled']);
    expect(state.gateCalls).toHaveLength(0);
    expect(result.verdict.acceptance).toBeUndefined();
    expect('acceptance' in result.verdict).toBe(false);
    expect(gateWarnings(result.verdict.warnings)).toEqual([]);
    expect(result.verdict.warnings.some((w) => w.startsWith(GATE_ERROR_PREFIX))).toBe(false);
    expect(result.verdict.decision).toBe('commit-B');
    expect(result.committed).toBe(true);
    expect(await fs.readFile(trunkPath, 'utf8')).toBe(VARIANT_BODY);
  });

  it('acceptanceGate: false skips the gate even with the switch unset', async () => {
    state.gateDisabled = false;
    const seen = new Set<number>();
    const { result } = await run({
      samplesPerVariant: 15,
      acceptanceGate: false,
      runSkill: tableScorer((_s, v) => (v === 'A' ? 40 : 50), seen),
    });
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;
    expect(state.gateCalls).toHaveLength(0);
    expect(result.verdict.acceptance).toBeUndefined();
    expect(gateWarnings(result.verdict.warnings)).toEqual([]);
  });

  it('acceptanceGate: true runs the gate even with the switch set', async () => {
    state.gateDisabled = true;
    const seen = new Set<number>();
    const { result } = await run({
      samplesPerVariant: 15,
      acceptanceGate: true,
      runSkill: tableScorer((_s, v) => (v === 'A' ? 40 : 50), seen),
    });
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;
    expect(state.gateCalls).toHaveLength(1);
    expect(result.verdict.acceptance).toBeDefined();
    // Same fixture as the constant-trunk case above: the gate commits with the sign test, so no warning.
    expect(result.verdict.acceptance!.decision).toBe('commit');
    expect(gateWarnings(result.verdict.warnings)).toHaveLength(0);
  });
});

// ─── Gate failure is contained ───────────────────────────────────────────────

describe('an exception in the gate leaves the experiment and verdict intact', () => {
  it('records the error as a warning; decision, commit and the other warnings are unchanged', async () => {
    state.throwNext = 'planted gate failure';
    const seen = new Set<number>();
    const { result, trunkPath } = await run({
      samplesPerVariant: 15,
      runSkill: tableScorer((_s, v) => (v === 'A' ? 40 : 50), seen),
    });
    expect(state.gateCalls).toHaveLength(1);
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;
    // Sign-test verdict as without the gate: 40 vs 50, 15 sessions -> commit-B
    // (meanDelta 10 > floor 2, p = 2 * 0.5^15 < 0.10).
    expect(result.verdict.decision).toBe('commit-B');
    expect(result.verdict.nRuns).toBe(30);
    expect(result.verdict.meanDelta).toBeCloseTo(10, 10);
    expect(result.verdict.noiseFloor).toBe(2);
    expect(result.verdict.signTest).toBeCloseTo(2 * Math.pow(0.5, 15), 12);
    expect(result.committed).toBe(true);
    expect(await fs.readFile(trunkPath, 'utf8')).toBe(VARIANT_BODY);
    expect(result.verdict.acceptance).toBeUndefined();
    const errs = result.verdict.warnings.filter((w) => w.startsWith(GATE_ERROR_PREFIX));
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain('planted gate failure');
    expect(gateWarnings(result.verdict.warnings)).toEqual([]);
    expect(result.verdict.warnings.some((w) => w.includes('E-4'))).toBe(true);
    expect(result.verdict.warnings.some((w) => w.startsWith('Small sample'))).toBe(true);
  });
});


// ─── Graded scores with a few regressions: rho over all paired sessions ──────

describe("graded scores: SAGE's rho is taken over all paired sessions, not over sessions where A >= B (rhoBase 'all')", () => {
  // Under the sign coding, "solved by A" would be A >= B, which depends on B: n_S = l + ties, so with no ties
  // rho = l/l = 1 for any regression and the tau cap would demand zero regressions. Over all n paired sessions,
  // rho = l/n: B may do worse than A on at most tau = 5% of the sessions.

  it('40 sessions, A = 50, B = 55 except sessions 1-2 where B = 45: rho = 2/40 = 0.05 <= tau, gate commits with the sign test', async () => {
    // SAGE: w = 38, l = 2, delta_lambda = 38 - 2 = 36, rho = 2/40 = 0.05 <= 0.05 (inclusive),
    //   p_lambda = Pr[Bin(40, 1/2) >= 38] = (C(40,38) + C(40,39) + 1) / 2^40 = (780 + 40 + 1) / 2^40 = 821 / 2^40: commit.
    //   (With rho = l/n_S it would be 2/2 = 1 > tau and SAGE would abstain.)
    // PACE: two losses then wins, wealth 0.5^2 * 1.5^k; 0.25 * 1.5^10 = 14.42 < 20, 0.25 * 1.5^11
    //   = 0.25 * 86.49755859375 = 21.6243896484375 >= 20, so it commits after 2 + 11 = 13 discordant sessions.
    // Gate: commit. Sign test: meanA = 50, meanB = (38*55 + 2*45)/40 = 54.5, delta 4.5 > floor 2;
    //   38 of 40 wins, p = 2 * 821/2^40 < 0.10: commit-B. They agree: no gate warning.
    const seen = new Set<number>();
    const { result } = await run({
      samplesPerVariant: 40,
      runSkill: tableScorer((s, v) => (v === 'A' ? 50 : s <= 2 ? 45 : 55), seen),
    });
    expect([...seen].sort((a, b) => a - b)).toEqual(range(40));
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;
    expect(state.gateCalls[0]!.opts?.sage?.rhoBase).toBe('all');

    const acc = result.verdict.acceptance!;
    expect(acc.sage).toMatchObject({ w: 38, l: 2, deltaLambda: 36, rhoBase: 'all' });
    expect(acc.sage.rho).toBeCloseTo(0.05, 12);
    expect(acc.sage.pLambda).toBeCloseTo(821 / 2 ** 40, 20);
    expect(acc.pace.discordant).toBe(13);
    expect(acc.pace.wealth).toBeCloseTo(21.6243896484375, 10);
    expect(acc.decision).toBe('commit');

    expect(result.verdict.decision).toBe('commit-B');
    expect(result.verdict.meanDelta).toBeCloseTo(4.5, 10);
    expect(gateWarnings(result.verdict.warnings)).toEqual([]);
  });

  it('20 sessions with the same 2 regressions: rho = 2/20 = 0.1 > tau, SAGE abstains, the gate holds and warns beside commit-B', async () => {
    // SAGE: w = 18, l = 2, delta_lambda = 16, p_lambda = (C(20,18) + C(20,19) + 1) / 2^20 = (190 + 20 + 1) / 2^20
    //   = 211/1048576 < 0.05, but rho = 2/20 = 0.1 > 0.05: abstain. Reject needs l > lambda*w (2 > 18): no.
    // PACE: as above, commits after 13 discordant sessions at wealth 21.6243896484375.
    // Gate: SAGE abstains, so hold. Sign test: meanB = (18*55 + 2*45)/20 = 54, delta 4 > 2;
    //   18 of 20 wins, p = 2 * 211/2^20 = 4.0e-4 < 0.10: commit-B. So the hold is reported as a warning.
    const seen = new Set<number>();
    const { result } = await run({
      samplesPerVariant: 20,
      runSkill: tableScorer((s, v) => (v === 'A' ? 50 : s <= 2 ? 45 : 55), seen),
    });
    expect(result.status).toBe('completed');
    if (result.status !== 'completed') return;

    const acc = result.verdict.acceptance!;
    expect(acc.sage).toMatchObject({ w: 18, l: 2, deltaLambda: 16, rhoBase: 'all' });
    expect(acc.sage.rho).toBeCloseTo(0.1, 12);
    expect(acc.sage.pLambda).toBeCloseTo(211 / 1048576, 15);
    expect(acc.pace.discordant).toBe(13);
    expect(acc.decision).toBe('hold');
    expect(acc.reasons[0]).toContain('rho = 2/20 = 0.1');

    expect(result.verdict.decision).toBe('commit-B');
    expect(result.committed).toBe(true);
    expect(gateWarnings(result.verdict.warnings)).toEqual(['Acceptance gate: hold (SAGE/PACE): ' + acc.reasons[0]]);
  });
});
