/**
 * Dangerous Middle Timescale Mismatch try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/dangerous-middle-timescale-mismatch
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const dangerousMiddleTimescaleMismatchSession: TrySessionDefinition = {
  id: "adaptive-systems-dangerous-middle-timescale-mismatch-first-steps",
  title: "Dangerous Middle: Weighing a Lag Against the Weather",
  description:
    "Work from the demographic cost of a reproductive lag, through the long-run penalty of multiplicative noise and the extra extinction risk of correlated runs, to a toy picture of a lag that pays the cost of waiting without buying much buffering. Finish by matching the toy to the three regimes reported in arXiv 2512.05856.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a population with no deaths in which each individual becomes reproductive tau steps after birth and then produces one offspring per step, so N(t+1) = N(t) + N(t - tau). For tau = 1, start with N = 1 at the two initial times and iterate five steps; then substitute N(t) = lambda^t to find the growth factor lambda for tau = 0, 1 and 2.",
      expectedOutcome:
        "For tau = 1 the counts run 1, 1, 2, 3, 5, 8, 13, and 13/8 = 1.625 is already close to the limit. The characteristic equations lambda = 1 + 1, lambda^2 = lambda + 1 and lambda^3 = lambda^2 + 1 give growth factors 2, about 1.618 and about 1.466. Each extra step of lag lowers growth, so in a constant environment the lag is a pure demographic cost.",
      hint: "Divide N(t+1) = N(t) + N(t - tau) by lambda^(t - tau) to get lambda^(tau+1) = lambda^tau + 1.",
      conceptsExplored: ["adaptive-systems-dangerous-middle-timescale-mismatch"],
    },
    {
      instruction:
        "Drop the lag and make the per-step growth factor random: 1.5 or 0.5 with equal probability, independently each step. Compute the arithmetic mean of the factor and the long-run growth factor per step, which is the geometric mean.",
      expectedOutcome:
        "The arithmetic mean is 1.0, but the long-run factor is sqrt(1.5 x 0.5) = sqrt(0.75), about 0.866, a log growth rate of about -0.144 per step. The population shrinks although the average factor is 1: multiplicative noise taxes long-run growth before any extinction threshold enters.",
      hint: "Over many steps half the factors are 1.5 and half are 0.5, so average the logarithms, not the factors.",
      conceptsExplored: ["adaptive-systems-dangerous-middle-timescale-mismatch"],
    },
    {
      instruction:
        "Keep the factors 1.5 and 0.5 and compare two ten-step sequences, each with five good and five bad steps: strict alternation starting with a good step, and a run of five bad steps first followed by five good ones. Start from 1 and record each path's final value and its lowest value.",
      expectedOutcome:
        "Both end at 0.75^5, about 0.237, because reordering factors does not change their product. The alternating path's lowest value is that final 0.237, while the blocked path falls to 0.5^5 = 0.03125 after its bad run, about 7.6 times lower. Against an extinction threshold of 0.1 only the correlated sequence goes extinct: correlation in the noise raises extinction risk with the endpoint unchanged.",
      hint: "Write out the alternating path: 1.5, 0.75, 1.125, 0.5625, and so on; every pair of steps multiplies by 0.75.",
      conceptsExplored: ["adaptive-systems-dangerous-middle-timescale-mismatch","adaptive-systems-growth-extinction-hedging-tradeoff"],
    },
    {
      instruction:
        "As a toy stand-in for demographic memory (an illustration, not the paper's mechanism), suppose a cohort feels the average of the last n values of a noise with variance 1 and correlation rho^k at lag k. Using Var = [n + 2 times the sum over k = 1 to n-1 of (n - k) rho^k] / n^2, compute the variance left for n = 2 and n = 4, with rho = 0 and rho = 0.9.",
      expectedOutcome:
        "For rho = 0 averaging leaves 0.5 at n = 2 and 0.25 at n = 4. For rho = 0.9 it leaves 0.95 at n = 2 and about 0.881 at n = 4. A window buffers well only when it is long compared with the noise correlation time, about 9.5 steps for rho = 0.9 (from -1/ln rho); a much shorter window removes little.",
      hint: "For n = 4 and rho = 0.9 the bracket is 4 + 2(3 x 0.9 + 2 x 0.81 + 1 x 0.729) = 14.098; divide by 16.",
      conceptsExplored: ["adaptive-systems-dangerous-middle-timescale-mismatch"],
    },
    {
      instruction:
        "Set steps 1 and 4 side by side for rho = 0.9. A lag of 2 cuts the growth factor from 2 to about 1.466, and in the toy a two-step window leaves 0.95 of the variance. Explain what this lag pays and what it buys, and contrast a lag near zero and a lag far longer than the correlation time.",
      expectedOutcome:
        "The lag of 2 pays about a 27 percent cut in growth factor (1.466 against 2) while leaving 95 percent of the environmental variance in place, so it carries the cost of waiting with almost none of the buffering. A lag near zero avoids the cost; a lag far longer than about 9.5 steps buys real averaging. The toy is a heuristic for why a middle band can do badly, not the paper's derivation.",
      hint: "Compare 1 - 1.466/2 with 1 - 0.95.",
      conceptsExplored: ["adaptive-systems-dangerous-middle-timescale-mismatch","adaptive-systems-thermodynamic-lag-error-bound"],
    },
    {
      instruction:
        "Plan a simulation of the full question in a few lines of code: a delayed population model whose birth rate is driven by noise with a tunable correlation time. List what you would sweep and what you would measure for each setting.",
      expectedOutcome:
        "You sweep the lag across values well below, near and well above the noise correlation time, and for each lag record, over many replicates, the mean log growth rate and the mean time to cross an extinction threshold. Plotting both against the lag lets you look for a non-monotonic shape instead of assuming that longer lags are always safer and slower.",
      hint: "Two outputs per lag, growth and persistence, are needed because the question is whether some lags lose on both.",
      conceptsExplored: ["adaptive-systems-dangerous-middle-timescale-mismatch","adaptive-systems-memory-induced-extreme-event-clustering"],
    },
    {
      instruction:
        "Read the three regimes in the abstract of arXiv 2512.05856 and match each to your steps, then say how the role of delay differs from the delay-connectivity oscillation threshold.",
      expectedOutcome:
        "Rapid reproduction maximizes linear growth but amplifies fluctuations and extinction risk (steps 1 to 3); delayed reproduction buffers environmental variability, substantially increasing mean extinction times despite slower growth (step 4); and a broad band of maladaptive intermediate life histories simultaneously reduces both growth and persistence, which the authors trace generically to the mismatch between reproductive timing and environmental autocorrelation. There the delay is a deterministic stability parameter; here it is scored against a noise timescale.",
      hint: "The paper reaches its result by numerical integration, analytical calculations and evolutionary simulations of a delayed-logistic model with colored multiplicative noise.",
      conceptsExplored: ["adaptive-systems-dangerous-middle-timescale-mismatch","adaptive-systems-delay-connectivity-oscillation-threshold"],
    },
  ],
};
