/**
 * Delone Set Bounded Displacement Equivalence -- mathematics concept (September-2026 arXiv, Geometry wing).
 *
 * Source: arXiv:2609.01763 (2026).
 *
 * @module departments/mathematics/concepts/delone-set-bounded-displacement-equivalence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 54 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const deloneSetBoundedDisplacementEquivalence: RosettaConcept = {
  id: "math-delone-set-bounded-displacement-equivalence",
  name: "Delone Set Bounded Displacement Equivalence",
  domain: 'mathematics',
  description:
    "A Delone set is a point set in Euclidean space that is uniformly discrete (distinct points at least r apart) and relatively dense (every ball of radius R contains a point); lattices and vertex sets of aperiodic tilings are examples. Two Delone sets are bounded-displacement (BD) equivalent when some bijection moves every point by at most a fixed distance, and biLipschitz (BL) equivalent when some bijection distorts distances by bounded factors; BD implies BL. A set BL equivalent to a lattice is called rectifiable, one BD equivalent to a lattice uniformly spread. On the line every Delone set is rectifiable, but Burago-Kleiner and McMullen showed some planar ones are not; Laczkovich's criterion tests uniform spreadness by comparing point counts in unions of cubes with density times volume. The survey (arXiv 2609.01763, 2026) recalls the classical results of these authors, relates the criteria to discrepancy and point-counting estimates, and studies substitution tilings through the combinatorial and spectral properties of their substitution rules. Distinct from aperiodic Wang tiles, where local matching rules force non-periodicity, this concept compares point sets up to bijection and asks how far an aperiodic point set is from a lattice.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy a finite patch of a Delone set is an array of coordinates. On the line, sorting both patches and pairing them in order gives the matching with the smallest largest move, so np.max(np.abs(np.sort(a) - np.sort(b))) is the displacement. In the plane, join points within distance c, call scipy.sparse.csgraph.maximum_bipartite_matching, and bisect on c for the least value that still gives a perfect matching.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps each patch on the line as a std::vector<double>, sorts it with std::sort and takes the largest absolute difference of paired entries in one pass with std::transform_reduce. For planar patches, bucket the points into a uniform grid (a std::unordered_map from cell to indices) so neighbours within distance c are found cell by cell, then run Hopcroft-Karp on the adjacency lists to test for a perfect matching.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "A substitution rule is data: (defparameter *rule* '((a a b) (b a))), and (mapcan (lambda (s) (copy-list (cdr (assoc s *rule*)))) word) applies it once, so a few lines grow the Fibonacci word. A reduce over the word that adds a tile length per symbol yields the point positions; a second fold records the largest gap between the k-th point and k times the mean spacing, which stays bounded.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-aperiodic-wang-tiles",
      description: "Aperiodic Wang tiles show that local edge-matching rules can force order without periodicity; bounded-displacement equivalence supplies a way to quantify such order, by asking whether an aperiodic point set is a bounded perturbation of a lattice.",
    },
    {
      type: "analogy",
      targetId: "math-combinatorial-discrepancy",
      description: "Both bound an imbalance over a family of test sets: combinatorial discrepancy bounds the colour imbalance on each set, while the Delone criteria bound the gap between point count and density times volume on each region.",
    },
    {
      type: "analogy",
      targetId: "math-optimal-transport",
      description: "A bounded-displacement bijection is a matching between two point sets judged by its largest single move, where optimal transport judges a coupling by total cost; both ask how cheaply one configuration rearranges into another.",
    },
    {
      type: "cross-reference",
      targetId: "math-perron-frobenius-centrality",
      description: "The matrix of a primitive substitution rule is non-negative, so the Perron-Frobenius theorem behind eigenvector centrality supplies its leading eigenvalue and the tile frequencies that fix the density against which point counts are compared.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
