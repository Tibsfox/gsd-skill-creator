/**
 * Kemeny Constant try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/kemeny-constant
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const kemenyConstantSession: TrySessionDefinition = {
  id: "math-kemeny-constant-first-steps",
  title: "Kemeny's Constant: One Hitting Time for the Whole Graph",
  description:
    "Compute hitting times on a triangle and a three-vertex path by hand, discover that their stationary-weighted average does not depend on where the walk starts, then read the same number off eigenvalues and test the chromatic-number bound of the cited paper.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "On the triangle a random walk moves to each of the other two vertices with probability 1/2. Let h be the expected number of steps to first reach vertex 2 from vertex 1. Write a one-line equation for h using symmetry and solve it. Then, with stationary distribution (1/3, 1/3, 1/3) and the convention that a vertex reaches itself in 0 steps, compute K, the stationary-weighted average of the hitting times from vertex 1.",
      expectedOutcome:
        "h = 1 + (1/2)h, so h = 2: the first step hits vertex 2 with probability 1/2, and otherwise the walk sits at vertex 3 and by symmetry still needs h steps. K = (1/3)(0) + (1/3)(2) + (1/3)(2) = 4/3.",
      hint: "Condition on the first step. Hitting a fixed vertex from either of the other two is the same problem.",
      conceptsExplored: ["math-kemeny-constant"],
    },
    {
      instruction:
        "Now take the path 1-2-3. A walk at an end must step to the middle; from the middle it goes to either end with probability 1/2. The stationary distribution is proportional to degree. Compute the hitting times m(1,2), m(2,3), m(1,3) and, by symmetry, m(2,1). Then compute K twice: once starting at vertex 1 and once starting at vertex 2.",
      expectedOutcome:
        "The stationary distribution is (1/4, 1/2, 1/4). m(1,2) = 1; the equations m(2,3) = 1 + (1/2)m(1,3) and m(1,3) = 1 + m(2,3) give m(2,3) = 3 and m(1,3) = 4; by symmetry m(2,1) = 3. From vertex 1, K = (1/2)(1) + (1/4)(4) = 3/2. From vertex 2, K = (1/4)(3) + (1/4)(3) = 3/2. An end and the middle are not symmetric, yet the weighted average agrees: that start-independence is why K is called a constant.",
      hint: "Degrees are 1, 2, 1 and sum to 4. For m(2,3): one step, then with probability 1/2 the walk is at 3 and done, otherwise it is at 1 with m(1,3) still to go.",
      conceptsExplored: ["math-kemeny-constant","math-perron-frobenius-centrality"],
    },
    {
      instruction:
        "The spectral formula says K is the sum of 1/(1 - lambda) over all eigenvalues lambda of the transition matrix except the eigenvalue 1. The triangle's transition matrix has eigenvalues 1, -1/2, -1/2 and the path's has 1, 0, -1. Evaluate the formula for both and compare with steps 1 and 2.",
      expectedOutcome:
        "Triangle: 1/(3/2) + 1/(3/2) = 4/3. Path: 1/(1 - 0) + 1/(1 + 1) = 1 + 1/2 = 3/2. Both agree with the hitting-time computations, so K can be read off the spectrum without solving any hitting-time equations.",
      hint: "To check the path's eigenvalues: the transition matrix has trace 0, its rows 1 and 3 are equal so 0 is an eigenvalue, and 1 always is, which leaves -1.",
      conceptsExplored: ["math-kemeny-constant"],
    },
    {
      instruction:
        "Derive a first lower bound from the trace alone. A graph without loops has a transition matrix with zero diagonal, so its eigenvalues sum to 0 and the n - 1 eigenvalues other than 1 sum to -1. The numbers 1 - lambda are then n - 1 positive numbers with total n. A sum of reciprocals of positive numbers with a fixed total is smallest when they are all equal; use this to bound K from below, and test the bound on the triangle and the path.",
      expectedOutcome:
        "K is at least (n - 1)^2 / n = n - 2 + 1/n. For n = 3 this is 4/3: the triangle meets it exactly, because its non-unit eigenvalues are both -1/2, and the path's 3/2 lies above it.",
      hint: "Arithmetic-harmonic mean inequality: for k positive numbers with total S, the sum of their reciprocals is at least k^2 / S. Here k = n - 1 and S = n.",
      conceptsExplored: ["math-kemeny-constant"],
    },
    {
      instruction:
        "Sharpen the bound for bipartite graphs. The walk on a connected bipartite graph has the eigenvalue -1 as well as 1. Set those two aside: the remaining n - 2 eigenvalues sum to 0. Repeat the argument of step 4 on them, add the contribution of the eigenvalue -1, and test the result on the path 1-2-3 and on the path with four vertices, whose transition eigenvalues are 1, 1/2, -1/2, -1.",
      expectedOutcome:
        "The eigenvalue -1 contributes 1/(1 + 1) = 1/2 and the other n - 2 terms contribute at least (n - 2)^2 / (n - 2) = n - 2, so K is at least n - 2 + 1/2 for a connected bipartite graph. The three-vertex path gives 3/2 = 3 - 2 + 1/2, meeting the bound; the four-vertex path gives K = 2 + 2/3 + 1/2 = 19/6, about 3.17, above its bound of 5/2.",
      hint: "With eigenvalues 1/2, -1/2 and -1 the terms 1/(1 - lambda) are 2, 2/3 and 1/2.",
      conceptsExplored: ["math-kemeny-constant"],
    },
    {
      instruction:
        "The cited paper (arXiv 2609.17481) reports the bound K(G) ≥ n − 2 + 1/χ(G), where χ(G) is the chromatic number, the fewest colours in a proper colouring. Evaluate it for the triangle, the three-vertex path and the 5-cycle, whose transition matrix has eigenvalues 1, cos(72 degrees) twice and cos(144 degrees) twice. Compare it with the trace bound of step 4.",
      expectedOutcome:
        "Triangle: χ = 3, bound 3 - 2 + 1/3 = 4/3, equal to K. Path: χ = 2, bound 3/2, equal to K. 5-cycle: χ = 3, bound 5 - 2 + 1/3 = 10/3, about 3.33, while K = 2/(1 - 0.309) + 2/(1 + 0.809) = 2.894 + 1.106 = 4, so the bound holds with room to spare. Because χ is at most n, the chromatic bound is never weaker than n - 2 + 1/n, which is 3.2 for the 5-cycle, and for χ = 2 it is the bipartite bound of step 5. The two equalities are your own computations meeting the bound.",
      hint: "cos(72 degrees) is about 0.309 and cos(144 degrees) is about -0.809. An odd cycle needs three colours.",
      conceptsExplored: ["math-kemeny-constant"],
    },
    {
      instruction:
        "Connect to the paper's method. For the path 1-2-3 take the proper colouring with classes {1,3} and {2}, and build the 2x2 matrix whose (a,b) entry is the probability that a step from class a lands in class b. Find its eigenvalues and locate them among the eigenvalues 1, 0, -1 of the full walk. Then state, from the abstract, what the paper does with such compressed matrices.",
      expectedOutcome:
        "From {1,3} every step lands in {2}, and from {2} every step lands in {1,3}, so the compressed matrix has rows (0, 1) and (1, 0) and eigenvalues 1 and -1. They sit among the full eigenvalues 1, 0, -1 as interlacing requires, and the colouring alone has exposed the eigenvalue -1 that produced the 1/2 in step 5. The abstract says the paper uses degree-weighted compressions of the normalized adjacency matrix, pinching inequalities, and eigenvalue interlacing; that its main partition theorem gives lower bounds in terms of the compressed spectrum, with complete equality characterizations; and that for proper color partitions this yields the chromatic-number bound, extending a bipartite bound of Ciardo, Dahl, and Kirkland (2022) to arbitrary chromatic number.",
      hint: "This partition is equitable, which is why the compressed eigenvalues are exact eigenvalues of the full matrix; for a general partition they only interlace.",
      conceptsExplored: ["math-kemeny-constant","math-perfect-colorings-equitable-partitions"],
    },
  ],
};
