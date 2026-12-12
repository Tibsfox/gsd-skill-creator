/**
 * Capacity-Bound Misspecified Model Persistence -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2611.25368 (2026).
 *
 * @module departments/adaptive-systems/concepts/capacity-bound-misspecified-model-persistence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 103 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const capacityBoundMisspecifiedModelPersistence: RosettaConcept = {
  id: "adaptive-systems-capacity-bound-misspecified-model-persistence",
  name: "Capacity-Bound Misspecified Model Persistence",
  domain: 'adaptive-systems',
  description:
    "A repeated decision maker who worries that her models are wrong weights candidate models by the data, then scores each action under those weighted models. If the weighting must respect a cap on the complexity she can process, the usual promise that enough data single out the best-fitting model can fail. Fudenberg and Mudekereza show that more data need not overcome limited capacity: a statistically inferior but simpler model can remain relevant in the long run (arXiv 2611.25368, 2026). When the constraint binds, evidence that favors models in proportion to their complexity can leave current behavior unchanged while still affecting later responses to data. The constraint eliminates cycles between risky and safe actions when simple models favor safety; relaxing it can make risky play more attractive initially yet less frequent in the long run; and it can sustain misspecified model classes by suppressing choices that would reveal their errors. Distinct from a Berk-Nash equilibrium, where a learner with a restricted model family settles on its closest member in Kullback-Leibler divergence, here a better model is available, yet a capacity cap keeps a simpler one influential and can hide the evidence against it.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, keep one log-likelihood per candidate model in a numpy array, turn it into posterior weights, and impose a toy capacity budget such as sum w_i c_i <= K, by clipping the complex model's weight in a two-model case or with scipy.optimize.linprog for many models. A loop over rounds scores safe and risky actions under the capped weights and updates likelihoods only with outcomes the chosen action reveals.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, each candidate model is a struct holding its complexity and accumulated log-likelihood in a std::vector; a capped_weights() function computes posterior weights with std::exp and clips them to meet a toy budget such as sum w_i c_i <= K. A simulation loop draws outcomes with std::mt19937, picks the action with the higher weighted payoff, and counts how often the revealing risky action is ever taken.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, each model is a property list such as (:name simple :complexity 1 :loglik 0.0), and a round is a pure function from the list of models and an outcome to a new list built with mapcar. A capped-weights function clips the posterior to the capacity budget, and a recursive loop over the data stream collects the chosen actions, showing weights frozen while log-likelihoods keep moving.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-berk-nash-misspecified-model-equilibrium",
      description: "Berk-Nash learners settle on the member of a restricted model family closest in Kullback-Leibler divergence; here a better model is in the family, yet a complexity cap keeps a simpler, worse model influential as data grow.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consistent-model-chasing",
      description: "Consistent model chasing keeps only the models consistent with every observation so far; a capacity-bound learner can keep a falsifiable simple model alive by avoiding the actions whose observations would falsify it.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dual-control-hyperstate-belief-propagation",
      description: "Dual control steers both the physical state and the controller's belief, so actions earn value partly for what they reveal; a capacity cap can work the other way and suppress the revealing choice.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-overfitness-evolved-complexity-matching",
      description: "Overfitness reads the replicator equation as sequential Bayesian learning over competing hypotheses with an implicit regularization; a cognitive-capacity cap is an explicit complexity limit on the same kind of weighting, keeping simpler hypotheses in play.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
