/**
 * Perfect Colorings and Equitable Partitions try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/perfect-colorings-equitable-partitions
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const perfectColoringsEquitablePartitionsSession: TrySessionDefinition = {
  id: "math-perfect-colorings-equitable-partitions-first-steps",
  title: "Perfect Colorings: Counting Neighbours by Class",
  description:
    "Colour small graphs so that neighbour counts depend only on colour, collect the counts into a quotient matrix, and watch that small matrix hand you eigenvalues of the graph and a necessary condition for perfect codes.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the path 1-2-3. Colour vertices 1 and 3 red and vertex 2 blue. For each vertex count its red neighbours and its blue neighbours. Do the counts depend only on the vertex's own colour? Collect them in a 2x2 matrix B whose row is the vertex's colour and whose column is the neighbours' colour.",
      expectedOutcome:
        "Each red vertex has 0 red and 1 blue neighbour; the blue vertex has 2 red and 0 blue neighbours. The counts depend only on colour, so this is a perfect coloring, that is, an equitable partition, with quotient matrix B having rows (0, 1) and (2, 0).",
      hint: "B need not be symmetric: a red vertex sees 1 blue neighbour, but the blue vertex sees 2 red ones.",
      conceptsExplored: ["math-perfect-colorings-equitable-partitions"],
    },
    {
      instruction:
        "On the path 1-2-3-4 try the partition {1,2}, {3,4}. Is it equitable? If not, find a partition into two classes that is, and write its quotient matrix.",
      expectedOutcome:
        "It is not: vertex 1 has 0 neighbours in {3,4} while vertex 2, in the same class, has 1. The partition {1,4}, {2,3} is equitable: each end has 0 neighbours among the ends and 1 in the middle pair, and each middle vertex has 1 neighbour among the ends and 1 in the middle pair, so B has rows (0, 1) and (1, 1).",
      hint: "Vertices in one class must have the same degree, because the degree is a row sum of B. The degrees here are 1, 2, 2, 1.",
      conceptsExplored: ["math-perfect-colorings-equitable-partitions"],
    },
    {
      instruction:
        "Compare spectra. Find the eigenvalues of B from step 1 and from step 2 and compare them with the adjacency eigenvalues of the paths: 1.414, 0, -1.414 for 1-2-3 and 1.618, 0.618, -0.618, -1.618 for 1-2-3-4 (rounded). Then lift the eigenvector (1, 1.414) of the first B by giving each vertex the entry of its colour, and apply the adjacency matrix to the lifted vector.",
      expectedOutcome:
        "Step 1: B squared is 2 times the identity, so the eigenvalues are 1.414 and -1.414, both eigenvalues of the path. Step 2: the characteristic polynomial is t^2 - t - 1 with roots 1.618 and -0.618, again eigenvalues of the path. The lifted vector (1, 1.414, 1) is sent by the adjacency matrix to (1.414, 2, 1.414), which is 1.414 times itself. Every eigenvalue of a quotient matrix is an eigenvalue of the graph, with an eigenvector constant on classes; here the lifted positive vector is the path's Perron eigenvector, obtained from a 2x2 matrix.",
      hint: "With H the 0-1 vertex-by-class matrix, the definition of a perfect coloring is exactly AH = HB. Apply both sides to an eigenvector of B.",
      conceptsExplored: ["math-perfect-colorings-equitable-partitions","math-perron-frobenius-centrality"],
    },
    {
      instruction:
        "Take the cube graph: its vertices are the eight binary strings of length 3, adjacent when they differ in exactly one position. Colour 000 and 111 black and the other six white. Verify that this is a perfect coloring and write B. Then say what the black vertices are as a code.",
      expectedOutcome:
        "Each black vertex has 0 black and 3 white neighbours; each white vertex has exactly 1 black neighbour and 2 white ones (for instance 001 is adjacent to 000, 011 and 101). So B has rows (0, 3) and (1, 2). The black set is the repetition code of length 3: every string is within distance 1 of exactly one codeword, so the two radius-one balls of 4 strings each tile all 8 vertices. It is a perfect code.",
      hint: "A string with at most one 1 is within distance 1 of 000; a string with at least two 1s is within distance 1 of 111.",
      conceptsExplored: ["math-perfect-colorings-equitable-partitions"],
    },
    {
      instruction:
        "Generalise. In a k-regular graph, call a set of vertices a perfect code of radius one when the radius-one balls around its members partition the vertex set. Write the quotient matrix of the coloring into code and non-code vertices, find its eigenvalues, and deduce a necessary spectral condition. Apply it to the 4-cycle, whose adjacency eigenvalues are 2, 0, 0, -2.",
      expectedOutcome:
        "A codeword has 0 neighbours in the code and k outside; any other vertex has exactly 1 neighbour in the code and k - 1 outside. B has rows (0, k) and (1, k - 1), with characteristic polynomial t^2 - (k - 1)t - k = (t - k)(t + 1), so its eigenvalues are k and -1. By step 3, -1 must be an eigenvalue of the graph. The 4-cycle has k = 2 and no eigenvalue -1, so it has no such code, in agreement with counting: balls of size 3 cannot tile 4 vertices. The cube passes the test: its eigenvalues are 3, 1, -1, -3.",
      hint: "The trace of B is k - 1 and its determinant is -k.",
      conceptsExplored: ["math-perfect-colorings-equitable-partitions"],
    },
    {
      instruction:
        "Find the coarsest equitable partition of the path 1-2-3-4 mechanically. Start with all vertices in one class. Repeatedly split each class according to how many neighbours each vertex has in every current class, until nothing splits. What do you get for the path, and what do you get for the cube?",
      expectedOutcome:
        "Path: round one splits by degree into {1,4} and {2,3}; in round two every end sees counts (0, 1) and every middle vertex sees (1, 1), so nothing splits and the result is the partition of step 2. Cube: every vertex has 3 neighbours in the single class, so nothing ever splits; for a regular graph the one-class partition is already equitable, with B the 1x1 matrix (3). Finer equitable partitions, such as the code coloring of step 4, are not found by this procedure.",
      hint: "This procedure is called colour refinement. A single class is equitable exactly when the graph is regular.",
      conceptsExplored: ["math-perfect-colorings-equitable-partitions"],
    },
    {
      instruction:
        "Connect to the cited book (arXiv 2609.09225). Its abstract says that the main mathematical object studied is a perfect coloring of a graph, or, equivalently, an equitable partition, and that a central theme is the interaction between combinatorial, algebraic, spectral, and coding-theoretic representations of the same object. Describe the cube coloring of step 4 in each of those four ways.",
      expectedOutcome:
        "Combinatorial: neighbour counts by colour, rows (0, 3) and (1, 2). Algebraic: the matrix identity AH = HB. Spectral: the eigenvalues 3 and -1 of B occur among the cube's eigenvalues. Coding-theoretic: the black class is the repetition code {000, 111}, a perfect code. That is one object in four representations, the theme the abstract announces; the abstract also lists Boolean functions, Fourier analysis on finite groups, association schemes and Latin squares among the topics the book brings together.",
      hint: "The black-or-white indicator is also a Boolean function of three bits, and the cube is a Cayley graph of the group of bit strings under addition mod 2, which is where Fourier analysis on a finite group enters.",
      conceptsExplored: ["math-perfect-colorings-equitable-partitions","math-cayley-graph-fourier-embedding"],
    },
  ],
};
