/**
 * Critical Load for Stability try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/critical-load-for-stability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const criticalLoadForStabilitySession: TrySessionDefinition = {
  id: "adaptive-systems-critical-load-for-stability-first-steps",
  title: "Critical Load for Stability: Existing Is Not Enough",
  description:
    "Linearize small rate networks by hand to see that a fixed point can exist yet be unstable, then use bulk and outlier eigenvalues to see how stability can switch for every stored pattern at one load.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the two-unit rate network dx/dt = -x + W tanh(x) with W = [[0, w], [w, 0]]. Check that x = 0 is a fixed point for every w, and write the Jacobian there as J = -I + W D, where D is the diagonal matrix of slopes tanh'(0).",
      expectedOutcome:
        "Because tanh(0) = 0, the origin satisfies dx/dt = 0 for any w, so it exists at every coupling strength. With tanh'(0) = 1, D = I and J = [[-1, w], [w, -1]], whose eigenvalues are -1 + w and -1 - w.",
      hint: "The eigenvectors of [[a, b], [b, a]] are (1, 1) and (1, -1), with eigenvalues a + b and a - b.",
      conceptsExplored: ["adaptive-systems-critical-load-for-stability"],
    },
    {
      instruction:
        "Evaluate the eigenvalues at w = 0.8 and at w = 1.5 and classify the origin each time. Then state the range of w in which it is stable.",
      expectedOutcome:
        "At w = 0.8 the eigenvalues are -0.2 and -1.8, both negative, so the origin is stable. At w = 1.5 they are 0.5 and -2.5; the positive one makes it a saddle, unstable although it still exists. It is stable exactly when |w| < 1.",
      hint: "Existence is a property of the equation x = W tanh(x); stability is a property of the eigenvalues of J at that point.",
      conceptsExplored: ["adaptive-systems-critical-load-for-stability"],
    },
    {
      instruction:
        "Switch to threshold-linear units, phi(x) = max(0, x), whose slope is 1 for an active unit and 0 for a silent one. With W = [[0, 0.5, 0.9], [0.5, 0, 0.9], [0.9, 0.9, 0]], find the eigenvalues of J = -I + W D when unit 3 is silent, D = diag(1, 1, 0), and when all three units are active, D = I.",
      expectedOutcome:
        "With unit 3 silent the third column of W D is zero, so J has eigenvalue -1 from that unit plus the eigenvalues of [[-1, 0.5], [0.5, -1]], namely -0.5 and -1.5: all negative, stable. With all units active W has eigenvalues -0.5 and (0.5 ± sqrt(6.73))/2, about 1.547 and -1.047, so J has -1.5, about 0.547 and about -2.047: unstable.",
      hint: "(1, -1, 0) is an eigenvector of W; the other two eigenvalues come from W acting on combinations of (1, 1, 0) and (0, 0, 1).",
      conceptsExplored: ["adaptive-systems-critical-load-for-stability"],
    },
    {
      instruction:
        "As a toy for the crosstalk from many stored patterns, let M be a symmetric random matrix whose entries have variance s^2/N, so for large N its eigenvalues fill the semicircle interval [-2s, 2s]. With J = -I + M, find the right edge of the bulk of J for s = 0.4 and for s = 0.6.",
      expectedOutcome:
        "The bulk of J fills [-1 - 2s, -1 + 2s]. For s = 0.4 its right edge is -0.2, so the bulk is stable; for s = 0.6 it is +0.2, so the bulk is unstable. In this toy the bulk stays stable exactly while s < 0.5.",
      hint: "Adding -I shifts every eigenvalue left by 1, so only the semicircle edge matters.",
      conceptsExplored: ["adaptive-systems-critical-load-for-stability","adaptive-systems-time-varying-complexity-stability-bound"],
    },
    {
      instruction:
        "Add a rank-one structured part along a unit vector u, M + theta u u^T. For a semicircle bulk with edge 2s this creates an outlier eigenvalue at theta + s^2/theta whenever theta > s. With s = 0.4, find the eigenvalue of J that this outlier gives for theta = 0.5 and for theta = 0.9.",
      expectedOutcome:
        "For theta = 0.5 the outlier sits at 0.5 + 0.16/0.5 = 0.82, so J has eigenvalue -0.18: stable. For theta = 0.9 it sits at 0.9 + 0.16/0.9, about 1.078, so J has about +0.078: unstable, although the bulk edge is still at -0.2. A stability check must follow the outliers as well as the bulk.",
      hint: "At theta = s the formula gives exactly the edge 2s; only theta above s pulls an eigenvalue out of the bulk.",
      conceptsExplored: ["adaptive-systems-critical-load-for-stability"],
    },
    {
      instruction:
        "Suppose, still in the toy, that every stored pattern sees crosstalk with the same statistics and that s grows with the number of stored patterns P. Explain why stability then switches for all patterns at the same P, and why that count is a different question from how many fixed points the couplings can create.",
      expectedOutcome:
        "If every stored fixed point has a Jacobian with the same bulk and outlier statistics, the stability condition is the same inequality for each, so crossing it flips them together: all stable below one value of P and all unstable above it. Steps 1 and 2 showed that existing and being stable are separate properties, so this stability count need not equal the largest number of fixed points that can exist.",
      hint: "Ask what in the inequality depends on which pattern you linearize around; in this toy, nothing does.",
      conceptsExplored: ["adaptive-systems-critical-load-for-stability","adaptive-systems-bounded-synapse-memory-horizon"],
    },
    {
      instruction:
        "Connect to the paper. State what Cohen and Lengyel show about stored fixed points, how they analyse the Jacobians, and what their analysis highlights about patterns and activation functions.",
      expectedOutcome:
        "Using random matrix theory on the bulk and outliers of the Jacobian eigenvalue spectra, in a broad class of networks with graded neural activities and noise, they show that either all fixed points are stable or all are unstable, depending on whether their number is below a critical load for stability, which is distinct from the classical critical capacity that measures the maximal number of achievable fixed points regardless of their stability. Their analysis highlights the computational benefits of sparse-like patterns and threshold-linear activation functions; step 3 showed one textbook way silent threshold-linear units drop out of the Jacobian.",
      hint: "Keep the two capacities apart: one counts fixed points that can exist, the other counts fixed points that can be stable.",
      conceptsExplored: ["adaptive-systems-critical-load-for-stability","adaptive-systems-bounded-synapse-memory-horizon"],
    },
  ],
};
