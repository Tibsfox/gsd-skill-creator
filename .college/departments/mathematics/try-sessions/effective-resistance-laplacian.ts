/**
 * Effective Resistance Laplacian try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/effective-resistance-laplacian
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const effectiveResistanceLaplacianSession: TrySessionDefinition = {
  id: "math-effective-resistance-laplacian-first-steps",
  title: "Effective Resistance: A Metric That Sees Every Path",
  description:
    "Compute effective resistances on small graphs by series and parallel rules and by the Laplacian pseudoinverse, watch one new edge change every resistance, and connect the metric to Fiedler-style partitioning.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Treat each edge as a 1-ohm resistor. For the path 1-2-3, find the effective resistance between vertices 1 and 3. For the triangle on vertices 1, 2, 3, find it between 1 and 2: the direct edge in parallel with the two-edge detour.",
      expectedOutcome:
        "Path: resistors in series add, so R(1,3) = 2. Triangle: 1 ohm in parallel with 2 ohms gives 1/(1/1 + 1/2) = 2/3. The detour pulls the resistance below the shortest-path distance 1.",
      hint: "Series: add resistances. Parallel: add the reciprocals, then take the reciprocal.",
      conceptsExplored: ["math-effective-resistance-laplacian"],
    },
    {
      instruction:
        "For the 4-cycle 1-2-3-4-1, compute the resistance between adjacent vertices and between opposite vertices. Then add up the resistances across the four edges, and do the same for the path and the triangle of step 1.",
      expectedOutcome:
        "Adjacent: 1 ohm in parallel with 3 ohms gives 3/4. Opposite: two 2-ohm branches in parallel give 1. The edge sum is 4 x 3/4 = 3 for the 4-cycle, 1 + 1 = 2 for the path and 3 x 2/3 = 2 for the triangle: always n - 1, the number of vertices minus one. This is Foster's theorem.",
      hint: "Between adjacent vertices the two routes have 1 edge and 3 edges; between opposite vertices both routes have 2 edges.",
      conceptsExplored: ["math-effective-resistance-laplacian"],
    },
    {
      instruction:
        "Check the triangle value with linear algebra. Write the Laplacian L = D - A of the triangle, form its pseudoinverse L+ (numpy.linalg.pinv, or by hand from L = 3I - J with J the all-ones matrix), and evaluate R(1,2) = L+[1,1] + L+[2,2] - 2 L+[1,2].",
      expectedOutcome:
        "L has 2 on the diagonal and -1 elsewhere, with eigenvalues 0, 3, 3, so L+ = L/9: 2/9 on the diagonal and -1/9 elsewhere. Then R(1,2) = 2/9 + 2/9 + 2/9 = 6/9 = 2/3, matching step 1.",
      hint: "The pseudoinverse inverts the nonzero eigenvalues and keeps the zero one: on vectors summing to zero L acts as 3, so L+ acts as 1/3.",
      conceptsExplored: ["math-effective-resistance-laplacian","math-chip-firing-graph-riemann-roch"],
    },
    {
      instruction:
        "Local versus global. Start from the path 1-2-3-4 and list all six pairwise resistances. Add the single edge {1,4} to close the 4-cycle. Which entries of the Laplacian changed, and which resistances changed?",
      expectedOutcome:
        "On the path, resistance equals path distance: R(1,2) = R(2,3) = R(3,4) = 1, R(1,3) = R(2,4) = 2, R(1,4) = 3. Adding {1,4} changes only four Laplacian entries (the diagonal entries of vertices 1 and 4 and the two off-diagonal entries between them), yet all six resistances change: the four adjacent pairs, now including (1,4), become 3/4 and the two opposite pairs become 1. Even R(2,3), between vertices the new edge does not touch, falls from 1 to 3/4.",
      hint: "Reuse the 4-cycle values from step 2.",
      conceptsExplored: ["math-effective-resistance-laplacian"],
    },
    {
      instruction:
        "Check that resistance behaves as a metric on the 4-cycle by testing the triangle inequality on vertices 1, 2, 3, and compare each resistance with the shortest-path distance.",
      expectedOutcome:
        "R(1,3) = 1 <= R(1,2) + R(2,3) = 3/4 + 3/4 = 3/2. Resistance never exceeds shortest-path distance (3/4 < 1 and 1 < 2 here) and equals it only when a single route joins the two vertices, as on the path. Adding an edge never raises a resistance (Rayleigh monotonicity), so the metric records how many routes join two vertices, not just the shortest one.",
      hint: "Shortest-path distances on the 4-cycle are 1 for adjacent and 2 for opposite vertices.",
      conceptsExplored: ["math-effective-resistance-laplacian","math-metric-dimension-entropy-bound"],
    },
    {
      instruction:
        "Recall Fiedler's theorem for the ordinary Laplacian on the path 1-2-3-4. Its eigenvalues are 2 - 2cos(k*pi/4) for k = 0, 1, 2, 3, and the eigenvector for k = 1 has entries cos((j - 1/2)*pi/4) for j = 1..4. Compute them and split the vertices by sign.",
      expectedOutcome:
        "Eigenvalues 0, 0.586, 2, 3.414. The Fiedler vector is (0.924, 0.383, -0.383, -0.924), so the sign split is {1,2} | {3,4}. Both sides induce connected subgraphs, as Fiedler's theorem guarantees for the classes {y >= 0} and {y <= 0} of a connected graph; no entry is zero here, so those are the two sign classes.",
      hint: "The Fiedler vector is the eigenvector of the second-smallest Laplacian eigenvalue.",
      conceptsExplored: ["math-effective-resistance-laplacian","math-discrete-nodal-domains"],
    },
    {
      instruction:
        "Take a graph with a bottleneck: triangles {1,2,3} and {4,5,6} joined by the bridge edge {3,4}. Compute the resistance within a triangle, across the bridge, and between the far vertices 1 and 6, and check Foster's theorem. Which two-block split keeps low-resistance pairs together? Then read from the abstract what the paper does with this metric.",
      expectedOutcome:
        "Within a triangle R = 2/3; the bridge has R(3,4) = 1 because it carries all the current; resistances add through cut vertices, so R(1,4) = 2/3 + 1 = 5/3 and R(1,6) = 2/3 + 1 + 2/3 = 7/3. Foster: 6 x 2/3 + 1 = 5 = n - 1. Every cross pair (1, 5/3 or 7/3) is farther apart than every within-triangle pair (2/3), so resistance singles out {1,2,3} | {4,5,6}. The paper (arXiv 2609.04768, 2026) supplies theory for partitioning by resistance: it formulates resistance-based graph partitioning objectives whose spectral relaxations recover the dominant eigenvector of the resistance Laplacian, providing a variational interpretation of the connected partition theorem, and it derives a canonical decomposition that separates the intrinsic, average, and deviation components of that matrix.",
      hint: "No current enters the far triangle when both terminals lie in the near one, so within-triangle values are those of a lone triangle.",
      conceptsExplored: ["math-effective-resistance-laplacian","math-discrete-nodal-domains"],
    },
  ],
};
