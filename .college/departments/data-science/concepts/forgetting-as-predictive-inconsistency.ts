/**
 * Forgetting as Predictive Inconsistency -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2511.04666 (2025).
 *
 * @module departments/data-science/concepts/forgetting-as-predictive-inconsistency
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 105 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const forgettingAsPredictiveInconsistency: RosettaConcept = {
  id: "data-science-forgetting-as-predictive-inconsistency",
  name: "Forgetting as Predictive Inconsistency",
  domain: 'data-science',
  description:
    "A learner forgets when information it once held stops being reflected in what it predicts. Exact Bayesian updating is the reference case: conditioning on one batch and then another gives the same posterior as conditioning on both at once, in either order, so old evidence keeps its weight while predictions adapt. A learner that nudges a point estimate by a fixed step lacks this: its predictions depend on data order. Sanati et al. (arXiv 2511.04666, 2025) propose an algorithm- and task-agnostic theory that characterises forgetting as a lack of self-consistency in a learner's predictive distribution, manifesting as a loss of predictive information. It yields a general measure of an algorithm's propensity to forget, proves that exact Bayesian inference allows for adaptation without forgetting, and gives a tautological explanation for why generative models forget when trained on their own synthetic outputs; experiments show forgetting is present across all deep learning settings and plays a significant role in determining learning efficiency. Distinct from martingale posteriors, which turn a one-step-ahead predictive rule into a posterior by forward resampling, this concept uses the predictive distribution's self-consistency to define and measure forgetting.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, scipy.stats.beta tracks an exact conjugate learner: add head and tail counts per batch, read the predictive mean, and confirm that sequential, batch and reversed-order updates give identical parameters. A NumPy fixed-step learner run on the same batches shows order dependence, and summing np.log2 of predictive probabilities over the first batch tracks old-data log loss.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, a Beta learner is a struct of two doubles whose update adds counts, so std::accumulate over a std::vector<int> of outcomes reaches the same state in any order, and std::next_permutation over a short sequence checks that exhaustively. A fixed-step learner run through the same permutations ends at estimates that vary with order, exposing that its state no longer summarizes all the evidence.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, a learner is a pure function from a state and an observation to a new state, so List.foldLeft over a batch is a whole training run. Exact conjugate updating is a fold whose result is invariant to permutation, which a property test over shuffled lists can check, while a fixed-step update fails it; content-addressed definitions keep each learner and its verdict reproducible.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-martingale-posterior-predictive-resampling",
      description: "Both put the predictive distribution at the center: a martingale posterior turns a one-step-ahead predictive rule into uncertainty by imputing future data, while this concept judges forgetting by whether that predictive stays self-consistent.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-learner-confidence-axioms",
      description: "Confidence sets how far one observation moves a belief state; under exact Bayesian updating with i.i.d. data, as for the Beta coin, that step shrinks as evidence accumulates, which keeps old evidence weighted, whereas a fixed step size lets recent data overwrite it.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-coherent-information-deletion",
      description: "Coherent deletion asks what belief state should remain when data are deliberately removed, answered by the leave-data-out posterior; forgetting as predictive inconsistency concerns information a learner loses without being asked to remove it.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-temperature-sharpening-spectral-collapse",
      description: "Temperature sharpening reads collapse under training on self-generated data in the spectrum of a learned transition operator; this concept explains the same self-training failure as forgetting, a loss of predictive information.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
