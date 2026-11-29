/**
 * Generalized Spectrum Graph Determination try-session (October-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/generalized-spectrum-graph-determination
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const generalizedSpectrumGraphDeterminationSession: TrySessionDefinition = {
  id: "math-generalized-spectrum-graph-determination-first-steps",
  title: "Generalized Spectrum: When Two Spectra Pin Down a Graph",
  description:
    "Compute spectra of small graphs and their complements by hand, find a cospectral pair that the complement separates and a pair it cannot, then read what the cited paper proves about almost all graphs.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the path on three vertices a-b-c. Write its adjacency matrix and find its eigenvalues. Then draw its complement (the edge a-c plus the isolated vertex b) and find that spectrum too. The pair of spectra is the generalized spectrum. Check each list: the eigenvalues sum to 0 and their squares sum to twice the number of edges.",
      expectedOutcome:
        "Path: eigenvalues sqrt(2), 0, -sqrt(2), whose squares sum to 4, twice the 2 edges. Complement: 1, 0, -1, whose squares sum to 2, twice the 1 edge. The generalized spectrum is the pair ({sqrt(2), 0, -sqrt(2)}, {1, 0, -1}).",
      hint: "The trace of A is 0 and the trace of A^2 counts every edge twice.",
      conceptsExplored: ["math-generalized-spectrum-graph-determination"],
    },
    {
      instruction:
        "Compare the star with one centre and four leaves against the 4-cycle plus one isolated vertex. Both have 5 vertices and 4 edges. Find both spectra. Are the graphs isomorphic?",
      expectedOutcome:
        "Both spectra are {2, 0, 0, 0, -2}: the star has eigenvalues 2 and -2 with three zeros, and the 4-cycle has 2, 0, 0, -2 with one more 0 from the isolated vertex. The graphs are not isomorphic, since the star is connected and the other graph is not. They are cospectral, so the spectrum alone determines neither.",
      hint: "A star with n leaves has eigenvalues sqrt(n), -sqrt(n) and 0 repeated n - 1 times; a cycle on n vertices has eigenvalues 2 cos(2 pi j / n).",
      conceptsExplored: ["math-generalized-spectrum-graph-determination"],
    },
    {
      instruction:
        "Draw the two complements and count the edges and triangles in each. The trace of A^3 equals 6 times the number of triangles and also the sum of the cubes of the eigenvalues, so use the triangle counts to decide whether the complements are cospectral. Then find both complement spectra.",
      expectedOutcome:
        "The star's complement is the complete graph on the four leaves plus an isolated vertex: 6 edges, 4 triangles, spectrum {3, 0, -1, -1, -1}, cube sum 24. The other complement is two triangles sharing a vertex: 6 edges, 2 triangles, cube sum 12, spectrum {(1 + sqrt(17))/2, 1, -1, -1, (1 - sqrt(17))/2}. The complement spectra differ, so the two graphs have different generalized spectra although their spectra agree.",
      hint: "In the second complement the partition into the shared vertex and the other four is equitable, with quotient matrix [[0, 4], [1, 1]]; its eigenvalues solve x^2 - x - 4 = 0.",
      conceptsExplored: ["math-generalized-spectrum-graph-determination","math-perfect-colorings-equitable-partitions"],
    },
    {
      instruction:
        "Find a faster separator. Let e be the all-ones vector. The number e^T A^2 e counts walks of length 2 and equals the sum of the squared degrees. Compute it for the star and for the 4-cycle plus isolated vertex. Then explain why no orthogonal matrix Q with Q e = e can satisfy Q^T A Q = B for their adjacency matrices A and B.",
      expectedOutcome:
        "Star: degrees 4, 1, 1, 1, 1 give 16 + 4 = 20. Cycle plus vertex: degrees 2, 2, 2, 2, 0 give 16. If Q^T A Q = B with Q e = e, then e^T B^2 e = e^T Q^T A^2 Q e = e^T A^2 e, forcing 16 = 20, a contradiction. Graphs with one generalized spectrum are exactly those related by such a Q, so all their walk counts e^T A^k e agree.",
      hint: "A e lists the degrees, so e^T A^2 e is the squared length of the degree vector.",
      conceptsExplored: ["math-generalized-spectrum-graph-determination"],
    },
    {
      instruction:
        "See why the complement does not always help. For a k-regular graph on n vertices the complement has adjacency matrix J - I - A, where J is the all-ones matrix. Show that its eigenvalues are n - 1 - k together with -1 - lambda for each other eigenvalue lambda of A. Apply this to the 4-by-4 rook's graph and the Shrikhande graph, two non-isomorphic 6-regular graphs on 16 vertices that both have spectrum 6, 2 (six times), -2 (nine times).",
      expectedOutcome:
        "e is an eigenvector of A with eigenvalue k, so (J - I - A) e = (n - 1 - k) e; every other eigenvector can be taken orthogonal to e, is sent to zero by J, and gets eigenvalue -1 - lambda. Both complements therefore have spectrum 9, -3 (six times), 1 (nine times); check 9 - 18 + 9 = 0. The two graphs share a generalized spectrum without being isomorphic, so neither is determined by it, and 'almost all graphs' is the most one can ask.",
      hint: "J v = 0 whenever the entries of v sum to zero.",
      conceptsExplored: ["math-generalized-spectrum-graph-determination"],
    },
    {
      instruction:
        "Meet the kind of matrix that relates such pairs. Let Q be the 4-by-4 matrix with -1/2 on the diagonal and 1/2 everywhere else, that is Q = J/2 - I. Verify that Q is orthogonal and that Q e = e, and note that its entries are rational with denominator 2.",
      expectedOutcome:
        "Each row has squared length 4 * 1/4 = 1; two different rows have dot product -1/4 - 1/4 + 1/4 + 1/4 = 0; each row sums to -1/2 + 3/2 = 1, so Q e = e. Q is a rational orthogonal matrix that is not a permutation matrix. Whenever conjugating an adjacency matrix by such a Q gives another 0-1 matrix with zero diagonal, the two graphs share a generalized spectrum; a graph can fail to be determined only if some orthogonal Q with Q e = e that is not a permutation matrix does this.",
      hint: "Q is symmetric, so orthogonality is Q^2 = I; use J^2 = 4 J for the 4-by-4 all-ones matrix.",
      conceptsExplored: ["math-generalized-spectrum-graph-determination"],
    },
    {
      instruction:
        "Connect to the paper. The random graph G(n,1/2) includes each possible edge independently with probability 1/2. How many labelled graphs are there on 4 vertices, and what probability does G(4,1/2) give each one? Restate 'G(n,1/2) is determined by its generalized spectrum with probability tending to one' as a statement about counting graphs.",
      expectedOutcome:
        "There are 6 possible edges, so 2^6 = 64 labelled graphs, each with probability 1/64. G(n,1/2) is the uniform distribution on labelled graphs with n vertices, so the statement says the fraction of them determined by their generalized spectrum tends to 1 as n grows: almost all graphs. This is Haemers' conjecture for the generalized spectrum, which the paper proves (arXiv 2610.11047, 2026); its proof includes a local theory of the denominators of the rational orthogonal matrices that relate generalized cospectral graphs. The matrix of step 6 is one rational orthogonal matrix, with denominator 2.",
      hint: "Each of the 6 edges is present or absent, and every outcome has probability (1/2)^6.",
      conceptsExplored: ["math-generalized-spectrum-graph-determination"],
    },
  ],
};
