/**
 * Sample Coverage ISS Certificate try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/sample-coverage-iss-certificate
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const sampleCoverageIssCertificateSession: TrySessionDefinition = {
  id: "adaptive-systems-sample-coverage-iss-certificate-first-steps",
  title: "Sample Coverage ISS Certificate: From Grid Points to a Region",
  description:
    "Starting from a scalar system with a bounded disturbance, you derive the input-to-state ultimate bound, then reuse it to extend a Lyapunov decrease check made only at grid samples to a whole region, treating the gap to the nearest sample as the disturbance, as the cited paper does for learned neural controllers (arXiv 2612.14397, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the scalar system x' = -x + d(t) with |d(t)| <= 0.5 for all t and x(0) = 2. Write the solution with the variation-of-constants formula and bound |x(t)|. What does the bound tend to as t grows, and which constant disturbance attains it?",
      expectedOutcome:
        "x(t) = 2e^(-t) + integral from 0 to t of e^(-(t-s)) d(s) ds, so |x(t)| <= 2e^(-t) + 0.5(1 - e^(-t)) = 0.5 + 1.5e^(-t). The bound tends to 0.5, and the constant d = 0.5 drives x(t) to exactly 0.5. The initial state is forgotten exponentially while the disturbance leaves a residue proportional to its size: input-to-state stability with gain 1.",
      hint: "The integral of e^(-(t-s)) over s from 0 to t equals 1 - e^(-t).",
      conceptsExplored: ["adaptive-systems-sample-coverage-iss-certificate"],
    },
    {
      instruction:
        "Repeat the argument with the Lyapunov function V = x^2. Compute V' along the system, use 2xd <= x^2 + d^2 to reach an inequality of the form V' <= -aV + b, and solve it by comparison. Then state the general rule for V' <= -alpha V + delta with delta >= 0.",
      expectedOutcome:
        "V' = -2x^2 + 2xd <= -x^2 + d^2 <= -V + 0.25, so V(t) <= e^(-t)V(0) + 0.25(1 - e^(-t)) and ultimately V <= 0.25, which is |x| <= 0.5 as in step 1. In general V' <= -alpha V + delta gives V(t) <= e^(-alpha t)V(0) + (delta/alpha)(1 - e^(-alpha t)): the ultimate level is delta/alpha, and every sublevel set {V <= c} with c >= delta/alpha on which the inequality holds is forward invariant.",
      hint: "The bound on V(t) is a weighted average of V(0) and delta/alpha, so it never exceeds the larger of the two.",
      conceptsExplored: ["adaptive-systems-sample-coverage-iss-certificate"],
    },
    {
      instruction:
        "A learned certificate is checked only on a grid. For grid spacing h = 0.1, find the largest possible distance from a point to its nearest grid point, first on a line and then on a square grid in the plane. How many grid points cover the box [-1, 1]^2?",
      expectedOutcome:
        "On a line the worst point lies midway between neighbours, at h/2 = 0.05. In the plane it is the centre of a grid cell, at sqrt((h/2)^2 + (h/2)^2) = h/sqrt(2), about 0.0707. The box [-1, 1]^2 needs 21 x 21 = 441 grid points.",
      hint: "The point of a square cell farthest from all four corners is its centre.",
      conceptsExplored: ["adaptive-systems-sample-coverage-iss-certificate"],
    },
    {
      instruction:
        "Let r(x) = V'(x) + alpha V(x) be the decrease residual of a learned controller, measured from state derivatives at the 441 samples, with alpha = 0.5. Suppose the worst sampled residual is 0.01 and r is Lipschitz with constant L = 1.2 on the box. Bound r everywhere in the box, then use step 2 to find the ultimate level of V.",
      expectedOutcome:
        "Every point lies within about 0.0707 of a sample, so r(x) <= 0.01 + 1.2 x 0.0707, about 0.0949, on the whole box. That is V' <= -0.5V + 0.0949, so the ultimate level is 0.0949/0.5, about 0.19, and each sublevel set {V <= c} with c >= 0.19 that stays inside the box is forward invariant. The gap to the nearest sample has entered exactly as the bounded disturbance did in step 2.",
      hint: "|r(x) - r(x_i)| <= L|x - x_i|, and |x - x_i| is at most the covering distance from step 3.",
      conceptsExplored: ["adaptive-systems-sample-coverage-iss-certificate"],
    },
    {
      instruction:
        "Halve the spacing to h = 0.05 and recompute the number of samples, the residual bound and the ultimate level. What does the ultimate level approach as h shrinks to zero, and which term is left?",
      expectedOutcome:
        "The box now needs 41 x 41 = 1681 samples, about four times as many. The covering distance is 0.05/sqrt(2), about 0.0354, the bound becomes 0.01 + 1.2 x 0.0354, about 0.0524, and the ultimate level drops to about 0.105. As h shrinks to zero the coverage term vanishes and the level approaches 0.01/0.5 = 0.02, set by the worst sampled violation alone.",
      hint: "Write the ultimate level as (r_max + L h/sqrt(2))/alpha and let h go to zero.",
      conceptsExplored: ["adaptive-systems-sample-coverage-iss-certificate"],
    },
    {
      instruction:
        "Suppose the origin is an equilibrium and is one of the samples. Evaluate r at the origin and explain why the Lipschitz route certifies an ultimate bound but not, by itself, convergence to the origin. What condition would give exponential convergence?",
      expectedOutcome:
        "At an equilibrium V = 0 and V' = 0, so r = 0 at the origin and the worst sampled residual is at least 0. Any positive spacing then makes delta = r_max + L h/sqrt(2) strictly positive, and the comparison argument leaves a sublevel set of level delta/alpha around the origin: practical stability. If the prescribed decrease V' <= -alpha V holds throughout an admissible sublevel set, delta is 0 there and V(t) <= e^(-alpha t)V(0), exponential convergence, which mirrors the abstract's condition that the prescribed decrease hold throughout an admissible sublevel.",
      hint: "With delta = 0 the bound from step 2 reduces to e^(-alpha t)V(0).",
      conceptsExplored: ["adaptive-systems-sample-coverage-iss-certificate"],
    },
    {
      instruction:
        "Place the construction beside the paper and beside recurrent Lyapunov functions. In two or three sentences, say what the paper learns, what its sufficient condition is built from, and how its use of data differs from certifying stability by letting trajectories leave and re-enter sub-level sets.",
      expectedOutcome:
        "The paper learns a neural correction to local linear feedback and a Lyapunov function positive definite by construction, evaluates each candidate from state derivatives measured under its feedback law, and builds its sufficient condition from a Lipschitz bound on the residual gap and the maximum sampled violation, which yields forward invariance and an explicit ultimate state bound without a separate formal counterexample search (arXiv 2612.14397, 2026). Recurrent Lyapunov functions relax the requirement that trajectories never leave a sub-level set, whereas the sample-coverage certificate keeps a decrease condition and bounds what can happen between the states where it was checked.",
      hint: "Ask of each method what it checks on data and what it concludes about states it never visited.",
      conceptsExplored: ["adaptive-systems-sample-coverage-iss-certificate","adaptive-systems-recurrent-lyapunov-functions"],
    },
  ],
};
