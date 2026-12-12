/**
 * Equation Discovery Attractor Equivalence try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/equation-discovery-attractor-equivalence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const equationDiscoveryAttractorEquivalenceSession: TrySessionDefinition = {
  id: "adaptive-systems-equation-discovery-attractor-equivalence-first-steps",
  title: "Attractor Equivalence: Different Equations, Same Behaviour",
  description:
    "Fit two different equations to the same samples, watch a small measurement error choose between them, then build a family of models that share one attractor and differ only in how fast they approach it. The examples are this session's illustrations, not the paper's systems.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "You measure the rate dx/dt at three states: at x = -1 it is 1, at x = 0 it is 0, at x = 1 it is -1. Check whether the model dx/dt = -x fits, whether dx/dt = -x^3 fits, and whether dx/dt = -0.5x - 0.5x^3 fits.",
      expectedOutcome:
        "All three fit with zero residual, because x^3 = x at x = -1, 0 and 1. Any model a*x + b*x^3 with a + b = -1 fits these samples exactly, so the data fix one combination of coefficients and leave the equation's form open.",
      hint: "Substitute each sampled x into each right-hand side.",
      conceptsExplored: ["adaptive-systems-equation-discovery-attractor-equivalence","adaptive-systems-functional-identifiability"],
    },
    {
      instruction:
        "Add one sample at x = 1.1 to pin the model down. The true system is dx/dt = -x, so the exact rate there is -1.1. Solve a + b = -1 together with 1.1a + 1.331b = d for the exact reading d = -1.1 and for a reading d = -1.15 that is off by 0.05.",
      expectedOutcome:
        "With d = -1.1 the fit is a = -1, b = 0, the true equation. With d = -1.15 it is b = -0.05/0.231, about -0.216, and a about -0.784: a reading wrong by 0.05 creates a cubic term the true system does not have. A reading of -1.05 gives b about +0.216 instead. The measurement decides the equation.",
      hint: "Substitute a = -1 - b into the second equation to get 0.231b = d + 1.1.",
      conceptsExplored: ["adaptive-systems-equation-discovery-attractor-equivalence"],
    },
    {
      instruction:
        "Move to the plane. Consider the family dx/dt = -y + c*x*(1 - x^2 - y^2), dy/dt = x + c*y*(1 - x^2 - y^2) with c > 0. Evaluate the right-hand side on the unit circle, then compute the rate of change of r = sqrt(x^2 + y^2) from r*dr/dt = x*dx/dt + y*dy/dt.",
      expectedOutcome:
        "On the unit circle the extra terms vanish and every member reads dx/dt = -y, dy/dt = x. In general dr/dt = c*r*(1 - r^2), which is zero at r = 1, positive inside and negative outside, so for every c > 0 the unit circle attracts nearby trajectories, and motion on it has angular speed 1 and period 2*pi. Different equations, one attractor.",
      hint: "x*dx/dt + y*dy/dt = c*(x^2 + y^2)*(1 - x^2 - y^2) because the -xy and +xy terms cancel.",
      conceptsExplored: ["adaptive-systems-equation-discovery-attractor-equivalence"],
    },
    {
      instruction:
        "Find where the family members differ. Linearise dr/dt = c*r*(1 - r^2) at r = 1 to get the decay rate of a small radial error, and evaluate it for c = 1 and c = 3.",
      expectedOutcome:
        "The derivative of c*r*(1 - r^2) at r = 1 is c*(1 - 3) = -2c, so a small radial error decays like exp(-2ct): rate 2 for c = 1 and rate 6 for c = 3. The models agree on the persistent rotation and disagree only about a transient that data recorded on the attractor never show.",
      hint: "d/dr of c*(r - r^3) is c*(1 - 3r^2).",
      conceptsExplored: ["adaptive-systems-equation-discovery-attractor-equivalence"],
    },
    {
      instruction:
        "Read the same result as a spectrum. Sampling every 0.5 time units, the rotation contributes eigenvalues of modulus 1 for every c, and the radial transient contributes exp(-2c*0.5) = exp(-c). Compute that second value for c = 1 and c = 3 and say which eigenvalues the two models share.",
      expectedOutcome:
        "The transient eigenvalue is exp(-1), about 0.368, for c = 1 and exp(-3), about 0.050, for c = 3. Both models share the modulus-1 eigenvalues that carry the rotation and differ only in the smaller ones. Comparing spectra from the top down reports the two models as equivalent on the attractor and locates their disagreement off it.",
      hint: "The function 1 - 1/r^2 decays exactly like exp(-2ct) along trajectories, so it is an eigenfunction of the evolution.",
      conceptsExplored: ["adaptive-systems-equation-discovery-attractor-equivalence","adaptive-systems-koopman-generator-edmd-approximation"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2509.03769). State what it reports for chaotic systems with imperfect data, what its Koopman calculation finds, and what it concludes about interpreting discovered equations.",
      expectedOutcome:
        "The paper shows that for many chaotic systems, widely used sparse-optimization methods produce models that depend sensitively on the measurement procedure, yet all such models generate virtually identical chaotic attractors. The different sets of equations agree in their large Koopman eigenvalues, and differences begin to appear when the eigenvalues are smaller than an equation-dependent threshold. It concludes that interpreting the governing equations physically may lead to misleading conclusions and that it would be more useful to work directly with the available data. Steps 2 and 5 are small pictures of the first two findings.",
      hint: "Your step 2 is the measurement sensitivity; your step 5 is the agreement of the leading spectrum.",
      conceptsExplored: ["adaptive-systems-equation-discovery-attractor-equivalence","adaptive-systems-koopman-generator-edmd-approximation","adaptive-systems-lorenz-predictability-limit"],
    },
  ],
};
