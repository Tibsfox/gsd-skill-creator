/**
 * Yaglom Limits Open Dynamical Systems try-session (November-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/yaglom-limits-open-dynamical-systems
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const yaglomLimitsOpenDynamicalSystemsSession: TrySessionDefinition = {
  id: "math-yaglom-limits-open-dynamical-systems-first-steps",
  title: "Yaglom Limits: The Law of the Survivors",
  description:
    "Watch mass leak out of a map with a hole, then renormalise a two-state chain on survival and find the limiting law of the survivors as an eigenvector.",
  estimatedMinutes: 23,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the tripling map T(x) = 3x mod 1 on [0,1) with the open middle third (1/3, 2/3) as the hole. Pick x uniformly at random. Compute the probability that x is outside the hole, that x and T(x) are both outside, and that x, T(x) and T(T(x)) are all outside. Which points never fall in?",
      expectedOutcome:
        "The probabilities are 2/3, 4/9 and 8/27: each further step keeps the fraction 2/3 of the survivors, so the survival probability after n checks is (2/3)^n and the escape rate is ln(3/2), about 0.405 per step. The points that never enter the hole are those with a ternary expansion using only the digits 0 and 2, the middle-thirds Cantor set, which has length zero.",
      hint: "T shifts the ternary expansion one place to the left; landing in the hole means the leading ternary digit is 1.",
      conceptsExplored: ["math-yaglom-limits-open-dynamical-systems","math-fractal-geometry","math-exponential-decay"],
    },
    {
      instruction:
        "Now a random open system small enough to do by hand: states A and B plus a hole. From A: stay at A with probability 0.5, move to B with 0.1, fall into the hole with 0.4. From B: move to A with 0.6, stay at B with 0.4. Write the substochastic matrix Q (rows A, B) and, starting at B at time 0, compute the row vector of mass still at (A, B) after 1, 2 and 3 steps by mu_n = mu_(n-1) Q.",
      expectedOutcome:
        "Q = [[0.5, 0.1], [0.6, 0.4]]. The masses are (0.6, 0.4), then (0.54, 0.22), then (0.402, 0.142), with totals 1, 0.76 and 0.544. The surviving mass keeps shrinking, and without conditioning the only long-run statement is that everything ends in the hole.",
      hint: "Row A of Q sums to 0.6, not 1; the missing 0.4 is the mass lost to the hole.",
      conceptsExplored: ["math-yaglom-limits-open-dynamical-systems","math-perron-frobenius-flow-semigroup"],
    },
    {
      instruction:
        "Condition on survival: divide each mass vector from step 2 by its total. Repeat the whole computation starting from A, and compare the two sequences of conditional laws.",
      expectedOutcome:
        "From B: (0.6, 0.4), (0.711, 0.289), (0.739, 0.261). From A the masses are (0.5, 0.1), (0.31, 0.09), (0.209, 0.067) with totals 0.6, 0.4, 0.276, giving (0.833, 0.167), (0.775, 0.225), (0.757, 0.243). The two sequences close in on (0.75, 0.25) from opposite sides: given survival, the chain forgets where it started. That common limit is the Yaglom limit.",
      hint: "Conditional law at time n = (mass at A, mass at B) / (total surviving mass).",
      conceptsExplored: ["math-yaglom-limits-open-dynamical-systems"],
    },
    {
      instruction:
        "Find the eigenvalues of Q and the left eigenvector nu (nu Q = lambda nu) for the larger one, normalised to sum 1. Then start the chain from nu and compute the surviving mass and the conditional law after one step.",
      expectedOutcome:
        "The characteristic polynomial is lambda^2 - 0.9 lambda + 0.14 = (lambda - 0.7)(lambda - 0.2). For lambda = 0.7, nu = (0.75, 0.25). Starting from nu, one step gives (0.525, 0.175) = 0.7 nu: exactly 30% of the mass is lost and the conditional law is nu again. So nu is conditionally invariant (quasi-stationary), survival from nu is exactly 0.7^n, and the escape rate is -ln 0.7, about 0.357 per step.",
      hint: "The first column of nu Q = 0.7 nu reads 0.5 nu_A + 0.6 nu_B = 0.7 nu_A, so nu_A = 3 nu_B.",
      conceptsExplored: ["math-yaglom-limits-open-dynamical-systems","math-perron-frobenius-centrality"],
    },
    {
      instruction:
        "Measure the speed of convergence in step 3. For the start at B, list the gap 0.75 minus the conditional mass at A for n = 1, 2, 3, and the ratios of successive gaps. Compare with the ratio of the two eigenvalues.",
      expectedOutcome:
        "The gaps are 0.15, about 0.0395 and about 0.0110; the ratios are about 0.263 and 0.279, climbing toward 0.2/0.7 = 2/7, about 0.286. The second eigenvalue relative to the first sets the rate: this separation is the spectral gap, and it is what makes the renormalised law converge exponentially fast.",
      hint: "Use the unrounded conditional masses 0.54/0.76 and 0.402/0.544.",
      conceptsExplored: ["math-yaglom-limits-open-dynamical-systems","math-exponential-decay"],
    },
    {
      instruction:
        "Find the right eigenvector h (Q h = 0.7 h) and interpret it. Then build the chain conditioned never to fall in, P(i,j) = Q(i,j) h(j) / (0.7 h(i)), and find its stationary distribution. Compare with nu.",
      expectedOutcome:
        "h = (1, 2): in the long run a trajectory now at B is twice as likely to survive as one at A (after 3 steps the survival probabilities are already 0.544 and 0.276). The conditioned chain has rows (5/7, 2/7) and (3/7, 4/7), a genuine stochastic matrix, with stationary distribution (3/5, 2/5), proportional to nu_i h_i. Two different measures appear: (0.75, 0.25) says where survivors are at the moment of observation, while (0.6, 0.4) says how trajectories that never fall in spend their time.",
      hint: "Row A of Q h = 0.7 h reads 0.5 h_A + 0.1 h_B = 0.7 h_A, so h_B = 2 h_A.",
      conceptsExplored: ["math-yaglom-limits-open-dynamical-systems","math-thermodynamic-formalism-birkhoff-spectrum"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2611.23662). For a deterministic map the role of Q is played by the open transfer operator, which pushes a density forward and discards what lands in the hole. Say which hypothesis of the paper your eigenvalue computation stands in for, and list the results the abstract reports, starting with those it states under that hypothesis.",
      expectedOutcome:
        "The separation between 0.7 and 0.2 stands in for the paper's spectral gap assumption for the associated open transfer operator. Under it the paper first establishes conditioning and Yaglom limits and identifies the corresponding conditionally invariant and conditionally ergodic measures; steps 3 and 4 are the two-state picture of a Yaglom limit and a conditionally invariant measure. It then establishes conditional exponential decay of correlations and the Strong Law of Large Numbers for both deterministic and quenched random systems, a conditional Central Limit Theorem, Large Deviation Principle and Berry-Esseen theorem (with additional assumptions in the quenched random case), and standard (non-conditional) limit theorems on the surviving set of points that never enter the hole, of which the Cantor set of step 1 is an example.",
      hint: "A trajectory that remains outside the hole is the paper's conditioning event; the surviving set is the set of points that never enter it.",
      conceptsExplored: ["math-yaglom-limits-open-dynamical-systems","math-perron-frobenius-flow-semigroup"],
    },
  ],
};
