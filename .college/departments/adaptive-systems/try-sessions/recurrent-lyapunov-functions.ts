/**
 * Recurrent Lyapunov Functions try-session (August-2026 arXiv scan).
 *
 * @module departments/adaptive-systems/try-sessions/recurrent-lyapunov-functions
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const recurrentLyapunovFunctionsSession: TrySessionDefinition = {
  id: "adaptive-systems-recurrent-lyapunov-functions-first-steps",
  title: "Recurrent Lyapunov Functions: Leave the Level Set, but Come Back",
  description:
    "Work a two-state linear example by hand to see a norm fail as a classical Lyapunov function yet succeed as a recurrent one, then connect the return-time bookkeeping to the trajectory-data certification of Siegelmann, Paganini and Mallada (arXiv 2608.26447, 2026).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the scalar system x_{k+1} = 0.5 x_k and the candidate V(x) = |x|. From x_0 = 1 list the next three states and say whether a trajectory that starts in the sub-level set {V <= 1} can ever leave it.",
      expectedOutcome:
        "The states are 0.5, 0.25 and 0.125, so V halves every step and never rises. Every sub-level set {V <= c} is forward invariant: a trajectory that starts inside stays inside. This is the classical Lyapunov picture, in which the function decreases along trajectories and its sub-level sets are nested traps.",
      hint: "Forward invariant means: start in the set, stay in the set at all later times.",
      conceptsExplored: ["adaptive-systems-recurrent-lyapunov-functions","math-exponential-decay"],
    },
    {
      instruction:
        "Now take a two-state system with state (p, q): p_{k+1} = 0.5 p_k + q_k and q_{k+1} = 0.5 q_k, that is x_{k+1} = A x_k with A = [[0.5, 1], [0, 0.5]]. Use V = max(|p|, |q|). From the start (1, 1) compute the next three states and V at each.",
      expectedOutcome:
        "The states are (1.5, 0.5), (1.25, 0.25) and (0.875, 0.125), so V runs 1, 1.5, 1.25, 0.875. V rises above its starting value, so the box {V <= 1} is not forward invariant and V is not a classical Lyapunov function, even though both eigenvalues of A are 0.5 and the system is stable. At step 3 the trajectory is back inside the box.",
      hint: "Update p first using the old q, then halve q.",
      conceptsExplored: ["adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Show the return is not luck. Compute A^3 and its largest absolute row sum, which bounds V after 3 steps divided by V at the start for every starting point. State the return time of every sub-level set {V <= c}.",
      expectedOutcome:
        "A^3 = [[0.125, 0.75], [0, 0.125]] with absolute row sums 0.875 and 0.125, so V after 3 steps is at most 0.875 times its starting value from every start. Any trajectory that begins in {V <= c} is back inside after at most 3 steps: each sub-level set is recurrent although none is invariant, which is the defining property of a recurrent Lyapunov function.",
      hint: "A^2 = [[0.25, 1], [0, 0.25]]. For the max norm, the worst-case growth factor of a matrix is its largest absolute row sum.",
      conceptsExplored: ["adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Turn recurrence into stability. Using the row sums of A and A^2, find the largest factor by which V can exceed its value at the start of a 3-step window. Then for eps = 0.3 give a delta such that V <= delta at the start keeps V <= eps at every later step.",
      expectedOutcome:
        "The row sums are 1.5 for A and 1.25 for A^2, so inside a window V is at most 1.5 times its value at the window start, and each window start is no larger than the one before. Hence V never exceeds 1.5 times its initial value, and delta = 0.3 / 1.5 = 0.2 works. Recurrence plus a bounded excursion gives stability; since each return also shrinks V by the factor 0.875, the state converges to the origin.",
      hint: "Split time into windows of 3 steps: bound V at the window starts first, then inside each window.",
      conceptsExplored: ["adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Repeat with a different norm, V = |p| + |q|, from the start (0, 1). List the next three states and V at each, and compare the return time with the max-norm case.",
      expectedOutcome:
        "The states are (1, 0.5), (1, 0.25) and (0.75, 0.125), so V again runs 1, 1.5, 1.25, 0.875 and the return comes at step 3. The largest absolute column sum of A^3 is 0.875, so this holds from every start. No tailored function was needed; a plain norm served. The paper's converse theorems are norm-based: under the corresponding stability conditions, any norm is an RLF for their practical versions.",
      hint: "For the sum norm, the worst-case growth factor of a matrix is its largest absolute column sum.",
      conceptsExplored: ["adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Count returns. Each 3-step window guarantees that V shrinks by the factor 0.875. Starting from V = 1, how many windows n guarantee V <= eps for eps = 10^-3, and how many for eps = 10^-6?",
      expectedOutcome:
        "n must satisfy 0.875^n <= eps, which gives n = 52 for eps = 10^-3 and n = 104 for eps = 10^-6. Squaring the precision only doubles the count, so it grows like log(1/eps). This is a count of returns along a trajectory. The abstract reports the same order for a different quantity: certifying stability up to an eps-neighborhood needs only O(log(1/eps)) trajectory evaluations.",
      hint: "n is ln(1/eps) / ln(1/0.875) rounded up, and ln(1/0.875) is about 0.1335.",
      conceptsExplored: ["adaptive-systems-recurrent-lyapunov-functions","math-logarithmic-scales","math-exponential-decay"],
    },
    {
      instruction:
        "Price a sharper certificate. Over a window of tau steps the max-norm factor is (1 + 2 tau) / 2^tau, so the certified per-step rate is that factor raised to the power 1/tau. Evaluate it for tau = 3, 5, 10 and 20 and compare with the true asymptotic rate 0.5.",
      expectedOutcome:
        "The certified rates are about 0.956, 0.808, 0.678 and 0.602. Each longer window certifies a faster decay, but no finite window reaches 0.5, the long-run rate of the matrix powers set by the eigenvalue (its logarithm is the Lyapunov exponent). A tighter certificate costs longer trajectories. This is a hand-sized analogue of what the abstract reports for its algorithms: constants growing as the certified decay rate nears the true one, exposing an intrinsic performance-cost trade-off.",
      hint: "For tau = 3 the factor is 7/8 and for tau = 5 it is 11/32; take the tau-th root.",
      conceptsExplored: ["adaptive-systems-recurrent-lyapunov-functions","adaptive-systems-lyapunov-gradient-stability"],
    },
  ],
};
