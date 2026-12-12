/**
 * Evolvability as Constrained Learning -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2507.18666 (2025).
 *
 * @module departments/adaptive-systems/concepts/evolvability-as-constrained-learning
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 39 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const evolvabilityAsConstrainedLearning: RosettaConcept = {
  id: "adaptive-systems-evolvability-as-constrained-learning",
  name: "Evolvability as Constrained Learning",
  domain: 'adaptive-systems',
  description:
    "Evolvability, in Valiant's sense, models evolution as a learning algorithm with a restricted interface. A hypothesis never sees labeled examples or the structure of the target; it only produces mutations, small variations of itself, and the environment answers through aggregate performance, the average agreement with the ideal function over the input distribution. Selection adopts a mutation that raises performance by more than a tolerance and otherwise moves among neutral ones that leave it about unchanged. A function class is evolvable when this loop reaches high performance with feasible resources; the failure mode is a fitness landscape that returns no usable signal. Fidalgo and Ye (arXiv 2507.18666, 2025) implement a genetic algorithm that simulates the model across six Boolean function classes. They validate known results such as evolvability of monotone conjunctions and non-evolvability of parity, offer the first empirical evidence on the evolvability of majority and general Boolean classes, report sharp performance drops at intermediate dimensions, find neutral mutations essential for escaping fitness plateaus, and show that evolvability can depend strongly on the input distribution. Distinct from the two-gate guardrail, which uses PAC learnability to bound an agent's self-modification; this treats evolution itself as the constrained learner, with evolvable and non-evolvable classes and neutral mutations.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python represents a conjunction as a frozenset of variable indices and inputs as rows of a NumPy array drawn from the chosen distribution. Performance is np.mean(h(X) * f(X)) with values in {-1, +1}; a generation enumerates the one-variable additions and removals, labels each beneficial, neutral or deleterious against a tolerance, and picks with random.choice. Swapping in a non-uniform sampler shows the same mutation change class.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ packs a hypothesis into a uint64_t mask, so evaluating a conjunction is (x & mask) == mask and a parity is std::popcount(x & mask) & 1. Performance is a tally over inputs sampled with std::mt19937, and mutations are single bit flips of the mask. A loop that sorts neighbours into beneficial and neutral std::vectors and counts generations to reach the target contrasts conjunctions with parity as n grows.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a hypothesis is a list of variable names and a mutation is adjoin or remove on that list, so the neighbourhood is one mapcar over the variables. Performance is a higher-order function (performance h f sampler) that averages the product of two predicates' signs; selection is a cond that prefers the beneficial list and falls back to the neutral one. Passing another sampler closure changes the distribution, not the evolver.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-two-gate-guardrail",
      description: "Both borrow learning theory to say what an adapting system can safely or feasibly reach: the guardrail bounds self-modification by PAC learnability, while evolvability restricts the learner to aggregate fitness feedback on mutations.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-selection-as-large-deviation-conditioning",
      description: "Both analyse mutation followed by selection: that concept describes the population's dynamics in the large-population limit, while evolvability asks which target functions the same loop can reach with feasible resources.",
    },
    {
      type: "analogy",
      targetId: "math-smoothing-coverage-optimality-trade-off",
      description: "Evolutionary search recast as descent on a smoothed objective and evolvability's mutate-and-select loop are two formal readings of the same sampling-based search; evolvability adds a classification of which targets give that search any signal.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-two-time-scale-population-selection",
      description: "Both treat selection and mutation as an optimisation procedure over a population; that concept reduces it to a replicator-mutator equation on hyperparameters, while evolvability classifies which function classes such a procedure can learn.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-overfitness-evolved-complexity-matching",
      description: "Evolvability as constrained learning finds neutral mutations essential for escaping fitness plateaus and evolvability able to depend strongly on the input distribution; overfitness evolved complexity matching equates replicator selection with Bayes' rule, so an Occam penalty selects against flexibility the environment leaves unused.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-pivotal-vote-credit-assignment",
      description: "Evolvability as constrained learning gives selection only aggregate performance and confirms parity is not evolvable; pivotal vote credit assignment rewards members only when pivotal at every layer of a majority hierarchy, letting peer imitation solve non-linear decision tasks.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
