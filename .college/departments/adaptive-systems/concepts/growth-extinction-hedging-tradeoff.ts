/**
 * Growth Extinction Hedging Tradeoff -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2607.27983 (2026).
 *
 * @module departments/adaptive-systems/concepts/growth-extinction-hedging-tradeoff
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 86 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const growthExtinctionHedgingTradeoff: RosettaConcept = {
  id: "adaptive-systems-growth-extinction-hedging-tradeoff",
  name: "Growth Extinction Hedging Tradeoff",
  domain: 'adaptive-systems',
  description:
    "In an environment that switches at random, a lineage can hedge its bets: its inherited strategy sets the probability that each offspring develops each phenotype, so whichever state arrives, some offspring are likely to suit it. Long-run growth follows the time-averaged log of the per-generation multiplier, not its arithmetic mean, so spreading offspring across phenotypes can raise growth while lowering the payoff in the commonest state. Yet a fast-growing strategy can be lost to a run of bad environments. Mendivil-Carboni, Mazo and Dinis (arXiv 2607.27983, 2026) model a population undergoing a birth-death process in a randomly switching environment, confirm that the strategy maximizing the average growth rate generally differs from the one minimizing extinction risk, and show that evolution drives populations toward strategies that balance the two, with population size setting the balance: large populations converge to the growth-maximizing strategy, whereas smaller ones evolve toward more resilient strategies. Their simple heuristic approximation captures these results. Distinct from selection as large-deviation conditioning, which reads selection in a fixed landscape as a tilt whose top eigenvalue is the long-run growth rate, here the environment switches at random, growth and persistence pull apart and population size arbitrates.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python computes the long-run growth Lambda(f) = sum over states s of p_s * log(sum over phenotypes of pi_f(phenotype) * w(phenotype, s)) with numpy on a grid of hedge fractions f and takes the argmax. For extinction, numpy.random.default_rng draws a switching environment and binomial survivor counts each generation for many lineages of starting size N, and the fraction that hit zero estimates extinction risk for each f and N.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ simulates many independent lineages with std::mt19937_64, a std::bernoulli_distribution for the environment state and a std::binomial_distribution for survivors each generation, keeping sizes in a std::vector<long>. Sweeping the hedge fraction f and the starting size N fills a table of growth rate and extinction frequency per strategy, showing the growth maximizer, the extinction minimizer and their gap at each N.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a strategy is a list of phenotype probabilities and the environment a list of (probability . fitness-vector) pairs, so long-run growth is (reduce #'+ (mapcar (lambda (e) (* (car e) (log (dot strategy (cdr e))))) env)). A higher-order (argmax fn candidates) over a list of strategies picks the growth maximizer, and passing a risk function closed over N instead picks the resilient strategy for that population size.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-selection-as-large-deviation-conditioning",
      description: "Large-deviation conditioning reads selection in a fixed landscape as a tilt whose top eigenvalue is the long-run growth rate; with a randomly switching environment growth becomes a time-averaged log multiplier, and extinction risk separates from it.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dangerous-middle-timescale-mismatch",
      description: "Both trade growth against persistence under environmental noise: the dangerous middle finds fitness non-monotonic in a fixed reproductive lag under correlated noise, while hedging trades them through the phenotype distribution, with population size setting the balance.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-overfitness-evolved-complexity-matching",
      description: "When survival requires a phenotype matching the realized environment, a hedging strategy's fitness is the probability it assigned to that environment, the setting in which replicator selection is literally sequential Bayesian updating over strategies.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-risk-sensitive-control-renyi-divergence",
      description: "Risk-sensitive control uses one parameter to set how much a controller fears variance in cost; bet-hedging faces the same mean-versus-fluctuation choice, with population size acting like that parameter in weighting extinction against growth.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
