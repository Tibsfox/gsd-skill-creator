/**
 * Laplacian Mode Node Localization try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/mathematics/try-sessions/laplacian-mode-node-localization
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const laplacianModeNodeLocalizationSession: TrySessionDefinition = {
  id: "math-laplacian-mode-node-localization-first-steps",
  title: "Laplacian Modes: Extended on a Cycle, Localized on a Hub",
  description:
    "Compare the top Laplacian mode of a cycle with that of a star, measure how concentrated each is, and see how a concentrated mode lets a stability threshold be read at one node, as the cited paper does for disordered networks.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write the Laplacian L = D - A of the 4-cycle (each node has degree 2). Check that (1, 1, 1, 1) and (1, -1, 1, -1) are eigenvectors and find their eigenvalues. Normalise the second to unit length and compute the sum of the fourth powers of its entries, the inverse participation ratio.",
      expectedOutcome:
        "The eigenvalues are 0 and 4 (the full spectrum is 0, 2, 2, 4). The unit top mode is (1/2, -1/2, 1/2, -1/2): every node carries squared weight 1/4, and the inverse participation ratio is 4 * (1/16) = 0.25 = 1/n, the value for a fully extended mode.",
      hint: "Row 1 of L is (2, -1, 0, -1); apply it to each vector.",
      conceptsExplored: ["math-laplacian-mode-node-localization","math-effective-resistance-laplacian"],
    },
    {
      instruction:
        "Now take the star with one hub joined to 4 leaves (5 nodes). Write L with the hub first and verify that v = (4, -1, -1, -1, -1) is an eigenvector. What is its eigenvalue, and what are the other eigenvalues?",
      expectedOutcome:
        "L v = 5 v: the hub row gives 4*4 + 4 = 20 and each leaf row gives -4 - 1 = -5. The spectrum is 0, 1, 1, 1, 5, so the top eigenvalue 5 is one more than the hub degree 4.",
      hint: "The hub row is (4, -1, -1, -1, -1); a leaf row has -1 in the hub column and 1 on the diagonal.",
      conceptsExplored: ["math-laplacian-mode-node-localization"],
    },
    {
      instruction:
        "Normalise v and compute the squared weight on each node and the inverse participation ratio. Compare with the value a uniform vector on 5 nodes would give.",
      expectedOutcome:
        "The squared length of v is 20, so the hub carries 16/20 = 0.8 of the weight and each leaf 1/20 = 0.05. The inverse participation ratio is 0.64 + 4 * 0.0025 = 0.65, against 0.2 for a uniform vector: the top mode is localized on the hub.",
      hint: "Square the weights 0.8 and 0.05 and add them up.",
      conceptsExplored: ["math-laplacian-mode-node-localization","math-perron-frobenius-centrality"],
    },
    {
      instruction:
        "Run the linear dynamics x(t+1) = x(t) - c L x(t) on both graphs. Each mode is multiplied by 1 - c * lambda per step and grows once that factor is below -1. Find the coupling c at which each graph first loses stability, and say which nodes move in the unstable mode.",
      expectedOutcome:
        "Instability sets in when c exceeds 2 / lambda_max: 0.5 for the 4-cycle and 0.4 for the star. At c = 0.45 the star's top mode has factor -1.25 and grows while its other modes have factors 0.55 and 1. On the star the growing mode is 80 percent on the hub; on the cycle it is shared equally by all four nodes.",
      hint: "Solve 1 - c * lambda = -1 for the largest eigenvalue of each graph.",
      conceptsExplored: ["math-laplacian-mode-node-localization"],
    },
    {
      instruction:
        "Read the star's threshold in node space. First use the hub alone, with its diagonal entry 4 in place of an eigenvalue. Then repeat steps 2 and 3 for a star with 9 leaves, whose top eigenvector is (9, -1, ..., -1), and compare the hub-only estimate with the exact threshold.",
      expectedOutcome:
        "For 4 leaves the hub-only estimate is 2/4 = 0.5 against the exact 0.4; the gap is the hub's coupling to its leaves. For 9 leaves the top eigenvalue is 10, the hub carries 81/90 = 0.9 of the weight, and the estimates are 2/9, about 0.222, against the exact 0.2: the stronger the localization, the better the single-node reading.",
      hint: "For a star with m leaves the top eigenvalue is m + 1 and the hub weight is m/(m + 1).",
      conceptsExplored: ["math-laplacian-mode-node-localization"],
    },
    {
      instruction:
        "In code, generate a random graph on 200 nodes in which each pair is joined with probability 0.02, compute all Laplacian eigenvectors, and tabulate for the five largest eigenvalues the inverse participation ratio and the degree of the node with the largest squared entry.",
      expectedOutcome:
        "The top modes have inverse participation ratios well above the uniform value 1/200 = 0.005, and the node carrying the largest weight in each is one of the highest-degree nodes of the graph: uneven degrees alone are enough to localize modes.",
      hint: "numpy.linalg.eigh returns unit eigenvectors as columns, sorted by increasing eigenvalue; take the last five.",
      conceptsExplored: ["math-laplacian-mode-node-localization","math-discrete-nodal-domains"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2606.01735 and match its statements to what you computed: what causes localization, what a mode-node correspondence is, and what the node-resolved framework is used for.",
      expectedOutcome:
        "You state that structural disorder in empirical random networks induces spectral localization, that collective dynamics is then governed predominantly by the local behavior of a dominant node together with its effective coupling to the surrounding network, and that the framework predicts transition onsets and identifies the nodes responsible for emergent collective behavior.",
      hint: "Step 5 was the toy version: hub entry plus a correction for its coupling to the leaves.",
      conceptsExplored: ["math-laplacian-mode-node-localization"],
    },
  ],
};
