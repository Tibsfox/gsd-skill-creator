/**
 * Attention Temperature Generalization Window -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2610.22191 (2026).
 *
 * @module departments/adaptive-systems/concepts/attention-temperature-generalization-window
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 119 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const attentionTemperatureGeneralizationWindow: RosettaConcept = {
  id: "adaptive-systems-attention-temperature-generalization-window",
  name: "Attention Temperature Generalization Window",
  domain: 'adaptive-systems',
  description:
    "One softmax attention step whose keys are stored examples is a retrieval in an exponential Hopfield network: the query is compared with every key, the scores pass through a softmax at temperature T, and the output is the weighted average of the examples, so T decides how many examples share the weight. Francesco Alemanno studies Hebbian learning from noisy examples, with the unlabelled examples as keys, and a signal-to-noise analysis gives the overlap with an unseen archetype in closed form: a majority-rule law in which an attention entropy replaces the dataset entropy (arXiv 2610.22191, 2026). At high temperature the archetype is lost in the crosstalk; at low temperature the softmax freezes on the closest training example and the layer memorizes. In between, in a window widening with the square root of the network size, the layer pools the examples of the correct class and retrieves the unseen archetype as well as their majority vote allows, at any fixed load. On MNIST and fashion-MNIST the best accuracy lies beyond the freezing. Distinct from the dreaming data-computation tradeoff, where offline dreaming substitutes for data in Hebbian learning, this concept makes softmax temperature the dial from crosstalk through pooling to memorization.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the examples are rows of a NumPy array X of ±1 entries; scores = X @ q / N, weights = scipy.special.softmax(scores / T), and the retrieved vector is np.sign(weights @ X). Sweeping T over np.logspace and recording the overlap with the hidden archetype, the largest single weight and np.exp(scipy.stats.entropy(weights)) traces the crosstalk, pooling and freezing regimes.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the examples are a std::vector<std::vector<int>> of ±1 entries; a loop computes the scores, subtracts the maximum before std::exp for numerical safety, normalizes the weights with std::accumulate and builds the weighted sum per coordinate. Repeating this for temperatures in a geometric sequence and printing the archetype overlap and the entropy of the weights shows the collapse onto a single example as T falls.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Common Lisp each example is a list of 1 and -1 and a score is (reduce #'+ (mapcar #'* q x)). The softmax is (mapcar (lambda (s) (exp (/ (- s smax) temp))) scores) divided by its sum, and a function (retrieve temp) returns the sign of the weighted average, so mapping it over '(1.0 0.1 0.01) shows near-uniform weights, class pooling and freezing on the nearest example.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dreaming-data-computation-tradeoff",
      description: "Dreaming data computation tradeoff covers Hebbian storage of examples, where overlap crosstalk degrades retrieval and offline dreaming substitutes for data; attention temperature instead tunes one softmax step from crosstalk through class pooling to memorizing one example.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-pseudo-likelihood-generalizing-memory",
      description: "Pseudo-likelihood generalizing memory obtains an associative memory by training couplings with local normalization, whereas the attention temperature window keeps the raw examples as keys and selects memorization or archetype pooling through the softmax temperature.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-temperature-sharpening-spectral-collapse",
      description: "Both let a softmax temperature decide what survives: temperature sharpening spectral collapse treats sampling below temperature 1 as repeated sharpening of a learned transition operator, while here a low attention temperature freezes retrieval onto the nearest training example.",
    },
    {
      type: "analogy",
      targetId: "data-science-density-evolution",
      description: "With equal-norm keys, softmax weights equal Gaussian kernel weights whose squared bandwidth is the temperature, so sweeping attention temperature traces the same small-to-large bandwidth path that density evolution reads as heat flow from the empirical distribution.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
