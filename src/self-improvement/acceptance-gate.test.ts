/**
 * Tests for the acceptance gate. Expected values come from the papers'
 * formulas, worked examples and invariants, or are computed by hand from the
 * spec in the comment beside each assertion.
 */
import { describe, expect, it } from 'vitest';
import {
  decideAcceptance,
  expectedMaxStdNormal,
  failToPass,
  paceTest,
  sageGate,
  toItemScores,
  winnersCurse,
  type FailToPassProbe,
} from './acceptance-gate.js';
import type { ItemScore } from './types.js';

// Item builders for binary scores (passThreshold 1).
let counter = 0;
const mk = (before: number, after: number): ItemScore => ({ itemId: 'i' + counter++, before, after });
const rep = (k: number, before: number, after: number): ItemScore[] =>
  Array.from({ length: k }, () => mk(before, after));
const wins = (k: number) => rep(k, 0, 1); // candidate right, incumbent wrong
const regs = (k: number) => rep(k, 1, 0); // incumbent right, candidate wrong
const bothSolved = (k: number) => rep(k, 1, 1);
const bothFailed = (k: number) => rep(k, 0, 0);

describe('toItemScores', () => {
  it('pairs A as before and B as after by session, in first-appearance order, and counts one-sided sessions', () => {
    const items = toItemScores([
      { session: 's2', variant: 'B', score: 0.4 },
      { session: 's1', variant: 'A', score: 0.1 },
      { session: 's1', variant: 'B', score: 0.9 },
      { session: 's2', variant: 'A', score: 0.3 },
      { session: 's3', variant: 'A', score: 0.5 }, // no B side
    ]);
    expect([...items]).toEqual([
      { itemId: 's2', before: 0.3, after: 0.4 },
      { itemId: 's1', before: 0.1, after: 0.9 },
    ]);
    expect(items.dropped).toBe(1);
    expect(items.droppedSessions).toEqual(['s3']);
    expect(items.invalid).toBe(0);
  });

  it('drops a session with two scores for one side instead of guessing, and counts it as invalid', () => {
    const items = toItemScores([
      { session: '1', variant: 'A', score: 0 },
      { session: '1', variant: 'A', score: 1 },
      { session: '1', variant: 'B', score: 1 },
      { session: '2', variant: 'A', score: 0 },
      { session: '2', variant: 'B', score: 1 },
    ]);
    expect(items.map((i) => i.itemId)).toEqual(['2']);
    expect(items.invalid).toBe(1);
    expect(items.dropped).toBe(0);
  });
});

describe('failToPass (arXiv 2612.17324 fail-to-pass)', () => {
  const clean = (n: number): FailToPassProbe[] =>
    Array.from({ length: n }, (_, i) => ({ itemId: 'scene' + i, scoreWithout: 0, scoreWith: 1 }));

  it('accepts five probes that all fail without the change and pass with it', () => {
    const r = failToPass(clean(5));
    expect(r.ok).toBe(true);
    expect(r.cases).toBe(5);
  });

  it('rejects when the change solves only 4 of 5 probes (PhysHow: 4 of 5 must not count)', () => {
    const probes = clean(5);
    probes[2] = { itemId: 'scene2', scoreWithout: 0, scoreWith: 0 };
    const r = failToPass(probes);
    expect(r.ok).toBe(false);
    expect(r.reasons.join(' ')).toContain('scene2');
  });

  it('rejects a probe that already passes without the change (zero-action check J(s0,0)=0)', () => {
    const probes = clean(5);
    probes[0] = { itemId: 'scene0', scoreWithout: 1, scoreWith: 1 };
    const r = failToPass(probes);
    expect(r.ok).toBe(false);
    expect(r.reasons.join(' ')).toContain('scene0');
  });

  it('rejects fewer than five probes by default, even when every one is clean', () => {
    expect(failToPass(clean(4)).ok).toBe(false);
    expect(failToPass(clean(4), { minCases: 4 }).ok).toBe(true);
  });

  it('counts distinct probe ids: five rows over four ids are four cases', () => {
    const probes = [...clean(4), { itemId: 'scene0', scoreWithout: 0, scoreWith: 1 }];
    const r = failToPass(probes);
    expect(r.cases).toBe(4);
    expect(r.ok).toBe(false);
  });

  it('uses score >= passThreshold as a pass for graded scores', () => {
    // threshold 0.8: 0.79 is a fail, 0.8 is a pass.
    const probes = Array.from({ length: 5 }, (_, i) => ({ itemId: 'p' + i, scoreWithout: 0.79, scoreWith: 0.8 }));
    expect(failToPass(probes, { passThreshold: 0.8 }).ok).toBe(true);
    expect(failToPass(probes, { passThreshold: 0.81 }).ok).toBe(false);
  });

  it('rejects minCases below 1', () => {
    expect(() => failToPass(clean(5), { minCases: 0 })).toThrow(RangeError);
  });
});

describe('sageGate (arXiv 2609.36043 SAGE)', () => {
  it('abstains on 5 wins to 3 regressions at lambda=1: p = Pr[Bin(8,1/2) >= 5] = 93/256 = 0.363', () => {
    // (C(8,5)+C(8,6)+C(8,7)+C(8,8))/256 = (56+28+8+1)/256 = 93/256
    const r = sageGate([...wins(5), ...regs(3), ...bothSolved(60)], { lambda: 1, alpha: 0.05 });
    expect(r.w).toBe(5);
    expect(r.l).toBe(3);
    expect(r.m).toBe(8);
    expect(r.deltaLambda).toBe(2); // 5 - 1*3; g0 would accept (w > l)
    expect(r.qLambda).toBe(0.5);
    expect(r.pLambda).toBeCloseTo(93 / 256, 10);
    expect(r.decision).toBe('abstain');
  });

  it('commits 8 wins to 0 regressions at lambda=1: p = 1/256 = 0.0039, rho = 0', () => {
    const r = sageGate([...wins(8), ...bothSolved(10)], { lambda: 1, alpha: 0.05 });
    expect(r.pLambda).toBeCloseTo(1 / 256, 10);
    expect(r.deltaLambda).toBe(8);
    expect(r.rho).toBe(0);
    expect(r.nSolved).toBe(10);
    expect(r.decision).toBe('commit');
  });

  it('rejects w = l + 1 = 11, l = 10 at lambda = 2, which g0 accepts: delta_2 = 11 - 20 = -9', () => {
    const r = sageGate([...wins(11), ...regs(10), ...bothSolved(200)], { lambda: 2, alpha: 1, tau: 1 });
    expect(r.deltaLambda).toBe(-9);
    expect(r.qLambda).toBeCloseTo(2 / 3, 12);
    expect(r.decision).toBe('abstain');
  });

  it('uses q_lambda = lambda/(1+lambda) in the tail: w=3, l=1, lambda=2 gives p = 48/81', () => {
    // Pr[Bin(4, 2/3) >= 3] = 4*(2/3)^3*(1/3) + (2/3)^4 = 32/81 + 16/81 = 48/81
    const r = sageGate([...wins(3), ...regs(1), ...bothSolved(99)], { lambda: 2 });
    expect(r.pLambda).toBeCloseTo(48 / 81, 10);
    expect(r.deltaLambda).toBe(1); // 3 - 2*1
  });

  it('gives p_lambda = 1 and abstains with no discordant items (m = 0)', () => {
    const r = sageGate([...bothSolved(5), ...bothFailed(5)], { lambda: 1, alpha: 1, tau: 1 });
    expect(r.m).toBe(0);
    expect(r.pLambda).toBe(1);
    expect(r.decision).toBe('abstain');
  });

  it('sets rho = 0 when the incumbent solves nothing (n_S = 0), without dividing by zero', () => {
    const r = sageGate([...wins(8), ...bothFailed(4)]);
    expect(r.nSolved).toBe(0);
    expect(r.rho).toBe(0);
    expect(r.decision).toBe('commit'); // p = 1/256 < 0.05, delta = 8 > 0
  });

  it('abstains on significant wins when the regression fraction exceeds tau', () => {
    // w=12, l=1, n_S = 1 + 9 = 10: rho = 0.1; p = Pr[Bin(13,1/2) >= 12] = (13+1)/8192
    const items = [...wins(12), ...regs(1), ...bothSolved(9)];
    const strict = sageGate(items, { tau: 0.05 });
    expect(strict.rho).toBeCloseTo(0.1, 12);
    expect(strict.pLambda).toBeCloseTo(14 / 8192, 10);
    expect(strict.deltaLambda).toBe(11);
    expect(strict.decision).toBe('abstain');
    // rho <= tau is inclusive: at tau = 0.1 the same evidence commits.
    expect(sageGate(items, { tau: 0.1 }).decision).toBe('commit');
  });

  it('reduces to g0 (commit iff w > l) at (lambda, alpha, tau) = (1, 1, 1)', () => {
    for (let w = 0; w <= 12; w++) {
      for (let l = 0; l <= 12; l++) {
        for (const extra of [0, 3]) {
          const r = sageGate([...wins(w), ...regs(l), ...bothSolved(extra), ...bothFailed(2)], {
            lambda: 1, alpha: 1, tau: 1,
          });
          expect(r.decision === 'commit').toBe(w > l);
        }
      }
    }
  });

  it('accepts only a subset of g0 under conservative settings: an accepted edit has w > lambda*l >= l', () => {
    for (const lambda of [1, 1.5, 2, 3]) {
      for (const alpha of [0.01, 0.05, 0.2, 1]) {
        for (const tau of [0, 0.05, 0.5, 1]) {
          for (let w = 0; w <= 10; w++) {
            for (let l = 0; l <= 10; l++) {
              const r = sageGate([...wins(w), ...regs(l), ...bothSolved(5)], { lambda, alpha, tau });
              if (r.decision === 'commit') {
                expect(w).toBeGreaterThan(lambda * l);
                expect(w).toBeGreaterThan(l);
              }
            }
          }
        }
      }
    }
  });

  it('binarises graded scores with passThreshold', () => {
    // threshold 0.5: (0.2 -> 0.7) is a win, (0.6 -> 0.4) a regression, (0.6 -> 0.9) both solved.
    const r = sageGate([mk(0.2, 0.7), mk(0.6, 0.4), mk(0.6, 0.9)], { passThreshold: 0.5 });
    expect(r.w).toBe(1);
    expect(r.l).toBe(1);
    expect(r.nSolved).toBe(2);
  });

  it('refuses lambda < 1 (the paper requires lambda >= 1)', () => {
    expect(() => sageGate([], { lambda: 0.5 })).toThrow(RangeError);
  });
});

describe('paceTest (arXiv 2606.08106 PACE)', () => {
  it('does not commit after 7 straight wins: 1.5^7 = 17.09 < 20', () => {
    const r = paceTest(wins(7));
    expect(r.threshold).toBe(20);
    expect(r.wealth).toBeCloseTo(17.0859375, 12);
    expect(r.decision).toBe('continue');
  });

  it('commits on the 8th straight win: 1.5^8 = 25.63 >= 20', () => {
    const r = paceTest(wins(8));
    expect(r.wealth).toBeCloseTo(25.62890625, 12);
    expect(r.discordant).toBe(8);
    expect(r.decision).toBe('commit');
  });

  it('keeps wealth at 1 on a stream of ties and never commits', () => {
    const r = paceTest([...bothSolved(50), ...bothFailed(50)]);
    expect(r.wealth).toBe(1);
    expect(r.discordant).toBe(0);
    expect(r.itemsUsed).toBe(100);
    expect(r.decision).toBe('continue');
  });

  it('follows E <- E(1 + bet(2w - 1)) on a hand-computed sequence with ties skipped', () => {
    // tie, win, loss, tie, win, win: 1 -> 1.5 -> 0.75 -> 1.125 -> 1.6875
    const r = paceTest([mk(1, 1), mk(0, 1), mk(1, 0), mk(0, 0), mk(0, 1), mk(0, 1)]);
    expect(r.wealth).toBeCloseTo(1.6875, 12);
    expect(r.discordant).toBe(4);
    expect(r.itemsUsed).toBe(6);
    expect(r.decision).toBe('continue');
  });

  it('commits at the first crossing and stops reading (optional stopping)', () => {
    const r = paceTest([...wins(8), ...regs(6)]);
    expect(r.decision).toBe('commit');
    expect(r.wealth).toBeCloseTo(25.62890625, 12);
    expect(r.itemsUsed).toBe(8);
  });

  it('treats a graded pair as a pairwise preference: after > before is a win', () => {
    // 0.6 -> 0.7 win, 0.7 -> 0.5 loss: 1 * 1.5 * 0.5 = 0.75
    expect(paceTest([mk(0.6, 0.7), mk(0.7, 0.5)]).wealth).toBeCloseTo(0.75, 12);
  });

  it('uses threshold 1/alpha: alpha = 0.1 commits on the 6th win (1.5^5 = 7.59, 1.5^6 = 11.39)', () => {
    expect(paceTest(wins(5), { alpha: 0.1 }).decision).toBe('continue');
    const r = paceTest(wins(6), { alpha: 0.1 });
    expect(r.decision).toBe('commit');
    expect(r.wealth).toBeCloseTo(11.390625, 12);
  });

  it('with bet = 0.25 multiplies by 1.25 per win and 0.75 per loss', () => {
    // 1.25 * 1.25 * 0.75 = 1.171875
    expect(paceTest([mk(0, 1), mk(0, 1), mk(1, 0)], { bet: 0.25 }).wealth).toBeCloseTo(1.171875, 12);
  });

  it('refuses bet outside [0, 1) and alpha outside (0, 1)', () => {
    expect(() => paceTest([], { bet: 1 })).toThrow(RangeError);
    expect(() => paceTest([], { bet: -0.1 })).toThrow(RangeError);
    expect(() => paceTest([], { alpha: 1 })).toThrow(RangeError);
    expect(() => paceTest([], { alpha: 0 })).toThrow(RangeError);
  });

  it('keeps wealth nonnegative for every win/loss sequence of length 10 and bet in [0, 1)', () => {
    for (const bet of [0, 0.3, 0.5, 0.9, 0.99]) {
      for (let mask = 0; mask < 1 << 10; mask++) {
        const seq = Array.from({ length: 10 }, (_, i) => ((mask >> i) & 1 ? mk(0, 1) : mk(1, 0)));
        const r = paceTest(seq, { bet });
        expect(r.wealth).toBeGreaterThanOrEqual(0);
        if (bet === 0) expect(r.wealth).toBe(1);
      }
    }
  });
});

describe('winnersCurse (arXiv 2610.09239)', () => {
  it('uses kappa_K close to the paper: kappa_4 about 1.03, kappa_16 about 1.77', () => {
    expect(Math.abs(expectedMaxStdNormal(4) - 1.03)).toBeLessThan(0.01);
    expect(Math.abs(expectedMaxStdNormal(16) - 1.77)).toBeLessThan(0.01);
  });

  it('matches closed forms kappa_1 = 0, kappa_2 = 1/sqrt(pi), kappa_3 = 3/(2 sqrt(pi))', () => {
    expect(expectedMaxStdNormal(1)).toBe(0);
    expect(expectedMaxStdNormal(2)).toBeCloseTo(1 / Math.sqrt(Math.PI), 5);
    expect(expectedMaxStdNormal(3)).toBeCloseTo(3 / (2 * Math.sqrt(Math.PI)), 5);
  });

  it('keeps kappa_K increasing and below sqrt(2 ln K) for K up to 32 (sqrt(2 ln 4) = 1.67 overstates kappa_4)', () => {
    let prev = 0;
    for (let k = 2; k <= 32; k++) {
      const kk = expectedMaxStdNormal(k);
      expect(kk).toBeGreaterThan(prev);
      expect(kk).toBeLessThan(Math.sqrt(2 * Math.log(k)));
      prev = kk;
    }
  });

  it('with one candidate (K = 1) returns shrunkGain = measuredGain and h2w = 1', () => {
    const r = winnersCurse([[1, 0, 1, 1]]);
    expect(r.measuredGain).toBe(0.75);
    expect(r.shrunkGain).toBe(0.75);
    expect(r.h2w).toBe(1);
    expect(r.kappaK).toBe(0);
  });

  it('estimates the noise terms and shrinks the winner on a hand-computed K = 2, n = 4 case', () => {
    // rows d1 = [1,1,0,0] (mean 0.5), d2 = [0,0,0,0] (mean 0); generation mean 0.25.
    // v1 = 0.5 - 0.25 = 0.25, v2 = 0, v = 0.125, e^2 = v/n = 0.03125.
    // d1 - d2 = [1,1,0,0]: per-item variance 0.25, vcc = 0.125, e_eta^2 = 0.125/4 = 0.03125.
    // between-candidate sample variance = ((0.25)^2 + (0.25)^2)/1 = 0.125,
    // s^2 = 0.125 - 0.03125 = 0.09375, sigma_w^2 = 0.125, h2_w = 0.75.
    // shrunk = 0.25 + 0.75*(0.5 - 0.25) = 0.4375.
    // overstatement = (1 - 0.75) * sqrt(0.125) * (1/sqrt(pi)) = 0.049868
    const r = winnersCurse([[1, 1, 0, 0], [0, 0, 0, 0]]);
    expect(r.best).toBe(0);
    expect(r.measuredGain).toBe(0.5);
    expect(r.generationMean).toBe(0.25);
    expect(r.e2).toBeCloseTo(0.03125, 12);
    expect(r.eEta2).toBeCloseTo(0.03125, 12);
    expect(r.s2).toBeCloseTo(0.09375, 12);
    expect(r.h2w).toBeCloseTo(0.75, 12);
    expect(r.sigmaW).toBeCloseTo(Math.sqrt(0.125), 12);
    expect(r.kappaK).toBeCloseTo(1 / Math.sqrt(Math.PI), 5);
    expect(r.shrunkGain).toBeCloseTo(0.4375, 12);
    expect(r.expectedOverstatement).toBeCloseTo(0.25 * Math.sqrt(0.125) / Math.sqrt(Math.PI), 5);
  });

  it('floors s^2 at 0 and shrinks all the way to the generation mean when the spread is noise', () => {
    // d1 = [1,1,0,0] (0.5), d2 = [0,0,1,0] (0.25); mean 0.375.
    // d1 - d2 = [1,1,-1,0]: mean 0.25, mean square 0.75, variance 0.6875, vcc = 0.34375,
    // e_eta^2 = 0.0859375. between variance = 2*(0.125)^2/1 = 0.03125 < e_eta^2, so s^2 = 0,
    // h2_w = 0, shrunk = 0.375, sigma_w = sqrt(0.0859375).
    const r = winnersCurse([[1, 1, 0, 0], [0, 0, 1, 0]]);
    expect(r.s2).toBe(0);
    expect(r.h2w).toBe(0);
    expect(r.eEta2).toBeCloseTo(0.0859375, 12);
    expect(r.sigmaW).toBeCloseTo(Math.sqrt(0.0859375), 12);
    expect(r.measuredGain).toBe(0.5);
    expect(r.shrunkGain).toBeCloseTo(0.375, 12);
  });

  it('picks the lowest index on a tie for best', () => {
    expect(winnersCurse([[0, 1], [1, 0], [0, 0]]).best).toBe(0);
  });

  it('refuses candidates measured on different item counts', () => {
    expect(() => winnersCurse([[1, 0], [1]])).toThrow(RangeError);
    expect(() => winnersCurse([])).toThrow(RangeError);
  });
});

describe('decideAcceptance', () => {
  const cleanProbes = Array.from({ length: 5 }, (_, i) => ({ itemId: 'p' + i, scoreWithout: 0, scoreWith: 1 }));

  it('commits when SAGE and PACE both commit (8 wins, 0 regressions; arXiv 2609.36043, 2606.08106)', () => {
    // SAGE: p = 1/256 < 0.05, delta = 8, rho = 0/10. PACE: 1.5^8 = 25.63 >= 20.
    const r = decideAcceptance([...wins(8), ...bothSolved(10)]);
    expect(r.sage.decision).toBe('commit');
    expect(r.pace.decision).toBe('commit');
    expect(r.decision).toBe('commit');
    const text = r.reasons.join(' ');
    expect(text).toContain('8 wins and 0 regressions');
    expect(text).toContain('p_lambda = 0.003906');
  });

  it('rejects on a failed fail-to-pass check before looking at SAGE and PACE (arXiv 2612.17324)', () => {
    const probes = [...cleanProbes.slice(0, 4), { itemId: 'p4', scoreWithout: 1, scoreWith: 1 }];
    const r = decideAcceptance([...wins(8), ...bothSolved(10)], { failToPass: { probes } });
    expect(r.failToPass?.ok).toBe(false);
    expect(r.decision).toBe('reject');
  });

  it('commits with a passing fail-to-pass check and strong paired evidence', () => {
    const r = decideAcceptance([...wins(8), ...bothSolved(10)], { failToPass: { probes: cleanProbes } });
    expect(r.failToPass?.ok).toBe(true);
    expect(r.decision).toBe('commit');
  });

  it('holds when SAGE commits but PACE has not crossed (7 wins: p = 1/128, wealth 17.09 < 20)', () => {
    const r = decideAcceptance([...wins(7), ...bothSolved(10)]);
    expect(r.sage.decision).toBe('commit');
    expect(r.pace.decision).toBe('continue');
    expect(r.decision).toBe('hold');
  });

  it('rejects when regressions dominate: l = 5 > 1*1 and rho = 5/10 = 0.5 > tau 0.05', () => {
    const r = decideAcceptance([...wins(1), ...regs(5), ...bothSolved(5)]);
    expect(r.sage.rho).toBeCloseTo(0.5, 12);
    expect(r.decision).toBe('reject');
  });

  it('holds rather than rejects when l > lambda*w but rho <= tau', () => {
    // same counts, tau = 1: rho = 0.5 <= 1, so the reject rule does not apply
    const r = decideAcceptance([...wins(1), ...regs(5), ...bothSolved(5)], { sage: { tau: 1 } });
    expect(r.decision).toBe('hold');
  });

  it('holds on noisy evidence (5 wins, 3 regressions; arXiv 2610.21646: hold is a normal outcome)', () => {
    expect(decideAcceptance([...wins(5), ...regs(3), ...bothSolved(60)]).decision).toBe('hold');
  });

  it('holds with no items at all', () => {
    const r = decideAcceptance([]);
    expect(r.decision).toBe('hold');
    expect(r.sage.pLambda).toBe(1);
    expect(r.pace.wealth).toBe(1);
  });

  it('divides both alphas by the number of candidates (Bonferroni, a correction chosen here, motivated by arXiv 2610.09239)', () => {
    // K = 2: alpha 0.025, PACE threshold 40. 8 wins: 1.5^8 = 25.63 < 40, hold.
    const eight = decideAcceptance([...wins(8), ...bothSolved(10)], { candidates: 2 });
    expect(eight.alpha).toEqual({ sage: 0.025, pace: 0.025 });
    expect(eight.pace.threshold).toBe(40);
    expect(eight.decision).toBe('hold');
    // 10 wins: 1.5^10 = 57.67 >= 40 (1.5^9 = 38.44 < 40); SAGE p = 1/1024 < 0.025.
    const ten = decideAcceptance([...wins(10), ...bothSolved(10)], { candidates: 2 });
    expect(ten.pace.discordant).toBe(10);
    expect(ten.decision).toBe('commit');
  });

  it('runs end to end from A/B session outcomes', () => {
    const outcomes = [] as { session: string; variant: 'A' | 'B'; score: number }[];
    for (let s = 0; s < 8; s++) {
      outcomes.push({ session: String(s), variant: 'A', score: 0 }, { session: String(s), variant: 'B', score: 1 });
    }
    outcomes.push({ session: '99', variant: 'B', score: 1 }); // one-sided, dropped
    const items = toItemScores(outcomes);
    expect(items.dropped).toBe(1);
    expect(decideAcceptance(items).decision).toBe('commit');
  });
});


describe('sageGate rhoBase: the denominator of the regression fraction rho', () => {
  // SAGE (arXiv 2609.36043) defines rho = l / n_S with n_S the items the incumbent solves ('solved', the default).
  // rhoBase 'all' divides l by every paired item instead, for callers whose "solved by the incumbent" would
  // otherwise depend on the candidate (open-range scores coded by the sign of the paired difference).

  it("default 'solved' keeps the paper's n_S: 38 wins and 2 regressions alone give rho = 2/2 = 1 > tau, abstain", () => {
    // p = Pr[Bin(40, 1/2) >= 38] = (C(40,38) + C(40,39) + C(40,40)) / 2^40 = (780 + 40 + 1) / 2^40 = 821 / 2^40
    const r = sageGate([...wins(38), ...regs(2)]);
    expect(r.nSolved).toBe(2);
    expect(r.rho).toBe(1);
    expect(r.rhoBase).toBe('solved');
    expect(r.pLambda).toBeCloseTo(821 / 2 ** 40, 20);
    expect(r.decision).toBe('abstain');
  });

  it("'all' divides l by every paired item: the same 40 items give rho = 2/40 = 0.05 <= tau 0.05 (inclusive), commit", () => {
    const r = sageGate([...wins(38), ...regs(2)], { rhoBase: 'all' });
    expect(r.n).toBe(40);
    expect(r.nSolved).toBe(2);
    expect(r.rho).toBeCloseTo(0.05, 12);
    expect(r.rhoBase).toBe('all');
    expect(r.deltaLambda).toBe(36);
    expect(r.decision).toBe('commit');
  });

  it("'all' counts ties and items both fail in the denominator: w 12, l 1, 3 both solved, 4 both failed -> rho = 1/20", () => {
    // solved: n_S = 1 + 3 = 4, rho = 1/4 = 0.25 > 0.05, abstain. all: n = 20, rho = 0.05 <= 0.05;
    // p = Pr[Bin(13, 1/2) >= 12] = 14/8192 < 0.05, delta 11 > 0: commit.
    const items = [...wins(12), ...regs(1), ...bothSolved(3), ...bothFailed(4)];
    const solved = sageGate(items);
    expect(solved.rho).toBeCloseTo(0.25, 12);
    expect(solved.decision).toBe('abstain');
    const all = sageGate(items, { rhoBase: 'all' });
    expect(all.n).toBe(20);
    expect(all.rho).toBeCloseTo(0.05, 12);
    expect(all.decision).toBe('commit');
  });

  it("'all' still caps regressions: w 36, l 4 over 40 items gives rho = 4/40 = 0.1 > 0.05, abstain", () => {
    const r = sageGate([...wins(36), ...regs(4)], { rhoBase: 'all' });
    expect(r.rho).toBeCloseTo(0.1, 12);
    expect(r.decision).toBe('abstain');
  });

  it("'all' with no items gives rho = 0 without dividing by zero", () => {
    const r = sageGate([], { rhoBase: 'all' });
    expect(r.n).toBe(0);
    expect(r.rho).toBe(0);
    expect(r.decision).toBe('abstain');
  });

  it("'all' is never stricter than 'solved' (n >= n_S, so l/n <= l/n_S) and never commits outside g0", () => {
    for (let w = 0; w <= 10; w++) {
      for (let l = 0; l <= 6; l++) {
        for (const solvedExtra of [0, 4]) {
          const items = [...wins(w), ...regs(l), ...bothSolved(solvedExtra), ...bothFailed(3)];
          const s = sageGate(items, { tau: 0.2 });
          const a = sageGate(items, { tau: 0.2, rhoBase: 'all' });
          expect(a.rho).toBeLessThanOrEqual(s.rho);
          if (s.decision === 'commit') expect(a.decision).toBe('commit');
          if (a.decision === 'commit') expect(w).toBeGreaterThan(l);
        }
      }
    }
  });

  it('refuses an unknown rhoBase', () => {
    expect(() => sageGate([], { rhoBase: 'some' as never })).toThrow(RangeError);
    expect(() => decideAcceptance([], { sage: { rhoBase: 'nS' as never } })).toThrow(RangeError);
  });

  it("decideAcceptance passes rhoBase to SAGE and prints the denominator it used", () => {
    // Wins first, so PACE crosses on the 8th win (1.5^8 = 25.63 >= 20) before it reads the two regressions.
    const items = [...wins(38), ...regs(2)];
    const all = decideAcceptance(items, { sage: { rhoBase: 'all' } });
    expect(all.sage.decision).toBe('commit');
    expect(all.pace.decision).toBe('commit');
    expect(all.decision).toBe('commit');
    expect(all.reasons.join(' ')).toContain('rho = 2/40 = 0.05');
    // Default: rho = 2/2 = 1 > tau, SAGE abstains; l = 2 is not > 1*38, so hold, not reject.
    const solved = decideAcceptance(items);
    expect(solved.decision).toBe('hold');
    expect(solved.reasons.join(' ')).toContain('rho = 2/2 = 1');
  });
});

describe('items with a repeated id or a non-finite score are dropped and counted, as toItemScores does', () => {
  // Rule: an item id listed more than once is not independent evidence and which listing is right cannot be
  // told, so every row of that id is dropped (not keep-first); a row with a non-finite before or after is
  // dropped too. The count of dropped item ids is reported in invalid. The rest keep their order.
  const it_ = (itemId: string, before: number, after: number): ItemScore => ({ itemId, before, after });
  const doubled = ['d0', 'd1', 'd2', 'd3'].flatMap((id) => [it_(id, 0, 1), it_(id, 0, 1)]);

  it('sageGate: four ids each listed twice are four invalid ids and no evidence (not w = 8, p = 1/256)', () => {
    const r = sageGate(doubled);
    expect(r.invalid).toBe(4);
    expect(r.w).toBe(0);
    expect(r.m).toBe(0);
    expect(r.n).toBe(0);
    expect(r.pLambda).toBe(1);
    expect(r.decision).toBe('abstain');
  });

  it('paceTest: the same input bets nothing (not 8 discordant wins, wealth 25.6)', () => {
    const r = paceTest(doubled);
    expect(r.invalid).toBe(4);
    expect(r.wealth).toBe(1);
    expect(r.discordant).toBe(0);
    expect(r.itemsUsed).toBe(0);
    expect(r.decision).toBe('continue');
  });

  it('decideAcceptance: the doubled input holds (it would commit if each row counted) and says what it left out', () => {
    const r = decideAcceptance(doubled);
    expect(r.invalid).toBe(4);
    expect(r.decision).toBe('hold');
    expect(r.reasons.join(' ')).toContain('4 items were left out');
  });

  it('a NaN or infinite score is dropped by SAGE and PACE alike (NaN before was a SAGE win and a PACE loss)', () => {
    const bad = [it_('nan-before', NaN, 1), it_('inf-after', 0, Infinity), it_('neg-inf', -Infinity, 0), it_('nan-after', 1, NaN)];
    const s = sageGate(bad);
    expect(s.invalid).toBe(4);
    expect(s.w).toBe(0);
    expect(s.l).toBe(0);
    expect(s.nSolved).toBe(0);
    const p = paceTest(bad);
    expect(p.invalid).toBe(4);
    expect(p.discordant).toBe(0);
    expect(p.wealth).toBe(1);
  });

  it('keeps the valid items in order: win a, loss b, win c around a doubled id gives wealth 1.5 * 0.5 * 1.5 = 1.125', () => {
    const r = paceTest([it_('a', 0, 1), it_('dup', 1, 0), it_('b', 1, 0), it_('dup', 1, 0), it_('c', 0, 1)]);
    expect(r.invalid).toBe(1);
    expect(r.discordant).toBe(3);
    expect(r.itemsUsed).toBe(3);
    expect(r.wealth).toBeCloseTo(1.125, 12);
    const s = sageGate([it_('a', 0, 1), it_('dup', 1, 0), it_('b', 1, 0), it_('dup', 1, 0), it_('c', 0, 1)]);
    expect(s).toMatchObject({ invalid: 1, w: 2, l: 1, nSolved: 1, n: 3 });
  });

  it('valid items still decide: 8 distinct wins plus one doubled id commits with invalid 1', () => {
    const r = decideAcceptance([...wins(8), ...bothSolved(10), it_('dup', 1, 0), it_('dup', 1, 0)]);
    expect(r.invalid).toBe(1);
    expect(r.sage.w).toBe(8);
    expect(r.sage.l).toBe(0);
    expect(r.decision).toBe('commit');
  });

  it('decideAcceptance drops an id that is bad in items from sageItems too, and the reverse, so SAGE and PACE read the same items', () => {
    // items: w0..w7 wins plus 'bad' with a NaN before. sageItems: the same ids, 'bad' coded as a valid win.
    const ids = Array.from({ length: 8 }, (_, i) => 'w' + i);
    const items = [...ids.map((id) => it_(id, 0, 1)), it_('bad', NaN, 1)];
    const sage = [...ids.map((id) => it_(id, 0, 1)), it_('bad', 0, 1)];
    const r = decideAcceptance(items, { sageItems: sage });
    expect(r.invalid).toBe(1);
    expect(r.sage.w).toBe(8); // not 9
    expect(r.sage.n).toBe(8);
    expect(r.pace.discordant).toBe(8);
    // Reverse: 'w0' repeated in sageItems only is dropped from PACE as well (7 wins: 1.5^7 = 17.09 < 20).
    const r2 = decideAcceptance(ids.map((id) => it_(id, 0, 1)), { sageItems: [...sage.slice(0, 8), it_('w0', 1, 0)] });
    expect(r2.invalid).toBe(1);
    expect(r2.sage.w).toBe(7);
    expect(r2.pace.discordant).toBe(7);
    expect(r2.pace.wealth).toBeCloseTo(17.0859375, 12);
    expect(r2.decision).toBe('hold');
  });

  it('reports invalid 0 and adds no reason line for clean input', () => {
    const r = decideAcceptance([...wins(8), ...bothSolved(10)]);
    expect(r.invalid).toBe(0);
    expect(r.sage.invalid).toBe(0);
    expect(r.pace.invalid).toBe(0);
    expect(r.reasons[0]).toMatch(/^SAGE: /);
  });
});
