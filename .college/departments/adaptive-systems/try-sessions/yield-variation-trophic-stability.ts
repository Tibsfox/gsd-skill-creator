/**
 * Yield Variation Trophic Stability try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/yield-variation-trophic-stability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const yieldVariationTrophicStabilitySession: TrySessionDefinition = {
  id: "adaptive-systems-yield-variation-trophic-stability-first-steps",
  title: "Yield Variation Trophic Stability: When Gain Stops Tracking Depletion",
  description:
    "Starting from one feeding link, you see how unequal yields break the match between what a consumer takes and what it gains, why that weakens a stabilizing pairing in a toy random community, and how average efficiency sets how steeply energy falls off up the web, a toy picture of the directional energy flow behind the surviving-diversity gradient that the cited paper uses to locate instability.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take one consumer feeding on one resource. Let the consumer remove the resource at per-capita rate a = 2 and convert what it removes into its own growth with yield e = 0.5. Write the consumer's effect on the resource and the resource's effect on the consumer.",
      expectedOutcome:
        "The consumer's effect on the resource is -2 and the resource's effect on the consumer is e times a = +1. The gain is a fixed fraction of the depletion, gain/depletion = 0.5, so knowing how hard the consumer depletes the resource tells you exactly what it gains: the pair is reciprocal.",
      hint: "On a feeding link the gain is yield times consumption: of whatever the consumer takes, a fraction e becomes its growth.",
      conceptsExplored: ["adaptive-systems-yield-variation-trophic-stability"],
    },
    {
      instruction:
        "Now take three feeding links with depletion rates 1, 2 and 3 and the same yield 0.5 on every link. Compute the three gains and the Pearson correlation between depletion and gain across the links.",
      expectedOutcome:
        "The gains are 0.5, 1.0 and 1.5. Every gain is half its depletion, so the points lie on a line through the origin and the correlation is exactly 1: with equal yields, depletion predicts gain perfectly across the web.",
      hint: "Points on any straight line with positive slope have correlation 1; you do not need to compute the sums.",
      conceptsExplored: ["adaptive-systems-yield-variation-trophic-stability"],
    },
    {
      instruction:
        "Keep the depletions 1, 2 and 3 but give the three links yields 0.9, 0.5 and 0.1. Recompute the gains and the correlation between depletion and gain.",
      expectedOutcome:
        "The gains are 0.9, 1.0 and 0.3, and the correlation falls from 1 to about -0.79: the link that depletes its resource most now returns the least biomass. Yield variation has made the interactions nonreciprocal: how strongly a consumer depletes a resource no longer predicts how much biomass it gains from it.",
      hint: "Center both lists: depletion deviations are -1, 0, 1 and gain deviations are about 0.167, 0.267, -0.433; the cross-product sum is -0.6.",
      conceptsExplored: ["adaptive-systems-yield-variation-trophic-stability"],
    },
    {
      instruction:
        "Use a textbook random-matrix toy, not the paper's model: S = 100 species, self-regulation -1 on the diagonal, off-diagonal entries with standard deviation 0.1 and correlation rho between each pair A_ij and A_ji. By the elliptic law the eigenvalues fill an ellipse centred at -1 whose half-width along the real axis is 0.1 x sqrt(100) x (1 + rho). Find the rightmost eigenvalue for rho = -0.6, -0.2 and 0.",
      expectedOutcome:
        "The half-width is 1 + rho, so the rightmost eigenvalue sits near -1 + 0.4 = -0.6, then -1 + 0.8 = -0.2, then -1 + 1.0 = 0, the stability boundary. Negatively paired entries, like a depletion and a gain of opposite sign, pull the spectrum left; as unequal yields loosen that pairing, the toy community drifts toward the boundary.",
      hint: "With rho = 0 the ellipse becomes May's circle of radius sigma x sqrt(S) = 1, which just touches zero.",
      conceptsExplored: ["adaptive-systems-yield-variation-trophic-stability","adaptive-systems-time-varying-complexity-stability-bound"],
    },
    {
      instruction:
        "Energy moves up the web at an average transfer efficiency. Send 1000 units into the resource level and pass them up two steps with efficiency 0.2, then again with efficiency 0.05. Give the energy reaching consumers and predators and the ratio of predator to resource energy in each case.",
      expectedOutcome:
        "With efficiency 0.2 the levels receive 1000, 200 and 40 units, a ratio of 0.04; with 0.05 they receive 1000, 50 and 2.5 units, a ratio of 0.0025. Lowering efficiency makes the top-to-bottom ratio 16 times smaller: energy flow is directional, and less efficient flow leaves far less to support species higher up.",
      hint: "Each step multiplies by the efficiency, so two steps multiply by its square: 0.04 versus 0.0025.",
      conceptsExplored: ["adaptive-systems-yield-variation-trophic-stability"],
    },
    {
      instruction:
        "Read the cited result (arXiv 2601.12717): in a minimal three-level ecosystem, when energy flow is efficient, yield variation among predators is far more destabilizing than comparable variation among consumers, and an analytical criterion ties this asymmetry to a gradient in surviving diversity generated by directional energy flow. Using step 5 as a picture of directional energy flow, predict what lowering average efficiency does, then contrast the result with community stability regime inference.",
      expectedOutcome:
        "Lowering average efficiency steepens the surviving-diversity gradient, shifts stability from top-down towards bottom-up control and lets ecosystems tolerate greater yield variation, so the theory predicts that lower energy flow efficiency can stabilize complex food webs, with patterns consistent in aquatic and terrestrial data. Unlike reading one community's regime from aggregate abundances, stability here depends on where in the web the variation sits, not only on how much there is.",
      hint: "The abstract's key phrase is that stability depends not only on the overall amount of variation in energy flow, but also on where this variation occurs.",
      conceptsExplored: ["adaptive-systems-yield-variation-trophic-stability","adaptive-systems-community-stability-regime-inference"],
    },
  ],
};
