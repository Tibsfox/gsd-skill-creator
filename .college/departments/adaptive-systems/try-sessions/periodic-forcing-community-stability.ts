/**
 * Periodic Forcing Community Stability try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/periodic-forcing-community-stability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const periodicForcingCommunityStabilitySession: TrySessionDefinition = {
  id: "adaptive-systems-periodic-forcing-community-stability-first-steps",
  title: "Periodic Forcing Community Stability: Average the Edge, Then Watch the Speed",
  description:
    "You start with a scalar growth rate that cycles, scale up to a May-type community whose spectral edge oscillates, meet a matrix whose snapshot eigenvalues mislead, and end with the cited paper's slow-limit averaging rule and its high-frequency rescue.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take one perturbation obeying dx/dt = a(t)x with a(t) = -0.5 + cos(2 pi t/T) and period T = 2. Integrate over one period and give the growth factor x(T)/x(0), the long-run exponential rate, and the fraction of each period during which a(t) > 0.",
      expectedOutcome:
        "The cosine integrates to zero over a period, so ln x changes by -0.5T = -1 and x(T)/x(0) = e^(-1), about 0.368; the long-run rate is the time average of a(t), -0.5, so the perturbation decays. Yet a(t) > 0 whenever cos > 0.5, which is one third of every period: momentary instability does not decide the outcome.",
      hint: "For a scalar linear equation, x(t) = x(0) exp(integral of a), so the exponent is just the average of a(t).",
      conceptsExplored: ["adaptive-systems-periodic-forcing-community-stability"],
    },
    {
      instruction:
        "Now use May's static picture: S = 400 species, self-regulation -1 on the diagonal, random interactions with standard deviation sigma. The eigenvalues fill a disk of radius sigma x sqrt(S) centred at -1. Find the rightmost eigenvalue for sigma = 0.04 and sigma = 0.06, and the sigma at which stability is lost.",
      expectedOutcome:
        "sqrt(400) = 20, so the radius is 0.8 for sigma = 0.04 and 1.2 for sigma = 0.06, giving rightmost eigenvalues near -0.2 (stable) and +0.2 (unstable). Stability is lost at sigma = 0.05, where the radius reaches 1.",
      hint: "The spectral edge is the centre plus the radius: -1 + sigma x 20.",
      conceptsExplored: ["adaptive-systems-periodic-forcing-community-stability","adaptive-systems-time-varying-complexity-stability-bound"],
    },
    {
      instruction:
        "Let the environment scale the interaction strength by s(t) = 1 + 0.5 cos(omega t) with sigma = 0.04, so A(t) = -I + s(t)B for one fixed random matrix B. Write the spectral edge as a function of time, its range, the fraction of time it is positive and its time average.",
      expectedOutcome:
        "The edge is -1 + 0.8 s(t) = -0.2 + 0.4 cos(omega t), ranging from -0.6 to +0.2, positive one third of the time, with average -0.2. A worst-snapshot check says unstable, the averaged edge says stable with exponent about -0.2. Because every snapshot is -I plus a positive multiple of the same B, the snapshots share eigenvectors and the averaged rule is exact at any forcing frequency.",
      hint: "The solution is exp(-t I + (integral of s) B) x(0), so only the average of s(t) matters.",
      conceptsExplored: ["adaptive-systems-periodic-forcing-community-stability"],
    },
    {
      instruction:
        "Now let the eigenvectors move. Take A(t) with rows (-1 + 1.5 cos^2 t, 1 - 1.5 sin t cos t) and (-1 - 1.5 sin t cos t, -1 + 1.5 sin^2 t). Compute its trace, determinant and eigenvalues, then check by substitution that x(t) = e^(t/2)(-cos t, sin t) solves dx/dt = A(t)x.",
      expectedOutcome:
        "The trace is -0.5 and the determinant 0.5 at every t, so the eigenvalues are -0.25 +/- 0.661i at every instant, always in the left half-plane; yet the substitution works and the solution grows like e^(t/2). When the matrix's eigenvectors rotate on the same timescale as its rates, snapshot eigenvalues and their average can both mislead, which is why an averaging rule needs slow variation.",
      hint: "In the determinant the 2.25 sin^2 t cos^2 t terms cancel; this is the classical Markus-Yamabe example.",
      conceptsExplored: ["adaptive-systems-periodic-forcing-community-stability","adaptive-systems-non-normal-route-to-chaos"],
    },
    {
      instruction:
        "Apply the cited slow-limit result (arXiv 2608.14081): in slowly varying environments and under a large-system approximation, the maximal Lyapunov exponent is approximated by the time-averaged rightmost spectral edge of the instantaneous interaction matrix. Judge a community whose edge oscillates slowly as -0.1 + 0.3 sin(omega t), then one whose edge oscillates as +0.1 + 0.3 sin(omega t).",
      expectedOutcome:
        "The averaged edges are -0.1 and +0.1, so the first community is predicted stable and the second unstable, even though both spend part of each cycle on the other side of zero. The paper turns this into explicit stability criteria and, within its random-matrix ensembles, a topology-dependent ordering of local perturbation stability supported by numerical simulations.",
      hint: "Over a full period the sine averages to zero, leaving only the mean of the edge.",
      conceptsExplored: ["adaptive-systems-periodic-forcing-community-stability"],
    },
    {
      instruction:
        "Recall the inverted pendulum that a fast-vibrating pivot can hold upright. Read the paper's result beyond the adiabatic regime and say which community from step 5 fast forcing could change, and what step 3 implies about the kind of modulation that could do it.",
      expectedOutcome:
        "Rapid environmental oscillations dynamically stabilize otherwise unstable ecosystems, a high-frequency rescue effect absent from static theories, so the +0.1 community, unstable under the slow rule, is the candidate for rescue. Step 3 showed that rescaling one fixed matrix by a positive factor averages exactly at every frequency, so a rescue must come from modulations that do more than rescale a single matrix.",
      hint: "Static theory sees only snapshots and the slow rule sees only the average; the rescue is a separate regime that appears only when the forcing is fast.",
      conceptsExplored: ["adaptive-systems-periodic-forcing-community-stability","adaptive-systems-community-stability-regime-inference"],
    },
  ],
};
