/**
 * Graded Information Processing Capacity try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/graded-information-processing-capacity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const gradedInformationProcessingCapacitySession: TrySessionDefinition = {
  id: "adaptive-systems-graded-information-processing-capacity-first-steps",
  title: "Graded Information Processing Capacity: One Total, Many Profiles",
  description:
    "Compute by hand the capacities of a one-variable linear reservoir driven by coin-flip inputs, see two systems with the same total and different delay profiles, then add a squared readout and watch a second sector fill. The toy is this session's illustration, not the paper's system.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take x_t = a x_(t-1) + u_t with independent inputs u_t equal to +1 or -1 with probability one half. Without simulating, find the stationary variance P of x from P = a^2 P + 1 for a = 0.5 and a = 0.8.",
      expectedOutcome:
        "P = 1/(1 - a^2): 4/3 (about 1.333) for a = 0.5 and 25/9 (about 2.778) for a = 0.8. The equation P = a^2 P + 1 is a one-dimensional discrete Lyapunov equation: the covariance came from algebra, not from a trajectory.",
      hint: "x_t is a x_(t-1) plus an independent term of variance 1, so variances add.",
      conceptsExplored: ["adaptive-systems-graded-information-processing-capacity"],
    },
    {
      instruction:
        "Define the capacity for the target u_(t-k) as the squared correlation between x_t and u_(t-k). Write x_t as the sum over k of a^k u_(t-k), find the covariance, and evaluate the capacity for k = 0, 1, 2 with a = 0.5.",
      expectedOutcome:
        "The covariance of x_t with u_(t-k) is a^k, so the capacity is a^(2k)/P = a^(2k) (1 - a^2). For a = 0.5: 0.75 at delay 0, 0.1875 at delay 1 and 0.046875 at delay 2.",
      hint: "The target has variance 1 and x has variance P, so squared correlation is covariance squared over P.",
      conceptsExplored: ["adaptive-systems-graded-information-processing-capacity"],
    },
    {
      instruction:
        "Sum the delay capacities over all k for a = 0.5, then repeat the first three delays and the total for a = 0.8. Compare the share of capacity at delays 3 and beyond in the two systems.",
      expectedOutcome:
        "Both totals equal 1, the number of readout variables. For a = 0.8 the first three capacities are 0.36, 0.2304 and 0.147456. The share at delays of 3 or more is a^6: 0.015625 for a = 0.5 against 0.262144 for a = 0.8. The total cannot tell the two systems apart; the profile graded by delay can.",
      hint: "The sum is a geometric series: (1 - a^2) times 1/(1 - a^2). The tail from delay 3 is a^6.",
      conceptsExplored: ["adaptive-systems-graded-information-processing-capacity"],
    },
    {
      instruction:
        "Ask for a function that combines two input times: the target u_t u_(t-1). Compute its covariance with the readout x_t.",
      expectedOutcome:
        "The covariance is the sum over k of a^k E[u_(t-k) u_t u_(t-1)], and every term is zero because a product of three coin flips with at least one unpaired factor has mean zero. The capacity is 0: a readout that is linear in the inputs has nothing in the two-time sector.",
      hint: "For k = 0 the product is u_t^2 u_(t-1) = u_(t-1), which has mean zero; the same happens for k = 1.",
      conceptsExplored: ["adaptive-systems-graded-information-processing-capacity","math-walsh-system-dyadic-harmonic-analysis"],
    },
    {
      instruction:
        "Add a second readout, x_t^2, with a = 0.5. Expand x_t^2 using u^2 = 1, find the variance of x_t^2, and compute the capacity of x_t^2 for the target u_t u_(t-1).",
      expectedOutcome:
        "x_t^2 = P + 2 times the sum over j < k of a^(j+k) u_(t-j) u_(t-k), so after removing its mean it lies entirely in the two-time sector. Its variance is 2[(sum of a^(2k))^2 - sum of a^(4k)] = 2(16/9 - 16/15) = 64/45, about 1.422. The covariance with u_t u_(t-1) is 2a = 1, so the capacity is 1/(64/45) = 45/64, about 0.703.",
      hint: "The products u_(t-j) u_(t-k) for different pairs are uncorrelated with variance 1, so the variance is 4 times the sum over j < k of a^(2(j+k)).",
      conceptsExplored: ["adaptive-systems-graded-information-processing-capacity","math-walsh-system-dyadic-harmonic-analysis"],
    },
    {
      instruction:
        "Build the profile graded by number of input times for the readouts {x_t, x_t^2} at a = 0.5: total capacity in the one-time sector, total in the two-time sector, and the capacities for the pairs of delays (0,2) and (1,2). Then say what the profile becomes if only x_t can be observed.",
      expectedOutcome:
        "The pair (j,k) has capacity 4 a^(2(j+k))/(64/45): 45/256 (about 0.176) for (0,2) and 45/1024 (about 0.044) for (1,2); over all pairs the capacities sum to 1. The profile is (1, 1) with total 2, the number of readouts. Restricting the observable to x_t alone gives (1, 0): a whole sector disappears while the dynamics are unchanged.",
      hint: "x_t and the centred x_t^2 are uncorrelated because the third moment of x is zero by symmetry, so their capacities add sector by sector.",
      conceptsExplored: ["adaptive-systems-graded-information-processing-capacity"],
    },
    {
      instruction:
        "Connect the toy to the paper. State in two or three sentences what Jeanfavre, Marković and Haack establish beyond this hand calculation, using only what their abstract claims.",
      expectedOutcome:
        "You state that the paper introduces gradings as partitions of the space of functions of the input sequence into orthogonal sectors, and shows that for state-affine systems driven by independent inputs, a class encompassing finite-dimensional quantum reservoirs with classical inputs, capacities and their graded profiles are determined by covariance matrices satisfying Lyapunov equations, to all orders in the input and at all delays, without generating trajectories; applied to dissipative quantum reservoirs it distinguishes computational regimes invisible to the total capacity, reveals symmetry-imposed limits, and quantifies the impact of restricted observables and shot noise.",
      hint: "Your step 1 was a Lyapunov equation for one covariance; your step 3 was a regime invisible to the total; your step 6 was a restricted observable.",
      conceptsExplored: ["adaptive-systems-graded-information-processing-capacity","adaptive-systems-internal-model-principle-observers"],
    },
  ],
};
