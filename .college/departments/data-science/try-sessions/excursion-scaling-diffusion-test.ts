/**
 * Excursion Scaling Diffusion Test try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/excursion-scaling-diffusion-test
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const excursionScalingDiffusionTestSession: TrySessionDefinition = {
  id: "data-science-excursion-scaling-diffusion-test-first-steps",
  title: "Excursion Counts: Telling Diffusion from Determinism",
  description:
    "Count how often a series moves eps away from its last marked value, watch how the count scales as eps shrinks, and use the log-log slope to separate a diffusion from a smooth deterministic signal.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Fix a counting rule: put the anchor at the first value; whenever the series has moved at least eps away from the anchor, add one excursion and move the anchor to the current value. Apply it by hand to the ramp 0, 1, 2, ..., 12 with eps = 3 and with eps = 6.",
      expectedOutcome:
        "eps = 3 gives 4 excursions (at 3, 6, 9 and 12) and eps = 6 gives 2 (at 6 and 12). Halving eps doubles the count, and N times eps equals the total rise of 12: for a monotone path the count is about its total variation divided by eps.",
      hint: "This rule is one simple way to count excursions of size at least eps; it is an illustration, not the exact construction of the paper.",
      conceptsExplored: ["data-science-excursion-scaling-diffusion-test"],
    },
    {
      instruction:
        "Now the diffusive case on paper. A standard fact: Brownian motion with variance sigma^2 per unit time, started at the centre of a band of half-width eps, takes expected time eps^2/sigma^2 to leave it. Use it to predict the count over [0, T] for sigma = 1 and T = 1 at eps = 0.2, 0.1, 0.05 and 0.025.",
      expectedOutcome:
        "Each excursion takes about eps^2 time units, so N is about sigma^2 T/eps^2 = [X]_T/eps^2: about 25, 100, 400 and 1600. Halving eps quadruples the count, a log-log slope of -2 against -1 for the ramp: quadratic variation, not total variation, sets the count.",
      hint: "Brownian paths have infinite total variation, so the ramp rule cannot apply; their quadratic variation over [0, T] is sigma^2 T.",
      conceptsExplored: ["data-science-excursion-scaling-diffusion-test"],
    },
    {
      instruction:
        "Simulate a random walk of 1,000,000 steps with Gaussian increments of standard deviation 0.001, so that T = 1 and sigma = 1. Estimate [X]_T by realized variance, the sum of squared increments; count excursions at eps = 0.2, 0.1, 0.05 and 0.025; form K(eps) = N_emp/(realized variance/eps^2), using realized variance over eps^2 as this session's stand-in for the theoretical count; and fit the slope of log N against log eps with np.polyfit.",
      expectedOutcome:
        "Realized variance is close to 1. The counts land near 25, 100, 400 and 1600, a few percent fewer at the smallest eps because a discrete walk overshoots eps; K(eps) stays near 1 and the fitted slope comes out near -2.",
      hint: "Keep eps well above the step size: at eps = 0.025 one excursion still spans hundreds of steps on average.",
      conceptsExplored: ["data-science-excursion-scaling-diffusion-test"],
    },
    {
      instruction:
        "Repeat with a smooth deterministic signal: x_i = sin(2 pi i/n) for i = 0, ..., n with n = 1,000,000. Count excursions at the same four eps values, compute realized variance and K(eps), and fit the slope.",
      expectedOutcome:
        "The sine rises 1, falls 2 and rises 1, a total variation of 4, so the counts sit a little under 4/eps (a few are lost at the turning points) and roughly double, not quadruple, each time eps halves: slope near -1. Realized variance is tiny and shrinks as n grows, since a smooth path has zero quadratic variation, so K(eps) is far above 1 and climbs with eps instead of staying flat.",
      hint: "A finely sampled Lorenz trajectory behaves the same way: irregular-looking, but smooth over any finite window.",
      conceptsExplored: ["data-science-excursion-scaling-diffusion-test","adaptive-systems-lorenz-predictability-limit"],
    },
    {
      instruction:
        "Make the volatility depend on the state: simulate X_{k+1} = X_k - X_k*dt + sqrt(0.2 + X_k^2)*sqrt(dt)*Z_k with standard normal Z_k, dt = 1e-6, 1,000,000 steps and X_0 = 1, for several seeds. Compute realized variance, counts, K(eps) and the slope for each path.",
      expectedOutcome:
        "Realized variance changes from path to path because the volatility follows the state, and the raw counts change with it. Where counts run into the hundreds, K(eps) stays near 1 and the slope near -2; at the largest eps a low-variance path has only a handful of excursions and K scatters. The law needs no constant volatility because it is stated in terms of [X]_T itself.",
      hint: "A continuous martingale is a Brownian motion run on the clock of its quadratic variation, so the counts follow [X]_T path by path.",
      conceptsExplored: ["data-science-excursion-scaling-diffusion-test","data-science-causal-sde-sigma-separation"],
    },
    {
      instruction:
        "Probe the limits of the scale window. On the random walk from step 3, count at eps = 0.002, 0.001 and 0.0005, near the step size 0.001, and recompute K(eps). Then consider a piecewise deterministic sampler, which moves in straight lines between random velocity flips.",
      expectedOutcome:
        "K(eps) falls well below 1 and the slope flattens: once eps nears the step size, a large share of single steps each complete an excursion, so the count is capped by the number of steps and can no longer grow like 1/eps^2. The sampler is random, yet its continuous path has finite variation and zero quadratic variation, so at small eps it follows the deterministic pattern: the test detects diffusion, not randomness in general.",
      hint: "The eps window, well above the sampling resolution and well below the range of the series, is part of the test and must be stated.",
      conceptsExplored: ["data-science-excursion-scaling-diffusion-test","data-science-piecewise-deterministic-markov-samplers"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2601.06009). Express the decision as a slope deviation, the fitted log-log slope of N_emp minus -2 (equivalently the slope of log K against log eps), and read the abstract for the systems it covers.",
      expectedOutcome:
        "The slope deviation is near 0 for the random walk and the state-dependent diffusion and near +1 for the sine. The paper summarizes K(eps) = N_emp/N_theory by a log-log slope deviation measuring the eps^-2 law, which holds universally for all continuous semimartingales with finite quadratic variation, including general Ito diffusions with nonlinear or state-dependent volatility, but fails sharply for deterministic systems; it demonstrates the method on canonical stochastic systems, some periodic and chaotic maps, systems with additive white noise and the stochastic Duffing system.",
      hint: "The abstract gives no numeric cutoff for the slope deviation, so a threshold you choose belongs in your stated protocol.",
      conceptsExplored: ["data-science-excursion-scaling-diffusion-test","data-hypothesis-testing"],
    },
  ],
};
