/**
 * Pseudo-Likelihood Generalizing Memory -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2507.05147 (2025).
 *
 * @module departments/adaptive-systems/concepts/pseudo-likelihood-generalizing-memory
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 114 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const pseudoLikelihoodGeneralizingMemory: RosettaConcept = {
  id: "adaptive-systems-pseudo-likelihood-generalizing-memory",
  name: "Pseudo-Likelihood Generalizing Memory",
  domain: 'adaptive-systems',
  description:
    "An associative memory is a network of binary units whose couplings make stored patterns fixed points of the update that sets each unit to the sign of its field; the rule writing the couplings is the adaptation, and its failure mode is crosstalk, where correlated patterns pull a field the wrong way and recall settles in a spurious mixture. Pseudo-likelihood replaces an energy-based model's intractable global normalization with one local conditional per unit, so each unit's incoming couplings are fitted by their own logistic regression, need not be symmetric, and take a first gradient step from zero proportional to the Hebbian rule. The cited work (arXiv 2507.05147, 2025) shows that in the zero-temperature limit such a network implements an associative memory: on a small training set, patterns become fixed-point attractors whose basins of attraction exceed those of any classical Hopfield rule, an effect it explains quantitatively on uncorrelated random patterns, and as training examples increase, on random-feature, MNIST, spin-glass and protein data, it develops attractors with non-trivial correlations with test examples. Distinct from dreaming, which improves Hebbian couplings offline by damping interference modes, this concept learns couplings from a likelihood objective, with memorizing and generalizing as two data regimes of one rule.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores the patterns as a numpy array X of shape (P, N) with entries of plus or minus one. Pseudo-likelihood splits into N logistic regressions: for unit i, sklearn's LogisticRegression(fit_intercept=False) fits X[:, i] from the other columns, and its coefficients divided by 2 beta give row J[i], so J need not equal J.T. All margins X * (X @ J.T) must be positive; flipping bits and iterating np.sign sizes the basins.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the couplings in an Eigen::MatrixXd J and the patterns as rows of a matrix X of plus and minus ones. One gradient sweep forms the fields H = X * J.transpose(), the residuals R = X minus tanh(beta * H) elementwise, and adds eta * beta * R.transpose() * X to J with the diagonal zeroed; from J = 0 that first sweep adds eta * beta times the Hebbian outer-product sum. Asynchronous sign updates from corrupted patterns then measure each basin.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a pattern is a list of 1 and -1 and the couplings are a 2D array. (local-field i pattern) reduces the row with +, (margin i pattern) multiplies by the unit's own sign, and (fixed-point-p pattern) is (every #'plusp margins). Pseudo-likelihood learning maps over rows, each nudged by its own residual (- s (tanh (* beta h))) times the other units, so asymmetric couplings fall out of fitting the rows separately.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dreaming-data-computation-tradeoff",
      description: "Both repair the crosstalk of Hebbian storage: dreaming damps interference modes in Hebbian couplings offline, while pseudo-likelihood fits each unit's couplings by local logistic regression and moves on to generalizing attractors as examples accumulate.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-attractor-bifurcation-memory-formation",
      description: "Builds on reading a memory as an attractor of a recurrent network whose weights move slowly; pseudo-likelihood supplies a specific objective for that weight motion, under which training patterns become zero-temperature fixed points.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-hopfield-potential-game-equivalence",
      description: "The potential-game reading needs symmetric couplings so that asynchronous updating climbs a potential; pseudo-likelihood fits each unit's couplings separately, so they can be asymmetric and lose that potential while training patterns still become fixed points.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-attention-temperature-generalization-window",
      description: "A similar regime picture in attention: one softmax step is an exponential Hopfield retrieval whose temperature selects among retrieval regimes, while here the number of training examples moves a single learning rule from storing patterns to generalizing.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
