/**
 * Signed Graph Structural Balance try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/mathematics/try-sessions/signed-graph-structural-balance
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const signedGraphStructuralBalanceSession: TrySessionDefinition = {
  id: "math-signed-graph-structural-balance-first-steps",
  title: "Signed Graphs: From Triangles to Balance and Frustration",
  description:
    "Sign the edges of small graphs by hand, test balance cycle by cycle and camp by camp, count frustration, and check balance with the signed Laplacian before placing the idea in the review's map of signed network theory.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Draw a triangle and list all 8 ways of labelling its three edges + or -. For each, multiply the three signs. Call a triangle balanced when the product is +1.",
      expectedOutcome:
        "Exactly 4 of the 8 signings are balanced: the one with no negative edge and the three with two negative edges. The 4 with one or three negative edges are unbalanced.",
      hint: "The product is +1 exactly when the number of negative edges is even.",
      conceptsExplored: ["math-signed-graph-structural-balance"],
    },
    {
      instruction:
        "Take four people A, B, C, D, all pairs connected, with AB and CD positive and AC, AD, BC, BD negative. Compute the sign of each of the four triangles, then look for a split of the people into two camps with positive edges inside camps and negative edges between them.",
      expectedOutcome:
        "All four triangles (ABC, ABD, ACD, BCD) have sign +1, and the camps {A, B} and {C, D} satisfy every edge. The cycle test and the two-camp test agree, as Harary's theorem says they must.",
      hint: "Each triangle here has exactly two negative edges.",
      conceptsExplored: ["math-signed-graph-structural-balance","math-perfect-colorings-equitable-partitions"],
    },
    {
      instruction:
        "Change the sign of BD to positive and repeat: recompute the four triangle signs and try again to find two camps. Then find the smallest number of sign changes that restores balance.",
      expectedOutcome:
        "Triangles ABD and BCD now have sign -1 while ABC and ACD stay +1, so 2 of the 4 triangles are unbalanced and no two-camp split exists. Changing one edge (BD back to negative) restores balance, so the frustration index is 1.",
      hint: "An unbalanced graph needs at least one change, and you already know one change that works.",
      conceptsExplored: ["math-signed-graph-structural-balance"],
    },
    {
      instruction:
        "Now make every edge negative in the complete graphs on 3, 4 and 5 vertices. For a split into camps of sizes a and n - a, the frustrated edges are the negative edges inside camps. Minimise their number over a to get the frustration index of each graph.",
      expectedOutcome:
        "The frustration indices are 1 for the triangle (camps of sizes 1 and 2), 2 for four vertices (camps 2 and 2) and 4 for five vertices (camps 2 and 3, with 1 + 3 edges inside).",
      hint: "A camp of size a contains a(a - 1)/2 edges; add the counts for the two camps.",
      conceptsExplored: ["math-signed-graph-structural-balance","math-combinatorial-discrepancy"],
    },
    {
      instruction:
        "Form the signed Laplacian: put each vertex's number of edges on the diagonal and minus the edge sign off the diagonal. Do it for the triangle on vertices 1, 2, 3 with edge 12 positive and edges 13 and 23 negative, and for the all-negative triangle. Find the eigenvalues of both.",
      expectedOutcome:
        "The balanced triangle has eigenvalues 0, 3, 3, and the eigenvector for 0 is (1, 1, -1), whose signs name the camps {1, 2} and {3}. The all-negative triangle gives the matrix I + J with eigenvalues 1, 1, 4, so its smallest eigenvalue is positive.",
      hint: "The quadratic form is the sum over edges of (x_i - sign * x_j)^2, which can vanish only if every edge is satisfied.",
      conceptsExplored: ["math-signed-graph-structural-balance","math-effective-resistance-laplacian","math-discrete-nodal-domains"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2511.17247 and mark which of its listed topics you have just touched by hand, and which measures it surveys that you have not. Then restate in your own words its remark about what a negative tie is.",
      expectedOutcome:
        "You place balance theory, frustration and Laplacians among the topics you worked, note that the review also surveys signed degree distributions, clustering, centralities and motifs, and state that a negative tie is not simply a missing positive one but a constraint that generates tension.",
      hint: "Step 3 showed the constraint at work: one changed sign made two triangles unsatisfiable at once.",
      conceptsExplored: ["math-signed-graph-structural-balance"],
    },
  ],
};
