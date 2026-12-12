/**
 * Attention Temperature Generalization Window try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/attention-temperature-generalization-window
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const attentionTemperatureGeneralizationWindowSession: TrySessionDefinition = {
  id: "adaptive-systems-attention-temperature-generalization-window-first-steps",
  title: "Attention Temperature: Crosstalk, Pooling and Freezing",
  description:
    "Run one softmax retrieval over four noisy examples at three temperatures, measure how many examples share the weight, and see why pooling the right class beats memorizing the nearest example.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A query is compared with four stored examples, and its normalized overlaps with them are s = (0.55, 0.50, 0.10, 0.00); the first two examples belong to the query's class. Compute the softmax weights w_a = exp(s_a/T) / sum_b exp(s_b/T) at T = 1 and the total weight on the correct class.",
      expectedOutcome:
        "The weights are about (0.316, 0.300, 0.201, 0.182), so the correct class carries about 0.616 of the weight. Nearly uniform weights let the other class supply almost 40 percent of the output: the crosstalk regime.",
      hint: "Subtract the largest score before exponentiating; the weights do not change and the numbers stay small.",
      conceptsExplored: ["adaptive-systems-attention-temperature-generalization-window"],
    },
    {
      instruction:
        "Repeat at T = 0.1.",
      expectedOutcome:
        "The weights are about (0.617, 0.374, 0.007, 0.003), and the correct class now carries about 0.991 of the weight. Both same-class examples contribute substantially while the other class is nearly silenced: the pooling regime.",
      hint: "At T = 0.1 the exponents are 5.5, 5, 1 and 0, so the third and fourth examples are about e^-4.5 and e^-5.5 times the first.",
      conceptsExplored: ["adaptive-systems-attention-temperature-generalization-window"],
    },
    {
      instruction:
        "Repeat at T = 0.01.",
      expectedOutcome:
        "The weights are about (0.993, 0.007, 0.000, 0.000): almost all weight sits on the single closest example. The output copies that one training example, the memorization regime.",
      hint: "The first two scores differ by 0.05, so at T = 0.01 their weight ratio is e^5, about 148.",
      conceptsExplored: ["adaptive-systems-attention-temperature-generalization-window"],
    },
    {
      instruction:
        "Measure how many examples share the weight at each temperature with the effective number exp(H), where H = -sum_a w_a ln w_a is the entropy of the weights (natural logarithm).",
      expectedOutcome:
        "exp(H) is about 3.89 at T = 1, about 2.04 at T = 0.1 and about 1.04 at T = 0.01. The attention pools roughly all four examples, then roughly the two same-class examples, then one example.",
      hint: "Uniform weights over M examples give H = ln M and exp(H) = M exactly.",
      conceptsExplored: ["adaptive-systems-attention-temperature-generalization-window"],
    },
    {
      instruction:
        "Now see why pooling helps. Let each example be a copy of a hidden ±1 archetype with every entry flipped independently with probability 0.2. For M = 1, 3 and 5 equally weighted copies, compute the probability that the majority sign of an entry is correct, and the overlap m = 2P - 1 with the archetype.",
      expectedOutcome:
        "M = 1 gives P = 0.8 and m = 0.6; M = 3 gives P = 0.512 + 0.384 = 0.896 and m = 0.792; M = 5 gives P = 0.94208 and m = 0.88416. Freezing on one example caps the overlap at 0.6, while pooling more same-class examples recovers the archetype better.",
      hint: "For M = 3 the majority is right when at least two of three copies are right: 0.8^3 + 3 (0.8^2)(0.2).",
      conceptsExplored: ["adaptive-systems-attention-temperature-generalization-window","adaptive-systems-dreaming-data-computation-tradeoff"],
    },
    {
      instruction:
        "Rewrite the softmax weight exp(q·k/T) using q·k = (|q|^2 + |k|^2 - |q - k|^2)/2, for keys that are ±1 vectors of one length N, so every |k|^2 = N.",
      expectedOutcome:
        "exp(q·k/T) = exp((|q|^2 + |k|^2)/(2T)) times exp(-|q - k|^2/(2T)), and the first factor is the same for every key, so it cancels in the normalization. The weights are Gaussian kernel weights with variance T: a small T keeps only the nearest key and a large T averages over everything.",
      hint: "Compare with a Gaussian kernel exp(-d^2/(2 sigma^2)) and read off sigma^2.",
      conceptsExplored: ["adaptive-systems-attention-temperature-generalization-window","data-science-density-evolution"],
    },
    {
      instruction:
        "Connect to the paper. State what Alemanno derives for the overlap with an unseen archetype, the three temperature regimes, how the middle window scales, and what happens on structured datasets.",
      expectedOutcome:
        "A signal-to-noise analysis gives the overlap with an unseen archetype in closed form, a majority-rule law in which an attention entropy replaces the dataset entropy. At high temperature the archetype is lost in the crosstalk; at low temperature the softmax freezes on the closest training example, as in a random energy model, and the layer memorizes. In between, in a window widening with the square root of the network size, the layer pools the examples of the correct class and retrieves the unseen archetype as well as their majority vote allows, at any fixed load. On structured datasets such as MNIST and fashion-MNIST, the best accuracy lies beyond the freezing.",
      hint: "Step 4's exp(H) is a textbook way to read an entropy as a count of pooled examples; the paper's law is stated in terms of the attention entropy itself.",
      conceptsExplored: ["adaptive-systems-attention-temperature-generalization-window","adaptive-systems-dreaming-data-computation-tradeoff"],
    },
  ],
};
