/**
 * Turnpike Property and Strict Dissipativity try-session (September-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/turnpike-property-strict-dissipativity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const turnpikePropertyStrictDissipativitySession: TrySessionDefinition = {
  id: "adaptive-systems-turnpike-property-strict-dissipativity-first-steps",
  title: "Turnpike Property: A Fixed Start Costs Only a Transient",
  description:
    "Fit a one-parameter model by simulation error with free and with fixed initial state and measure how far apart the two optimal outputs stay as the horizon grows. Then verify a strict dissipation inequality by hand and connect both to the equivalence proved by Julian D. Schiller and Matthias A. Müller (arXiv 2609.02071, 2026).",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the model x(k+1) = 0.5*x(k) + theta with output y(k) = x(k), and measured data equal to 2 at every step k = 0, ..., N-1, with N at least 2. Minimize the sum of squared differences between simulated and measured outputs over both theta and the initial state x(0).",
      expectedOutcome:
        "The cost is zero exactly when x(k) = 2 for all k, which needs x(0) = 2 and 0.5*2 + theta = 2, so theta = 1. The free-initial-state optimum is unique here and its optimal output sequence is 2, 2, 2, ... This is the reference solution that the fixed-start problem will be compared with.",
      hint: "A sum of squares is zero only if every term is zero; use the terms k = 0 and k = 1.",
      conceptsExplored: ["adaptive-systems-turnpike-property-strict-dissipativity"],
    },
    {
      instruction:
        "Now fix x(0) = 0 and, for the moment, keep theta = 1. Simulate five outputs and list their distances from the reference output 2. What do the distances sum to over these five steps, and over an unbounded horizon?",
      expectedOutcome:
        "The outputs are 0, 1, 1.5, 1.75, 1.875 with distances 2, 1, 0.5, 0.25, 0.125: the gap halves every step because the model contracts by 0.5. The distances sum to 3.875 over five steps and to 4 over all time, however long the horizon. Two simulations of one model from different initial states converge, which is what incremental stability means.",
      hint: "The gap obeys e(k+1) = 0.5*e(k) with e(0) = 2; sum the geometric series.",
      conceptsExplored: ["adaptive-systems-turnpike-property-strict-dissipativity","math-exponential-decay"],
    },
    {
      instruction:
        "Solve the fixed-start problem properly. With x(0) = 0 the simulated output is 2*theta*c(k), where c(k) = 1 - 0.5^k. Minimize the sum over k = 0, ..., N-1 of (2*theta*c(k) - 2)^2 over theta by hand for N = 4, then with a few lines of code for N = 20, 100 and 1000.",
      expectedOutcome:
        "Setting the derivative to zero gives theta = (sum of c(k)) / (sum of c(k)^2). For N = 4, c = 0, 0.5, 0.75, 0.875, so theta = 2.125/1.578125 = 1.3465 and the outputs are 0, 1.347, 2.020, 2.356: a short horizon overshoots to compensate for the bad start. For N = 20, 100 and 1000, theta = 1.0385, 1.0068 and 1.0007. The fixed-start optimum approaches the free-start optimum theta = 1 as the horizon grows.",
      hint: "From x(0) = 0, x(k) = theta*(1 - 0.5^k)/(1 - 0.5); the cost is a quadratic in theta.",
      conceptsExplored: ["adaptive-systems-turnpike-property-strict-dissipativity","stat-regression"],
    },
    {
      instruction:
        "For each horizon in the previous step, compute two measures of the gap to the reference output: the summed (cumulative) deviation, the sum over k of |y_fixed(k) - 2|, and the count (cardinality) of steps with |y_fixed(k) - 2| > 0.1.",
      expectedOutcome:
        "The summed deviation is 3.03, 4.66, 5.15 and 5.31 for N = 4, 20, 100 and 1000, levelling off near 16/3 = 5.33 instead of growing with N. The count of steps further than 0.1 from the reference is 3, 4, 5 and 5. Almost all of a long optimal output sequence lies within 0.1 of the reference, and the price of the fixed start is a bounded transient: turnpike behaviour.",
      hint: "The deviation is 2*(theta - 1) - 2*theta*0.5^k; the first term shrinks like 1/N and is added about N times.",
      conceptsExplored: ["adaptive-systems-turnpike-property-strict-dissipativity"],
    },
    {
      instruction:
        "Separate a sum-based notion of closeness from a count-based one on bare sequences of deviations. (a) Show that if non-negative deviations d(k) sum to at most C, then fewer than C/eps of them exceed eps. (b) For d(k) = 1/k, k = 1, ..., N, count the terms above 0.1 and compute the sum for N = 100 and N = 10000.",
      expectedOutcome:
        "(a) Each term above eps adds more than eps to the sum, so there are fewer than C/eps of them: a bounded sum forces a bounded count. (b) Exactly 9 terms exceed 0.1 (k = 1, ..., 9) for every N of at least 9, yet the sums are 5.19 and 9.79 and keep growing like ln N. A count can stay bounded where a sum does not. The paper introduces a cardinality turnpike property and shows that it is strictly weaker than the cumulative notion.",
      hint: "1/k > 0.1 means k < 10; the harmonic sum is about ln N + 0.577.",
      conceptsExplored: ["adaptive-systems-turnpike-property-strict-dissipativity"],
    },
    {
      instruction:
        "Turn to the certificate, in its standard optimal-control form. The system is x+ = 2x + u with stage cost u^2, constraints |x| <= 2 and |u| <= 3, and reference x = 0, u = 0 with cost 0. With storage function L(x) = -x^2/2, expand the slack s(x, u) = u^2 + L(x) - L(2x + u), complete the square in u, and evaluate it at (x, u) = (1, -1).",
      expectedOutcome:
        "s = u^2 - x^2/2 + (2x + u)^2/2 = 1.5*u^2 + 2*x*u + 1.5*x^2 = 1.5*(u + 2x/3)^2 + (5/6)*x^2, so s(x, u) >= (5/6)*x^2 for every input: the stage cost covers the increase in storage with a margin that grows with distance from the reference. That is strict dissipativity. At (1, -1): s = 1 + (-0.5) - (-0.5) = 1, which is above 5/6.",
      hint: "(2x + u)^2/2 = 2x^2 + 2xu + u^2/2, and 1.5*(u + 2x/3)^2 uses up (2/3)*x^2 of the 1.5*x^2.",
      conceptsExplored: ["adaptive-systems-turnpike-property-strict-dissipativity","adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Sum the inequality of the previous step along a feasible trajectory of length N from x(0) = 2 with total cost J_N. Bound the optimal J_N by the cost of a simple feasible plan: u = -3, then u = -2, then u = 0 from then on. Deduce a bound on the sum of x(k)^2 that does not depend on N, and relate the argument to the paper's theorem.",
      expectedOutcome:
        "The storage terms telescope: (5/6) * sum of x(k)^2 <= J_N + L(x(0)) - L(x(N)). The plan visits x = 2, 1, 0 and costs 9 + 4 = 13, so the optimal J_N <= 13 for every N; with L(2) = -2 and -L(x(N)) <= 2 the right side is at most 13, hence along the optimal trajectory the sum of x(k)^2 is at most 13*6/5 = 15.6 at any horizon and at most 62 steps can have |x(k)| >= 0.5. Strict dissipativity, bounded storage and a cheap way to reach the reference together force the turnpike. The paper proves that under a mild reachability condition the cumulative turnpike property, coercivity of the value function and a tailored notion of strict dissipativity are equivalent, and gives sufficient conditions based on incremental output stability, convexity of the stage cost and a suitable optimality condition.",
      hint: "Each step with |x(k)| >= 0.5 adds at least 0.25 to the sum, and 15.6/0.25 = 62.4; the feasible plan plays the role of a reachability assumption.",
      conceptsExplored: ["adaptive-systems-turnpike-property-strict-dissipativity","adaptive-systems-recurrent-lyapunov-functions","adaptive-systems-stochastic-behavioral-predictive-control"],
    },
  ],
};
