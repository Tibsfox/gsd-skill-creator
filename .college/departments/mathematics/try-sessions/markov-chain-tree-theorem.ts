/**
 * Markov Chain Tree Theorem try-session (October-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/markov-chain-tree-theorem
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const markovChainTreeTheoremSession: TrySessionDefinition = {
  id: "math-markov-chain-tree-theorem-first-steps",
  title: "Markov Chain Tree Theorem: Stationary Laws from Spanning Trees",
  description:
    "Compute a stationary distribution by listing spanning trees, check it against the matrix-tree theorem, then use two-tree forests for hitting times and Kemeny's constant before trying a semi-Markov example.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a two-state Markov network with rate a = 2 from state 1 to state 2 and rate b = 3 from state 2 to state 1. Find the stationary distribution by balancing probability flow, pi_1 * a = pi_2 * b. Then list the spanning trees of the graph directed toward each state and compare.",
      expectedOutcome:
        "pi = (3/5, 2/5). The only spanning tree pointing into state 1 is the edge 2 -> 1 with weight 3, and the only one pointing into state 2 is the edge 1 -> 2 with weight 2; dividing by the total 5 gives the same answer. A state's weight is built from the rates that lead into it.",
      hint: "pi_1 * 2 = pi_2 * 3 and pi_1 + pi_2 = 1.",
      conceptsExplored: ["math-markov-chain-tree-theorem"],
    },
    {
      instruction:
        "Now take a triangle with rates k12 = 2, k21 = 1, k23 = 1, k32 = 2, k13 = 1, k31 = 1. The undirected triangle has three spanning trees (drop one side). For each root, orient each tree so every edge points toward the root, multiply the rates along it, and add the three products. Normalise the three totals.",
      expectedOutcome:
        "Root 1: k21*k31 + k32*k21 + k23*k31 = 1 + 2 + 1 = 4. Root 2: k12*k32 + k31*k12 + k13*k32 = 4 + 2 + 2 = 8. Root 3: k13*k23 + k12*k23 + k21*k13 = 1 + 2 + 1 = 4. The total is 16, so pi = (1/4, 1/2, 1/4). Flow check at state 2: out (1/2)(1 + 1) = 1, in (1/4)(2) + (1/4)(2) = 1.",
      hint: "With root 1 the three trees are: 2 -> 1 and 3 -> 1; 3 -> 2 -> 1; 2 -> 3 -> 1. Pointing the edges away from the root gives (6, 3, 6), which fails the flow check.",
      conceptsExplored: ["math-markov-chain-tree-theorem","math-perron-frobenius-centrality"],
    },
    {
      instruction:
        "Form the Laplacian L = D - K, where K holds the rates and D is diagonal with the total rate out of each state. For the triangle L has rows (3, -2, -1), (-1, 2, -1), (-1, -2, 3). Delete row i and column i and take the determinant, for i = 1, 2, 3, by hand or with numpy.linalg.det.",
      expectedOutcome:
        "The three minors are 2*3 - (-1)(-2) = 4, 3*3 - (-1)(-1) = 8 and 3*2 - (-2)(-1) = 4, exactly the tree weights from the previous step. This is the matrix-tree theorem: a determinant does the tree enumeration, so the method scales to graphs with too many trees to list.",
      hint: "Deleting row 1 and column 1 leaves the rows (2, -1) and (-2, 3).",
      conceptsExplored: ["math-markov-chain-tree-theorem","math-effective-resistance-laplacian","math-chip-firing-graph-riemann-roch"],
    },
    {
      instruction:
        "Mean hitting times use forests with two trees. On three states such a forest is one directed edge plus an isolated state, with two roots: the head of the edge and the isolated state. For the mean time to reach state 3 from state 1, add the weights of the forests in which 3 is a root and state 1 lies in the other tree, then divide by the tree weight of root 3. Repeat for reaching state 2 from state 1.",
      expectedOutcome:
        "To reach 3 from 1 the qualifying forests are the edges 1 -> 2 (weight 2), 2 -> 1 (weight 1) and 2 -> 3 (weight 1), total 4, so the mean hitting time is 4/4 = 1. To reach 2 from 1 they are 1 -> 3 (weight 1), 3 -> 1 (weight 1) and 3 -> 2 (weight 2), total 4, giving 4/8 = 1/2. First-step equations agree for the target 3: t1 = 1/3 + (2/3) t2 and t2 = 1/2 + (1/2) t1 give t1 = 1.",
      hint: "For the target 3, the edge 1 -> 3 is excluded because it puts state 1 in the tree rooted at 3, and edges leaving state 3 are excluded because then 3 is not a root.",
      conceptsExplored: ["math-markov-chain-tree-theorem","math-kemeny-constant"],
    },
    {
      instruction:
        "Kemeny's constant is K = sum over j of pi_j times the mean hitting time from i to j, where the term j = i is 0. This example is unchanged by swapping states 1 and 3, so the mean hitting time into state 1 or into state 3 is 1 from either other state, and into state 2 it is 1/2. Compute K starting from state 1 and again from state 2.",
      expectedOutcome:
        "From state 1: (1/2)(1/2) + (1/4)(1) = 1/2. From state 2: (1/4)(1) + (1/4)(1) = 1/2. The start state does not matter. In forest terms the tree weights cancel and every two-tree forest is counted exactly once, so K = (total two-tree forest weight) / (total tree weight) = 8/16, where 8 is the sum of all six rates.",
      hint: "pi_j = w_j / 16 and the hitting time into j is (forest sum) / w_j, so w_j cancels in each term.",
      conceptsExplored: ["math-markov-chain-tree-theorem","math-kemeny-constant"],
    },
    {
      instruction:
        "Move to the Laplace domain. For a Markov network with generator Q = -L, the Laplace transform of the matrix of transition probabilities is the inverse of (sI + L). Expand det(sI + L) for the triangle as a polynomial in s and compare its coefficients with the forest weights you already have.",
      expectedOutcome:
        "det(sI + L) = s^3 + 8 s^2 + 16 s = s (s + 4)^2. The coefficient of s is 16, the total weight of spanning trees over all roots; the coefficient of s^2 is 8, the total weight of two-tree forests; the leading 1 is the forest with no edges. Kemeny's constant 8/16 = 1/2 also equals 1/4 + 1/4, the sum of reciprocals of the two nonzero decay rates.",
      hint: "The trace of L is 8, the three diagonal minors sum to 16, and det L = 0 because every row of L sums to zero.",
      conceptsExplored: ["math-markov-chain-tree-theorem","math-kemeny-constant","math-effective-resistance-laplacian"],
    },
    {
      instruction:
        "Semi-Markov case. A system alternates between two states, staying in state 1 for a random time with mean 2 and in state 2 for a random time with mean 3, whatever the shapes of the two distributions. Find the long-run fraction of time in each state. Then treat r12 = 1/2 and r21 = 1/3 (one over each mean sojourn time) as if they were rates and apply the tree formula of the first step. Finally compare the mean and the second moment of the time to reach state 2 from state 1 when the sojourn in state 1 is exponential and when it is exactly 2.",
      expectedOutcome:
        "The time fractions are 2/5 and 3/5, and the tree formula with r12 and r21 gives the same: weights 1/3 and 1/2 over the total 5/6. The mean hitting time is 2 = 1/r12 for both shapes, but the second moment is 8 for the exponential sojourn and 4 for the fixed one. The abstract of arXiv 2610.13505 does not define pseudo-rates; in this toy case the reciprocal mean sojourn times play that role. What the abstract states in general: for finite-mean sojourn times the stationary distribution comes from a generalization of the Markov Chain Tree Theorem with transition rates replaced by pseudo-rates, the mean hitting-time formula coincides with that of a Markov network with the corresponding pseudo-rates, and non-Markovian corrections appear in higher moments.",
      hint: "Each cycle lasts 2 + 3 = 5 on average. An exponential time with mean m has second moment 2 m^2.",
      conceptsExplored: ["math-markov-chain-tree-theorem"],
    },
  ],
};
