/**
 * Non-Normal Route to Chaos try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/non-normal-route-to-chaos
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const nonNormalRouteToChaosSession: TrySessionDefinition = {
  id: "adaptive-systems-non-normal-route-to-chaos-first-steps",
  title: "Non-Normal Route to Chaos: Stable Eigenvalues, Growing Products",
  description:
    "Use one 2x2 matrix with both eigenvalues at 0.5 to see transient amplification, then reinject the amplified direction and watch a product of spectrally stable factors grow at a positive exponent. Finish by matching the result to the signature the paper reports for its deterministic maps.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take A = [[0.5, 2], [0, 0.5]]. Read off its eigenvalues and spectral radius, then compute A applied to the unit vector (0, 1) and the length of the result.",
      expectedOutcome:
        "A is upper triangular, so both eigenvalues are 0.5 and the spectral radius is 0.5. Yet A(0, 1) = (2, 0.5), of length about 2.062: one step stretches this unit vector by more than a factor of two.",
      hint: "The eigenvalues of a triangular matrix are its diagonal entries; the off-diagonal 2 is invisible to them.",
      conceptsExplored: ["adaptive-systems-non-normal-route-to-chaos"],
    },
    {
      instruction:
        "Compute the singular values of A as square roots of the eigenvalues of A^T A = [[0.25, 1], [1, 4.25]]. Check that their product equals |det A|.",
      expectedOutcome:
        "A^T A has trace 4.5 and determinant 0.0625, so its eigenvalues are about 4.486 and 0.0139 and the singular values are about 2.118 and 0.118, with product 0.25 = det A. For a normal matrix the largest singular value equals the spectral radius; here it is 2.118 against 0.5. A is even defective: its two eigenvectors have merged into one, the extreme of non-orthogonality.",
      hint: "The eigenvalues of a symmetric 2x2 matrix are trace/2 plus or minus the square root of (trace/2)^2 minus the determinant.",
      conceptsExplored: ["adaptive-systems-non-normal-route-to-chaos","math-biorthogonal-directed-graph-fourier"],
    },
    {
      instruction:
        "Iterate the same map. Write A = 0.5 I + N with N = [[0, 2], [0, 0]], note that N^2 = 0, find the upper-right entry of A^n, and evaluate it for n = 1, 2, 3, 4 and 10.",
      expectedOutcome:
        "A^n = 0.5^n I + n 0.5^(n-1) N, so the upper-right entry is 4n 0.5^n: 2, 2, 1.5, 1 and about 0.039. Repeating one non-normal map gives transient growth that dies out; the growth rate of A^n tends to ln 0.5 ≈ -0.693 per step.",
      hint: "Because N^2 = 0 and I commutes with N, the binomial expansion of (0.5 I + N)^n stops after two terms.",
      conceptsExplored: ["adaptive-systems-non-normal-route-to-chaos"],
    },
    {
      instruction:
        "Reinject the amplified direction by alternating A and A^T, so the two-step product is A^T A. Find its spectral radius, explain why A^T sends the output direction A stretches most back to the input direction A stretches most, and compute the growth exponent per step.",
      expectedOutcome:
        "A^T A has spectral radius about 4.486 = 2.118^2, so the norm grows by that factor every two steps and the exponent is ln 2.118 ≈ 0.750 per step, positive although every factor has eigenvalues 0.5. A maps its top right singular vector v1 to 2.118 u1 and A^T maps u1 to 2.118 v1, so the amplified direction is fed back where amplification is largest.",
      hint: "For the top singular pair, A v1 = sigma1 u1 and A^T u1 = sigma1 v1; A^T A and A A^T share their nonzero eigenvalues.",
      conceptsExplored: ["adaptive-systems-non-normal-route-to-chaos","math-sylvester-product-spectrum-reduction","adaptive-systems-gain-bounded-online-controller-updates"],
    },
    {
      instruction:
        "Vary the non-normality. For A_c = [[0.5, c], [0, 0.5]] alternated with its transpose the exponent is ln sigma_max(A_c). Find the c at which sigma_max = 1, then evaluate the exponent at c = 0.5, 1 and 2.",
      expectedOutcome:
        "sigma_max = 1 when 1 - (c^2 + 0.5) + 0.0625 = 0, so c = 0.75. The exponent is about -0.212 at c = 0.5 (sigma 0.809), 0.188 at c = 1 (sigma 1.207) and 0.750 at c = 2, while the eigenvalues stay at 0.5 throughout: growing non-normality alone drives the exponent through zero.",
      hint: "Put x = 1 into the characteristic polynomial x^2 - (trace) x + det of A_c^T A_c, whose trace is c^2 + 0.5 and determinant 0.0625.",
      conceptsExplored: ["adaptive-systems-non-normal-route-to-chaos"],
    },
    {
      instruction:
        "Turn this into a check. You must certify that an iterated or feedback map contracts. Say which Jacobian quantity you would bound, and why the spectral-radius reading used for marginal stability in Lyapunov gradient stability is not enough.",
      expectedOutcome:
        "Bound the largest singular value, the induced 2-norm: if it stays below some q < 1 across a convex region, every step shrinks distances by at least the factor q there. A spectral radius below 1 at every point certifies nothing for products of non-normal Jacobians, as steps 4 and 5 showed; the top Lyapunov exponent of the product, not the eigenvalues of each factor, decides growth.",
      hint: "The mean value inequality bounds |f(x) - f(y)| by the largest Jacobian norm on the segment from x to y times |x - y|.",
      conceptsExplored: ["adaptive-systems-non-normal-route-to-chaos","adaptive-systems-lyapunov-gradient-stability"],
    },
    {
      instruction:
        "Compare with the signature the paper reports. Write down rho, sigma and lambda1 for the alternating example with c = 2, and list what the paper's maps add beyond this linear switched system.",
      expectedOutcome:
        "The example has rho = 0.5 < 1, sigma ≈ 2.118 > 1 and lambda1 ≈ 0.750 > 0, matching the paper's signature rho_traj^max < 1, sigma_traj^max > 1, lambda1 > 0. A linear product simply grows without bound; the paper (arXiv 2603.08191, 2026) builds four low-dimensional deterministic maps, partition-reinjected, phase-prescribed, feedback-driven and affine-reinjected, whose chaos is sustained rather than transient, with an increase of attractor dimension.",
      hint: "Chaos needs bounded orbits as well as a positive exponent; in the paper the reinjection of transiently amplified directions recurs on an attractor.",
      conceptsExplored: ["adaptive-systems-non-normal-route-to-chaos"],
    },
  ],
};
