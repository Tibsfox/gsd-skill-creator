/**
 * Excitation Gramian as Information Curvature try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/excitation-gramian-as-information-curvature
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const excitationGramianAsInformationCurvatureSession: TrySessionDefinition = {
  id: "adaptive-systems-excitation-gramian-as-information-curvature-first-steps",
  title: "Excitation as Curvature: One Matrix, Three Readings",
  description:
    "Compute the excitation Gramian for small regressor sequences and read it as loss curvature, as Fisher information and as an excitation test. The last steps separate data-supplied information from confinement, the distinction drawn in arXiv 2610.04822 (2026).",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Scalar case. The model is y_t = φ_t·θ with regressor values φ = 1, 2, 0, 1 over four samples. Compute the Gramian (the sum of φ_t²) and the second derivative in θ of the accumulated loss L(θ) = ½ Σ (y_t − φ_t θ)².",
      expectedOutcome:
        "The Gramian is 1 + 4 + 0 + 1 = 6, and d²L/dθ² = Σ φ_t² = 6 as well: the Gramian is the curvature of the accumulated prediction loss. The sample with φ = 0 adds nothing to either.",
      hint: "Differentiate one term ½(y − φθ)² twice in θ; the data y drop out.",
      conceptsExplored: ["adaptive-systems-excitation-gramian-as-information-curvature","adaptive-systems-self-tuning-regulator"],
    },
    {
      instruction:
        "Two parameters, constant regressor φ_t = (1, 1) for N = 5 samples. Compute the Gramian G = Σ φ_t φ_tᵀ and its eigenvalues and eigenvectors. What can the data determine about θ = (θ1, θ2)?",
      expectedOutcome:
        "G = [[5,5],[5,5]], with eigenvalue 10 along (1, 1) and eigenvalue 0 along (1, −1). The loss is curved along θ1 + θ2 and flat along θ1 − θ2: only the sum is determined. This is partial excitation, curvature restricted to a subspace.",
      hint: "Check G·(1, 1) and G·(1, −1).",
      conceptsExplored: ["adaptive-systems-excitation-gramian-as-information-curvature","adaptive-systems-functional-identifiability"],
    },
    {
      instruction:
        "Make the regressor alternate: φ_t = (1, 1) for even t and (1, −1) for odd t. Compute the Gramian over any window of two consecutive samples and over 20 samples.",
      expectedOutcome:
        "A two-sample window gives [[1,1],[1,1]] + [[1,−1],[−1,1]] = [[2,0],[0,2]], with both eigenvalues 2, and this holds for every such window: the regressor is persistently exciting with window length 2 and level 2. Over 20 samples G = [[20,0],[0,20]], so curvature grows uniformly in every direction.",
      hint: "The off-diagonal entries cancel between an even and an odd sample.",
      conceptsExplored: ["adaptive-systems-excitation-gramian-as-information-curvature"],
    },
    {
      instruction:
        "Add Gaussian measurement noise of standard deviation σ = 0.5 to y. The Fisher information for θ is G/σ². Compute it for one two-sample window and for 20 samples of the alternating regressor, and give the Cramér-Rao lower bound on the variance of an unbiased estimate of each parameter.",
      expectedOutcome:
        "σ² = 0.25, so one window gives Fisher information [[8,0],[0,8]] and a variance bound of 1/8 = 0.125 per parameter; 20 samples give [[80,0],[0,80]] and a bound of 1/80 = 0.0125. Up to the factor 1/σ², excitation is statistical information.",
      hint: "For a diagonal information matrix the bound on each parameter is the reciprocal of its diagonal entry.",
      conceptsExplored: ["adaptive-systems-excitation-gramian-as-information-curvature","math-information-geometry"],
    },
    {
      instruction:
        "Finite excitation. Use the alternating regressor for t = 0..3, then φ_t = (1, 1) for ten more samples. Compute the accumulated Gramian and its eigenvalues, and compare with the Gramian of the last two samples alone.",
      expectedOutcome:
        "The first four samples give [[4,0],[0,4]]; ten samples of (1, 1) add [[10,10],[10,10]], for a total of [[14,10],[10,14]] with eigenvalues 24 along (1, 1) and 4 along (1, −1). The last two samples alone give [[2,2],[2,2]], with eigenvalues 4 and 0. An estimator that keeps the accumulated matrix retains the curvature 4 acquired early; one that sees only recent data has lost it.",
      hint: "Eigenvalues of [[a,b],[b,a]] are a + b and a − b.",
      conceptsExplored: ["adaptive-systems-excitation-gramian-as-information-curvature","adaptive-systems-controller-identifiability-regret"],
    },
    {
      instruction:
        "Information versus confinement by regularization. Go back to φ_t = (1, 1), N = 5, with true θ = (3, 1) and noiseless data y_t = 4. Add the penalty ½(θ1² + θ2²) to the loss. Give the Hessian's eigenvalues and the minimizer.",
      expectedOutcome:
        "The Hessian is G + I with eigenvalues 11 and 1, so the minimizer is now unique. The stationarity conditions 5(θ1 + θ2 − 4) + θ1 = 0 and 5(θ1 + θ2 − 4) + θ2 = 0 give θ1 = θ2 = 20/11 ≈ 1.82. The sum, 40/11 ≈ 3.64, is near the true 4, but the difference is 0 where the truth is 2: the curvature 1 along (1, −1) came from the penalty, not from data, and it confined the estimate without informing it.",
      hint: "Subtract the two stationarity conditions to get θ1 = θ2.",
      conceptsExplored: ["adaptive-systems-excitation-gramian-as-information-curvature"],
    },
    {
      instruction:
        "Confinement by a hard constraint, then the paper. A scalar loss ½·4·(θ − 1.5)² is minimized over the interval [0, 1]. From θ = 0.9 take one gradient step of size 0.1 and project back onto the interval. At θ = 1, what motion does the projected gradient flow allow? Relate steps 6 and 7 to the paper's distinction.",
      expectedOutcome:
        "The gradient at 0.9 is 4(0.9 − 1.5) = −2.4, so the step gives 0.9 + 0.24 = 1.14, projected to 1. At θ = 1 the descent direction is +2, pointing out of the set; its projection onto the tangent cone (non-positive directions) is 0, so the flow rests at 1 and the outward part is absorbed by the normal cone. The paper describes deterministic adaptation on a closed convex parameter set as a projected gradient/Onsager flow, with tangent and normal cones recovering projection, and distinguishes information supplied by data from confinement supplied by regularization or hard constraints.",
      hint: "At the upper endpoint of an interval, feasible directions point left or stay put.",
      conceptsExplored: ["adaptive-systems-excitation-gramian-as-information-curvature","math-bregman-projection"],
    },
  ],
};
