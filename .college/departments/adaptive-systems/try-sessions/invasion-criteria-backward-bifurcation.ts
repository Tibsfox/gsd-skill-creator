/**
 * Invasion Criteria Backward Bifurcation try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/invasion-criteria-backward-bifurcation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const invasionCriteriaBackwardBifurcationSession: TrySessionDefinition = {
  id: "adaptive-systems-invasion-criteria-backward-bifurcation-first-steps",
  title: "When Invasion Analysis Misses Coexistence",
  description:
    "You check that invasion signs settle a well-mixed two-species replicator, compute a spatial invasion rate as a principal eigenvalue, and then trace a backward bifurcation in a toy model where a stable coexistence state survives a negative invasion rate.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write the well-mixed replicator for the frequency p of species 1 as dp/dt = p(1 - p)[l1(1 - p) - l2 p], where l1 is species 1's invasion fitness when rare among species 2 and l2 is species 2's when rare among species 1. Find the interior equilibrium and its stability for l1 = 0.2, l2 = 0.3, then examine l1 = -0.2, l2 = 0.3.",
      expectedOutcome:
        "For l1 = 0.2, l2 = 0.3 the interior equilibrium is p* = l1/(l1 + l2) = 0.4 and it is stable, since the bracket falls from +0.2 at p = 0 to -0.3 at p = 1. For l1 = -0.2 the bracket is -0.2 - 0.1p, negative for every p, so species 2 excludes species 1. Because the bracket is linear in p it has at most one root, so the two signs decide everything: both positive, coexistence; both negative, bistability; mixed, dominance.",
      hint: "Evaluate the bracket at p = 0 and p = 1; those two values are exactly the two invasion fitnesses, with a sign flip on the second.",
      conceptsExplored: ["adaptive-systems-invasion-criteria-backward-bifurcation"],
    },
    {
      instruction:
        "Add space with two patches. Rare species 1 has local invasion fitness 0.4 in patch 1 and -0.6 in patch 2, and moves between patches at rate 0.2. Its linearized densities obey du/dt = M u with M = [[0.4 - 0.2, 0.2], [0.2, -0.6 - 0.2]]. Compute the principal eigenvalue of M.",
      expectedOutcome:
        "M = [[0.2, 0.2], [0.2, -0.8]] has trace -0.6 and determinant -0.2, so its eigenvalues are (-0.6 plus or minus the square root of 1.16)/2, about 0.239 and -0.839. The spatial invasion rate is about 0.239, positive, although the patch-average fitness is -0.1: in space the invasion rate is a principal eigenvalue, not an average.",
      hint: "For a 2-by-2 matrix the eigenvalues are (trace plus or minus the square root of trace squared minus 4 det)/2.",
      conceptsExplored: ["adaptive-systems-invasion-criteria-backward-bifurcation","adaptive-systems-critical-patch-size-nonlocal-dispersal"],
    },
    {
      instruction:
        "Now take a toy model, this session's stand-in for the extra nonlinearity spatial structure can create and not the paper's model: dp/dt = p(1 - p) g(p) with g(p) = L + 3p - 4p^2. Compute the two invasion rates, g(0) for species 1 and -g(1) for species 2, at L = -0.5, and state what classical invasion analysis predicts.",
      expectedOutcome:
        "Species 1's invasion rate is g(0) = -0.5 and species 2's is -g(1) = 1 - L = 1.5. Species 1 cannot invade and species 2 can, so invasion analysis predicts that species 2 excludes species 1.",
      hint: "g(1) = L + 3 - 4 = L - 1.",
      conceptsExplored: ["adaptive-systems-invasion-criteria-backward-bifurcation"],
    },
    {
      instruction:
        "Find the interior equilibria at L = -0.5 by solving 4p^2 - 3p + 0.5 = 0, decide the stability of each from the sign of g between them, and predict where trajectories starting at p = 0.4 and p = 0.2 end.",
      expectedOutcome:
        "The roots are p = (3 plus or minus 1)/8, that is 0.25 and 0.5. Since g(0.1) = -0.24, g(0.375) = 0.0625 and g(0.75) = -0.5, p = 0 is stable, 0.25 is unstable, 0.5 is stable and p = 1 is unstable. From p = 0.4 the system settles at the coexistence state 0.5; from p = 0.2 species 1 dies out.",
      hint: "Where g changes from positive to negative as p increases, the equilibrium attracts.",
      conceptsExplored: ["adaptive-systems-invasion-criteria-backward-bifurcation"],
    },
    {
      instruction:
        "Trace the branches p = (3 plus or minus the square root of (9 + 16L))/8 as L varies. Evaluate them at L = 0 and L = 0.16, and find the value of L where they meet.",
      expectedOutcome:
        "At L = 0 the roots are 0 and 0.75: the unstable branch leaves the boundary p = 0 exactly where species 1's invasion rate crosses zero. At L = 0.16 the roots are 0.8 and -0.05, so only 0.8 lies inside. The branches meet at a fold at L = -9/16 = -0.5625, p = 0.375. The unstable branch runs into the region of negative invasion rate: a backward bifurcation, with stable coexistence for every L between -0.5625 and 0.",
      hint: "The fold is where the square root vanishes, 9 + 16L = 0.",
      conceptsExplored: ["adaptive-systems-invasion-criteria-backward-bifurcation","adaptive-systems-mean-field-phase-transition-order"],
    },
    {
      instruction:
        "Sweep L slowly downward from 0.16, starting on the coexistence state p = 0.8, past -0.6, then sweep back up past 0, assuming a trickle of species 1 keeps arriving so its frequency never sits at exactly zero. Describe the path p follows.",
      expectedOutcome:
        "Going down, p follows the upper branch until the fold at L = -0.5625 (p = 0.375) and then collapses to 0. Coming back, species 1 stays absent until L passes 0, where its invasion rate turns positive and p jumps to the upper branch near 0.75. The two thresholds differ: invasion happens at 0, collapse at -0.5625, a hysteresis loop invasion analysis cannot see.",
      hint: "Between the two thresholds the outcome depends on history, which a sign test at the boundary cannot encode.",
      conceptsExplored: ["adaptive-systems-invasion-criteria-backward-bifurcation"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2608.05914, 2026), whose replicator has pairwise invasion fitnesses varying across space and frequencies evolving under diffusion and advection. State what replaces the invasion fitnesses there and what the paper shows about them.",
      expectedOutcome:
        "The classical invasion fitnesses are replaced by spatial invasion rates, the principal eigenvalues of the linearized operators, as in step 2. The paper shows these rates do not fully determine the qualitative dynamics: spatial heterogeneity can induce a backward bifurcation, generating stable coexistence states even in parameter regimes where the well-mixed replicator predicts competitive exclusion, and it derives an explicit local condition for this mechanism.",
      hint: "Your toy shows the shape of the failure; the paper's condition is stated for its own spatial model.",
      conceptsExplored: ["adaptive-systems-invasion-criteria-backward-bifurcation","adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
  ],
};
