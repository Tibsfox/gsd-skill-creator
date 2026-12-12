/**
 * Cross-Inhibition Collective Decision -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2509.07561 (2025).
 *
 * @module departments/adaptive-systems/concepts/cross-inhibition-collective-decision
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 36 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const crossInhibitionCollectiveDecision: RosettaConcept = {
  id: "adaptive-systems-cross-inhibition-collective-decision",
  name: "Cross-Inhibition Collective Decision",
  domain: 'adaptive-systems',
  description:
    "A group must agree on the best of n discrete options while each member senses the options unreliably and exchanges opinions only with others it meets. The rule by which an opinion changes decides whether agreement is reached. Under direct-switch, an agent that meets a holder of another opinion adopts it outright; under cross-inhibition, the encounter first sends the agent to an uncommitted state, from which it is recruited afterwards. Asocial biases, influences on opinion that do not come from peers, strain the two rules differently. Zakir, Carletti, Dorigo and Reina (arXiv 2509.07561, 2025) generalise the existing mean-field models by considering asocial biases. They report that swarms using direct-switch reliably select the best option in absence of asocial dynamics, but their performance deteriorates once such biases are introduced, often resulting in decision deadlocks, while cross-inhibition enables faster, more cohesive, accurate, robust, and scalable decisions across a wide range of biased conditions. Distinct from trust-weighted Bregman consensus, where agents average continuous estimates toward one limit; this concept covers discrete choice, where the route by which an opinion changes, through an uncommitted state or not, decides between consensus and deadlock.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python writes the mean-field model as a function returning the rates of change of the committed fractions and passes it to scipy.integrate.solve_ivp. Two functions, one per rule, are integrated from the same near-tied start with the same bias rate, and the final gap between the two largest fractions is printed. A NumPy agent-based version with rng.integers for random encounters checks the mean-field prediction at finite swarm size.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps one enum class Opinion per agent in a std::vector, with Uncommitted as an extra value, and draws encounter pairs from std::mt19937. The update is a nested switch on the two opinions, so changing one case converts direct-switch into cross-inhibition. A std::array of counters tracks how many agents hold each option, and the program reports the time until one counter exceeds a quorum, or a deadlock after a step limit.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp each rule is a function from two opinions to the listener's next opinion: (direct-switch mine theirs) returns theirs, while (cross-inhibit mine theirs) returns theirs when mine is :uncommitted, :uncommitted when both are committed and differ, and mine otherwise. The swarm is a list of symbols, one step is a mapcar over random pairings with the rule passed as an argument, and (count :a swarm) per step gives the trajectory to compare.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-trust-weighted-bregman-consensus",
      description: "Bregman consensus has agents average continuous estimates to a common limit; cross-inhibition treats agreement on one of n discrete options, where averaging is unavailable and the opinion-change rule decides whether a majority forms.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-higher-order-interaction-symmetry-breaking",
      description: "Both address deadlock when a group must commit to one of several options: that concept breaks the symmetry with group-level influence, this one with an uncommitted state that disagreeing agents pass through.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-conformity-induced-ergodicity-breaking",
      description: "Both weigh social influence against an individual, non-social pull on each member: conformity locks a group in above a critical sensitivity, while here asocial biases stall direct switching and cross-inhibition tolerates them.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Both are self-reinforcing loops with more than one stable outcome: in cross-inhibition a growing majority removes its rival's supporters, and in tool reliance outsourcing removes the practice that sustains competence.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-majority-sample-time-tradeoff",
      description: "Cross-inhibition collective decision, via an uncommitted state, stays accurate under asocial biases that often deadlock direct switching; the majority sample-time trade-off prices consensus in samples against rounds, finding h-Majority nearly optimal among symmetric rules that pick a sampled or current opinion.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
