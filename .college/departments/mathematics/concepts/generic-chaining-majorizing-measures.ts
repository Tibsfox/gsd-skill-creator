/**
 * Generic Chaining Majorizing Measures -- mathematics concept (September-2026 arXiv, Geometry wing).
 *
 * Source: arXiv:2609.13959 (2026).
 *
 * @module departments/mathematics/concepts/generic-chaining-majorizing-measures
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 50 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const genericChainingMajorizingMeasures: RosettaConcept = {
  id: "math-generic-chaining-majorizing-measures",
  name: "Generic Chaining Majorizing Measures",
  domain: 'mathematics',
  description:
    "The expected supremum of a stochastic process indexed by a set T depends on the geometry of T, not its cardinality. When increments X_s - X_t have Gaussian-type tails at scale d(s, t), chaining approximates each index t by nets T_n of at most 2^(2^n) points and telescopes X_t along them; a union bound per scale gives E sup X_t at most a constant times gamma_2(T, d), the infimum over net sequences of sup_t sum_n 2^(n/2) d(t, T_n). For Gaussian processes Talagrand's majorizing-measure theorem makes this a lower bound too, up to a universal constant. The paper (arXiv 2609.13959, 2026) treats canonical processes sum x_i Y_i with independent symmetric Y_i having log-concave tails: it gives a dimension-free characterization of the expected supremum without any Delta_2 or regular-growth assumption, governed by scale-dependent intrinsic costs, and recovers Talagrand's Gaussian majorizing-measure theorem and the Bednorz-Latała Bernoulli theorem from the same formula, through quadratic and truncated quadratic costs, respectively; without Delta_2, the usual increment-moment chaining functional can exceed the expected supremum by an unbounded factor. Distinct from combinatorial discrepancy, which bounds the worst-case imbalance of a signing over a set system; this adds the expected supremum of a random process, bounded by its index set's multiscale geometry.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, store the index set as an N by n array T and estimate the expected supremum by Monte Carlo: (T @ rng.standard_normal((n, trials))).max(axis=0).mean(). Build nested nets of sizes 2**(2**k) by farthest-point selection on scipy.spatial.distance.cdist(T, T), then evaluate the chaining sum max_t sum_k 2**(k/2) * dist(t, T_k). Compare the simulated supremum with that sum and with the one-scale bound R * sqrt(2 * log(N)).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the index set is a std::vector of Eigen::VectorXd and a net is a std::vector of indices into it, so nested nets share storage. A greedy farthest-point loop keeps a running array of distances to the current net and stops when the net has 2^(2^k) points; the chaining sum adds std::pow(2.0, 0.5 * k) times that distance per level. Monte Carlo draws use std::normal_distribution, and std::max_element takes the supremum.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a chain is a list: (chain-of point nets) maps each net to its member nearest the point, coarsest first, and the telescoping identity is (reduce #'+ (mapcar #'increment links)). The functional takes its cost as a closure, (gamma nets points (lambda (s u) ...)), so swapping the quadratic cost for another changes one argument and no control flow. Recursion on the list of nets mirrors the proof: bound the first link, then recurse.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-combinatorial-discrepancy",
      description: "Discrepancy asks for the best signing against the worst set; a random signing is bounded by one union bound over the sets, the single-scale estimate that chaining refines by using how close the sets are to one another.",
    },
    {
      type: "analogy",
      targetId: "math-measure-quantization",
      description: "Quantization summarises a measure by n points to minimise average distortion; an admissible sequence summarises an index set by nets of 2^(2^n) points and charges the worst point across all scales at once.",
    },
    {
      type: "dependency",
      targetId: "math-tail-integral-moment-representation",
      description: "Chaining turns tail bounds on increments into a bound on an expectation by integrating the tail of the supremum, the layer-cake identity that concept develops for the moments of a single random variable.",
    },
    {
      type: "cross-reference",
      targetId: "math-marchenko-pastur-law",
      description: "The largest singular value of a random matrix is the supremum of the process u^T X v over pairs of unit vectors, so supremum bounds control the top of a spectrum whose bulk the Marchenko-Pastur law describes.",
    },
    {
      type: "cross-reference",
      targetId: "math-gaussian-small-ball-probabilities",
      description: "Generic chaining bounds the expected supremum of a process by telescoping along nets of its index set; the sharp characterization of Gaussian small ball probabilities yields a chaining-type description of the lower quantiles of Gaussian processes instead.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
