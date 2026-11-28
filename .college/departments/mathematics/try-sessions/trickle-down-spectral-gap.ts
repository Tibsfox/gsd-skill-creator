/**
 * Trickle-Down Spectral Gap try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/trickle-down-spectral-gap
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const trickleDownSpectralGapSession: TrySessionDefinition = {
  id: "math-trickle-down-spectral-gap-first-steps",
  title: "Trickle-Down: From Link Expansion to a Global Walk Gap",
  description:
    "Compute the down-up walk on two tiny complexes by hand, check the one-level trickle-down bound on the octahedron, and see why expansion of the smallest links controls the walk on the facets.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the triangle graph on vertices 1, 2, 3 as a pure complex whose facets are its three edges 12, 13, 23. Run the down-up walk from the edge 12: delete one of its two vertices with probability 1/2 each, then pick uniformly one of the two edges containing the vertex that is left. Write the 3x3 transition matrix and find its eigenvalues.",
      expectedOutcome:
        "Each edge is kept with probability 1/2 and each of the other two edges is reached with probability 1/4. The matrix has eigenvalues 1, 1/4, 1/4, so the spectral gap (1 minus the second-largest eigenvalue) is 3/4.",
      hint: "The matrix is (1/4) I + (1/4) J with J the all-ones matrix, and J has eigenvalues 3, 0, 0.",
      conceptsExplored: ["math-trickle-down-spectral-gap"],
    },
    {
      instruction:
        "Now the octahedron: six vertices in three antipodal pairs x+, x-, y+, y-, z+, z-, and eight triangular facets, each taking one vertex from every pair. Facets have size 3, so a codimension-2 face is a single vertex. List the link of x+ (the edges that form a facet together with x+) and find the eigenvalues of the simple random walk on that graph.",
      expectedOutcome:
        "The link of x+ is the 4-cycle y+, z+, y-, z-. Its random-walk matrix has eigenvalues 1, 0, 0, -1, so the second-largest eigenvalue is 0. By symmetry every vertex link is the same 4-cycle.",
      hint: "The walk on a cycle of length 4 has eigenvalues cos(2 pi k / 4) for k = 0, 1, 2, 3.",
      conceptsExplored: ["math-trickle-down-spectral-gap"],
    },
    {
      instruction:
        "Apply the one-level trickle-down bound: if the graph of a complex is connected and every vertex link has second-largest eigenvalue at most lambda, then the graph of the complex has second-largest eigenvalue at most lambda / (1 - lambda). With lambda = 0 this predicts 0. Check it on the octahedron graph, which joins each vertex to the four vertices outside its own antipodal pair. Every edge lies in exactly two facets, so the weighted walk the theorem uses is the simple random walk; find its eigenvalues.",
      expectedOutcome:
        "The walk on the octahedron graph has eigenvalues 1, 0, 0, 0, -1/2, -1/2. The second-largest is 0, exactly the predicted bound 0 / (1 - 0) = 0, so trickle-down is tight here.",
      hint: "Try the vector that is +1 on x+, -1 on x- and 0 elsewhere (eigenvalue 0), and the vector that is +1 on the x pair, -1 on the y pair and 0 on the z pair (eigenvalue -1/2).",
      conceptsExplored: ["math-trickle-down-spectral-gap"],
    },
    {
      instruction:
        "Iterate the map lambda -> lambda / (1 - lambda), which is what happens when the bound is passed down one level at a time. Start from lambda = 1/5 and apply it four times; then find a closed form after j applications.",
      expectedOutcome:
        "The values are 1/5, 1/4, 1/3, 1/2, 1: after four levels the bound has decayed to the trivial value 1. In general j applications give lambda / (1 - j lambda), which stays below 1 only if lambda is below 1/(j + 1). This is why the codimension-2 links must expand sufficiently strongly.",
      hint: "Write lambda = 1/n; one application gives 1/(n - 1).",
      conceptsExplored: ["math-trickle-down-spectral-gap"],
    },
    {
      instruction:
        "Return to the octahedron and run the global down-up walk on its eight facets. Label a facet by three signs, one per antipodal pair. A step deletes one of the three vertices with probability 1/3 and re-adds either vertex of that pair with probability 1/2. Find the transition probabilities and the eigenvalues.",
      expectedOutcome:
        "The walk stays put with probability 1/2 and moves to each of the three facets differing in one sign with probability 1/6: it is the lazy walk on the 3-cube. Its eigenvalues are 1, 2/3 (three times), 1/3 (three times) and 0, so the spectral gap is 1/3.",
      hint: "The product of the signs over a subset S of the three pairs is an eigenvector with eigenvalue 1 - |S|/3.",
      conceptsExplored: ["math-trickle-down-spectral-gap"],
    },
    {
      instruction:
        "Compare that gap with what the links predict. A standard local-to-global bound says: if facets have size k and the links of faces of size 0, 1, ..., k - 2, each link edge weighted by the number of facets through it, have second-largest eigenvalues at most g_0, ..., g_(k-2), then the down-up walk has spectral gap at least (1/k)(1 - g_0)...(1 - g_(k-2)). Evaluate it for the octahedron and for the triangle of step 1.",
      expectedOutcome:
        "Octahedron: k = 3 with g_0 = 0 (step 3) and g_1 = 0 (step 2), giving (1/3)(1)(1) = 1/3, the exact gap of step 5. Triangle: k = 2 and g_0 = -1/2, the second eigenvalue of the walk on the triangle graph, giving (1/2)(3/2) = 3/4, the exact gap of step 1.",
      hint: "The link of the empty face is the graph of the complex itself. In both examples every link edge lies in the same number of facets, so the weighted walks are simple random walks; the walk on the triangle graph has eigenvalues 1, -1/2, -1/2.",
      conceptsExplored: ["math-trickle-down-spectral-gap"],
    },
    {
      instruction:
        "Read the octahedron as a matroid: its eight facets are the bases of the matroid that picks one element from each of three pairs, and the walk of step 5 is its basis-exchange walk. Then read the abstract of arXiv 2609.19514 and state which part of this session it proves and what it sharpens.",
      expectedOutcome:
        "You recognise the pipeline of this session (expansion of the smallest links, trickle-down to the larger links, then a gap for the walk on facets) as the kind of local-to-global argument whose applications, the abstract notes, include rapid mixing of the exchange walk on the bases of any matroid. The paper gives streamlined proofs of two trickle-down theorems, one by Oppenheim (2018) and one by Leake and Oveis Gharan (2025), via an integrated Bochner method, and in the latter setting strengthens the dependence of the global spectral gap on the dimension of the complex and the spectral influence.",
      hint: "The abstract calls the article primarily expository; its new result is the quantitative strengthening, which resolves an open question of Leake and Oveis Gharan.",
      conceptsExplored: ["math-trickle-down-spectral-gap","math-bakry-emery-curvature-dimension","math-discrete-convex-analysis"],
    },
  ],
};
