/**
 * Generalized Hamiltonian Monte Carlo try-session (November-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/generalized-hamiltonian-monte-carlo
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const generalizedHamiltonianMonteCarloSession: TrySessionDefinition = {
  id: "data-science-generalized-hamiltonian-monte-carlo-first-steps",
  title: "Generalized Hamiltonian Monte Carlo: One Sampler, Three Dials",
  description:
    "Run leapfrog by hand on a standard normal target, then turn the three dials of generalized HMC (trajectory length, momentum refreshment, Metropolis correction) and see why hierarchical variance structures and non-reversibility complicate tuning and diagnosis.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Target a standard normal: U(q) = q^2/2, so H(q, p) = q^2/2 + p^2/2 and the gradient of U is q. Starting from (q, p) = (0, 1) with step size eps = 0.5, do one leapfrog step: half step p <- p - (eps/2)*q, full step q <- q + eps*p, half step p <- p - (eps/2)*q. Compute H before and after and the Metropolis acceptance probability min(1, exp(-(H_new - H_old))).",
      expectedOutcome:
        "The first half step leaves p = 1 (the gradient at q = 0 is 0); then q = 0.5; then p = 1 - 0.25*0.5 = 0.875. H goes from 0.5 to 0.125 + 0.3828125 = 0.5078125, a change of +0.0078125, so the proposal is accepted with probability exp(-0.0078125), about 0.992. The exact dynamics would keep H constant; the small drift is the integrator's error, and the accept-reject step is what stops that error from biasing the samples.",
      hint: "0.875^2 = 0.765625.",
      conceptsExplored: ["data-science-generalized-hamiltonian-monte-carlo"],
    },
    {
      instruction:
        "Check the property that makes the Metropolis correction valid. Take the end point (0.5, 0.875), flip the momentum to get (0.5, -0.875), apply the same leapfrog step, and flip the momentum again. Where do you land?",
      expectedOutcome:
        "Half step: p = -0.875 - 0.25*0.5 = -1. Full step: q = 0.5 + 0.5*(-1) = 0. Half step: p = -1 - 0.25*0 = -1. Flipping gives (0, 1), exactly the starting point. Leapfrog followed by a momentum flip is its own inverse, and it also preserves volume in (q, p) space, which is why the acceptance probability needs only the change in H and no Jacobian term.",
      hint: "Each of the three sub-steps is a shear: it changes one coordinate using only the other.",
      conceptsExplored: ["data-science-generalized-hamiltonian-monte-carlo"],
    },
    {
      instruction:
        "Add the second dial. Instead of drawing a fresh momentum every iteration, set p_new = c*p + sqrt(1 - c^2)*xi with xi standard normal. For c = 0.8, write the update, verify that p_new is standard normal whenever p is, and give the correlation between p and p_new. What do c = 0 and c = 1 mean?",
      expectedOutcome:
        "sqrt(1 - 0.64) = 0.6, so p_new = 0.8*p + 0.6*xi. Its mean is 0 and its variance is 0.64 + 0.36 = 1, so the standard normal momentum distribution is preserved for any c between 0 and 1. The correlation between p and p_new is 0.8. c = 0 is full refreshment (ordinary HMC forgets its direction every iteration); c = 1 never refreshes. An intermediate c lets short trajectories keep heading the same way; a rejected proposal must then flip the momentum, and the resulting chain is not reversible.",
      hint: "Var(a*p + b*xi) = a^2 + b^2 for independent unit-variance terms.",
      conceptsExplored: ["data-science-generalized-hamiltonian-monte-carlo","data-normal-distribution","data-correlation"],
    },
    {
      instruction:
        "Recover a Langevin sampler. Set the trajectory length to one leapfrog step and c = 0. Starting from position q with fresh momentum xi, write the proposed position as a function of q and xi for a general U, then for U(q) = q^2/2, q = 1, eps = 0.5. What sampler is this with the Metropolis correction, and what is it without?",
      expectedOutcome:
        "One step gives q_new = q - (eps^2/2)*U'(q) + eps*xi: a gradient step plus Gaussian noise. For the example the proposal is normal with mean 1 - 0.125*1 = 0.875 and standard deviation 0.5. With the Metropolis correction this is the Metropolis-adjusted Langevin algorithm; without it, it is the unadjusted Langevin algorithm, cheaper per step but biased. Many leapfrog steps with c = 0 and the correction give standard HMC. Three dials, several named samplers.",
      hint: "Substitute the first half step p = xi - (eps/2)*U'(q) into q + eps*p.",
      conceptsExplored: ["data-science-generalized-hamiltonian-monte-carlo","math-wasserstein-gradient-flow-langevin"],
    },
    {
      instruction:
        "Find what leapfrog conserves. For this target define the modified Hamiltonian Hm(q, p) = p^2/2 + (1 - eps^2/4)*q^2/2. With eps = 0.5, evaluate Hm at the start (0, 1) and at the end (0.5, 0.875) of step 1. If you ran the sampler with full momentum refreshment and no correction, what variance would the positions have? What weight would turn a draw at q = 0.5 back into a draw from the true target?",
      expectedOutcome:
        "The factor is 1 - 0.0625 = 0.9375. At (0, 1), Hm = 0.5; at (0.5, 0.875), Hm = 0.3828125 + 0.9375*0.125 = 0.5: conserved exactly, while H drifted. The uncorrected sampler therefore preserves the density exp(-Hm), whose position marginal is normal with variance 1/0.9375, about 1.067, instead of 1. An acceptance test on Hm would accept every proposal for this target, but the draws then need importance weights proportional to exp(-(H - Hm)) = exp(-eps^2*q^2/8), which is exp(-0.0078125), about 0.992, at q = 0.5. This is the modified, or shadow, Hamiltonian direction: fewer rejections, paid for with weights.",
      hint: "The weight is the ratio of the true density exp(-H) to the sampled density exp(-Hm).",
      conceptsExplored: ["data-science-generalized-hamiltonian-monte-carlo","data-science-relative-entropy-sampler-iteration-length"],
    },
    {
      instruction:
        "Meet the geometry that hierarchical variance parameters produce. In the funnel example a log-variance v is N(0, 9) and a coefficient x given v is N(0, exp(v)). Compute the standard deviation of x at v = -6 and at v = 6 and their ratio. Leapfrog with the identity metric on a normal target with standard deviation s is stable only for eps < 2s; with v held fixed, what step size does the neck require, and how many such steps span one standard deviation of x in the mouth?",
      expectedOutcome:
        "The standard deviation is exp(v/2): about 0.0498 at v = -6 and about 20.09 at v = 6, a ratio of exp(6), about 403. Stability in the neck needs eps below about 0.0996, and at that step size one standard deviation in the mouth takes about 20.09/0.0996, roughly 202 steps. No single step size and trajectory length suits both regions. This is why the metric is a design direction of its own: a position-dependent metric, as in Riemannian HMC, rescales the momentum to the local scale.",
      hint: "v = -6 and v = 6 are each two standard deviations from the mean of v, so neither region is negligible.",
      conceptsExplored: ["data-science-generalized-hamiltonian-monte-carlo","math-information-geometry"],
    },
    {
      instruction:
        "Diagnose the output. For a stationary chain with lag-k autocorrelations rho_k, the effective sample size of N draws is N/(1 + 2*(sum of rho_k over k >= 1)). Compute it for N = 900 when rho_k = 0.8^k. Separately, compute the Kish effective sample size (sum of w)^2/(sum of w^2) for four draws with weights 1, 1, 1, 3. Then read the abstract of arXiv 2611.15634: what does it say standard effective sample size estimators miss for the samplers of steps 3 and 5?",
      expectedOutcome:
        "The sum of 0.8^k over k >= 1 is 4, so the denominator is 9 and the effective sample size is 100. For the weights, 6^2/12 = 3: four weighted draws are worth three. The survey states that the standard estimators assume a reversibility that generalized and modified samplers lack, and ignore the importance weights that modified Hamiltonians introduce; the partially refreshed chain of step 3 is not reversible and the shadow sampler of step 5 carries weights. The survey treats the metric (as in Riemannian HMC), the Hamiltonian used by the acceptance test (as in modified or shadow HMC) and the numerical integrator (as in multi-stage splitting schemes) as three further, largely independent directions, and closes with the open problems these methods face for hierarchical models, taking joint longitudinal and time-to-event models as the motivating example.",
      hint: "A geometric series with ratio r sums to r/(1 - r) when it starts at k = 1.",
      conceptsExplored: ["data-science-generalized-hamiltonian-monte-carlo","data-science-relative-entropy-sampler-iteration-length","data-correlation"],
    },
  ],
};
