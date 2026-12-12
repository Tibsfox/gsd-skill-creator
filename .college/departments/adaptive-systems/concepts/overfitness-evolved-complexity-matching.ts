/**
 * Overfitness Evolved Complexity Matching -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2508.03187 (2025).
 *
 * @module departments/adaptive-systems/concepts/overfitness-evolved-complexity-matching
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 84 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const overfitnessEvolvedComplexityMatching: RosettaConcept = {
  id: "adaptive-systems-overfitness-evolved-complexity-matching",
  name: "Overfitness Evolved Complexity Matching",
  domain: 'adaptive-systems',
  description:
    "The discrete-time replicator equation multiplies each type's frequency by its fitness and divides by the mean fitness, which is Bayes' rule in other symbols: types are competing hypotheses, current frequencies are the prior, fitness in the environment just met is the likelihood of that evidence, and mean fitness is the normalizer. Selection is therefore sequential Bayesian updating, and the Occam penalty of Bayesian model comparison carries over: flexible types spread their bets over many ways the environment could go and lose to a simpler type when that flexibility goes unused, while a too-simple type loses when the environment has structure it cannot express. Rappeport and Nitzan (arXiv 2508.03187, 2025) build this framework and read it as organism complexity evolving to match environmental complexity, with too complex or too simple organisms suffering from overfitness and underfitness, respectively; among trends peculiar to evolution, they find that frequently changing environments decrease selected complexity. Distinct from evolvability as constrained learning, which treats evolution as a learner with a restricted interface and asks which function classes it can reach, this concept asks what complexity selection settles on when read as regularized inference.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python checks the replicator-Bayes identity with numpy: hold frequencies in an array p and fitnesses in a table W[type, state], update p = p * W[:, s] / (p @ W[:, s]) along an environment sequence, and compare with a posterior from scipy.stats likelihoods. For the Occam effect, put q on a grid of 1001 points and compare the simple type's weight with the class average of q**k * (1-q)**(n-k), recovering the Bayes factor.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ runs selection over a std::vector<double> of log-weights, adding std::log of each type's fitness every generation and renormalizing with a log-sum-exp so long environment runs do not underflow. Summing subtypes by a complexity label in a std::map<int, double> gives class weights, so a short program prints, generation by generation, which complexity class the population is selecting and how a run of the other state reverses it.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a type is a closure from environment state to fitness and a population is an alist of (type . weight). One generation maps each pair to (cons type (* weight (funcall type state))) and normalizes; folding that step over the state list with reduce yields the posterior. Because multiplication commutes, any permutation of the same states returns the same weights up to rounding: pure selection is blind to order.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-evolvability-as-constrained-learning",
      description: "Both read evolution as a learner: evolvability restricts the learner's interface and asks which function classes selection can reach, while complexity matching maps selection onto Bayesian updating and asks which complexity it settles on.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-selection-as-large-deviation-conditioning",
      description: "Both treat selection as reweighting an ensemble of lineages: large-deviation conditioning reads it as an exponential tilt whose top eigenvalue is long-run growth, while here the reweighting is Bayes' rule with fitness as likelihood.",
    },
    {
      type: "dependency",
      targetId: "data-science-jeffreys-approximate-bayes-factor",
      description: "From equal starting shares, the share ratio between a simple type and a class of flexible types after selection equals the Bayes factor between them, so the Occam penalty a Bayes factor carries becomes selection against unused complexity.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-growth-extinction-hedging-tradeoff",
      description: "When offspring phenotypes are drawn from an inherited distribution and only matching phenotypes survive, fitness equals the probability a type assigned to the realized environment, the bet-hedging setting where replicator selection is literally Bayesian updating.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
