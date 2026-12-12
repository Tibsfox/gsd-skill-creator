/**
 * Combinatorial Discrepancy -- mathematics concept (July-2026 arXiv, Geometry wing).
 *
 * Source: arXiv:2608.00140 (2026).
 *
 * @module departments/mathematics/concepts/combinatorial-discrepancy
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 38 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const combinatorialDiscrepancy: RosettaConcept = {
  id: "math-combinatorial-discrepancy",
  name: "Combinatorial Discrepancy",
  domain: 'mathematics',
  description:
    "Combinatorial discrepancy measures how evenly a collection of objects can be divided into two parts. For a family of subsets of a finite universe, a colouring assigns each element +1 or -1; its discrepancy is the largest absolute signed sum over the sets, and the discrepancy of the family is the minimum over all colourings. The vector form asks for signs making a sum of vectors as small as possible. Careful colourings beat random ones: for n sets on n elements a random colouring gives imbalance of order sqrt(n log n), Spencer's theorem guarantees one with at most 6 sqrt(n), and the Beck-Fiala theorem bounds discrepancy below 2t when each element lies in at most t sets. The monograph (arXiv 2608.00140, 2026) aims to provide an accessible and unified introduction to the field's modern developments, focused on the core algorithmic and convex geometric ideas that have driven them, with new simpler analyses for several results. Distinct from measure quantization, which picks n points to minimise the average distortion of one probability measure, discrepancy bounds the worst-case imbalance of a two-colouring or signing across a whole set system.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy a set system is a 0/1 incidence matrix A with one row per set, and a colouring is a vector x of plus and minus ones; the discrepancy of x is np.abs(A @ x).max(). For small universes itertools.product([-1, 1], repeat=n) enumerates every colouring to find the exact minimum, and rng.choice([-1, 1], size=n) samples random colourings, so a short script compares the random imbalance with the brute-force optimum.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ packs each set and each colouring into a 64-bit mask, so the signed sum of a set is 2 * std::popcount(set bitand colour) minus the set size, one popcount per set. A loop over all 2^n masks finds the exact discrepancy of a small family, and for the vector-balancing form an Eigen integer matrix times a sign vector followed by cwiseAbs().maxCoeff() gives the infinity norm of the signed sum.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a set system is a list of lists and a colouring is a function from elements to 1 or -1; (reduce #'max (mapcar (lambda (s) (abs (reduce #'+ (mapcar colour s)))) family)) is the discrepancy of one colouring. A recursive generator extends a partial colouring one element at a time, so exact search is a short backtracking function that prunes any branch in which a fully coloured set already exceeds the best value found.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-measure-quantization",
      description: "Quantization summarises one probability measure by n points with small average distortion, while discrepancy splits a universe so that every set in a family is balanced at once, a worst-case rather than average criterion.",
    },
    {
      type: "analogy",
      targetId: "math-equilateral-dimension",
      description: "Both are extremal questions about finite configurations in a normed space whose answers depend on the shape of the unit ball: equilateral dimension counts equidistant points, vector balancing bounds the best signed sum.",
    },
    {
      type: "analogy",
      targetId: "stat-multiple-testing",
      description: "The random-colouring bound comes from a union bound over all the sets, the same accounting that makes error rates compound across many simultaneous hypothesis tests and motivates Bonferroni-style corrections.",
    },
    {
      type: "cross-reference",
      targetId: "math-frieze-kannan-spectral-regularity",
      description: "Combinatorial discrepancy minimises over two-colourings the largest absolute signed sum across a family of sets, while Frieze-Kannan spectral regularity treats low discrepancy as a quasi-randomness property of a hypergraph, equivalent to a spectral gap for directed k-uniform hypergraphs.",
    },
    {
      type: "cross-reference",
      targetId: "math-generic-chaining-majorizing-measures",
      description: "Combinatorial discrepancy bounds the worst-case imbalance of a signing across a set system, with careful colourings beating random ones; generic chaining with majorizing measures bounds a random process's expected supremum through its index set's geometry, not its cardinality.",
    },
    {
      type: "analogy",
      targetId: "math-signed-graph-structural-balance",
      description: "Discrepancy measures how evenly a two-colouring can split every set of a family, minimising the largest absolute signed sum; signed graph structural balance measures imbalance by the frustration index, the fewest edges whose removal or sign reversal leaves every cycle positive.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
