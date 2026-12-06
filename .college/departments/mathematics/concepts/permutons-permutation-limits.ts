/**
 * Permutons and Permutation Limits -- mathematics concept (November-2026 arXiv, Algebra wing).
 *
 * Source: arXiv:2611.12104 (2026).
 *
 * @module departments/mathematics/concepts/permutons-permutation-limits
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 71 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const permutonsPermutationLimits: RosettaConcept = {
  id: "math-permutons-permutation-limits",
  name: "Permutons and Permutation Limits",
  domain: 'mathematics',
  description:
    "A permuton is a probability measure on the unit square whose two marginals are uniform. Every permutation sigma of size n defines one: spread mass 1/n uniformly over the small square in column i and row sigma(i) of an n-by-n grid. A sequence of permutations of growing size converges when, for every fixed pattern, the fraction of subsequences ordered like that pattern converges; the limit is then a permuton, and this is the same as weak convergence of the associated measures. Conversely a permuton generates random permutations: sample k points, sort them by first coordinate and read off the ranks of the second. Uniformly random permutations converge to Lebesgue measure on the square. Jacopo Borga, Valentin Féray and Peter Winkler survey the subject (arXiv 2611.12104, 2026): the compact space of permutons completes the set of permutations of all sizes under a natural topology, and the survey reviews the fundamentals, sometimes providing new, shorter proofs, gives an account of some of their applications and concludes with a long list of open problems. Distinct from Frieze-Kannan spectral regularity, which decomposes one finite tensor into structure plus a quasi-random remainder; this adds the limit object itself.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In NumPy a permutation of size n is an integer array, and its permuton is an n-by-n matrix with 1/n in cell (i, sigma[i]), so every row and column sums to 1/n. Pattern densities are counted with itertools.combinations and the argsort of the selected values. To sample from a permuton, draw k points, sort them by x and take scipy.stats.rankdata of the y values; a 2-D histogram of a large permutation shows its limit shape.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds a permutation in a std::vector of int and draws uniform ones with std::shuffle and std::mt19937. Inversion density, the density of the pattern 21, is counted in O(n log n) with a Fenwick tree or a merge sort, not the quadratic double loop. A step permuton is a struct whose sampler picks a block uniformly and adds two std::uniform_real_distribution offsets; sorting k samples by x and ranking y gives a random permutation.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a permutation is a list and a pattern is data too: (pattern-of values) returns the ranks of a subsequence, so (density pattern sigma) counts the k-element subsequences whose pattern is equal to the given one. A permuton is a sampling thunk returning a pair (x . y); (sample-permutation permuton k) calls it k times, sorts the pairs by car and ranks the cdrs. Any permuton passed as a closure works with the same function.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-frieze-kannan-spectral-regularity",
      description: "Regularity splits one large finite array into a bounded number of rank-one terms plus a quasi-random remainder, judged by edge counts across vertex subsets; permuton convergence likewise compares permutations through the mass they give to rectangles, and keeps the limiting measure as the object of study.",
    },
    {
      type: "dependency",
      targetId: "math-optimal-transport",
      description: "A permuton is a coupling, in the Kantorovich sense, of the uniform measure on the unit interval with itself: the diagonal permuton is the identity coupling and Lebesgue measure is the independent one.",
    },
    {
      type: "analogy",
      targetId: "math-marchenko-pastur-law",
      description: "Both replace a growing discrete object by a limiting measure: the Marchenko-Pastur law is the deterministic limit of the eigenvalue histogram of large sample covariance matrices, a permuton the limit of the point pattern of a large permutation.",
    },
    {
      type: "analogy",
      targetId: "math-measure-quantization",
      description: "Quantization summarises a measure by n well-chosen points, while a permutation of size n sampled from a permuton is an n-point random summary of it, with exactly one point in each row and column.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
