/**
 * Dormancy Temporal Refuge Coexistence -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2608.17179 (2026).
 *
 * @module departments/adaptive-systems/concepts/dormancy-temporal-refuge-coexistence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 94 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const dormancyTemporalRefugeCoexistence: RosettaConcept = {
  id: "adaptive-systems-dormancy-temporal-refuge-coexistence",
  name: "Dormancy Temporal Refuge Coexistence",
  domain: 'adaptive-systems',
  description:
    "In a finite, well-mixed population, competition that preserves diversity can still lose it to chance. Under non-transitive, rock-paper-scissors competition no type dominates, but random sampling of offspring lets frequencies drift until one type is lost, and the broken cycle then tends to fixation. A refuge interrupts this: in space, patches shelter a locally rare type. Dormancy can do the same in time. With a seed bank, where offspring may inherit their type from parents sampled across several past generations, a type missing from the active population can return, so the store feeds lost types back into the dynamics. The paper (arXiv 2608.17179, 2026) introduces a discrete-time Wright-Fisher model combining generalized seed-banks with frequency-dependent interactions and proves a multidimensional diffusion limit under weak or moderate selection; in non-transitive systems dormancy stabilizes trajectories that would otherwise collapse through stochastic extinction, extends fixation times, and sustains coexistence, effects that cannot be explained solely by an increase in effective population size. Distinct from community stability regime inference, which reads a community's stability regime under a fluctuating environment with no store of past types, this concept adds temporal memory that reintroduces lost types.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python runs a seed-bank Wright-Fisher model as a NumPy loop: a collections.deque holds the last m generations' type-count vectors, and each generation draws N offspring with numpy.random.Generator.choice, first picking the past generation a parent comes from and then its type, weighted by rock-paper-scissors payoffs. Thousands of replicates with and without the store estimate how much dormancy stretches the mean time to fixation.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the seed bank as a std::deque of per-generation count arrays, each a std::array of three ints, capped at m entries: push the new counts, pop the oldest. std::discrete_distribution draws the generation an offspring's parent comes from and then its type, with fitness read from a 3 by 3 payoff matrix, and std::mt19937_64 drives replicate runs that record the generation at which only one type remains.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Lisp holds the seed bank as a list of past frequency triples, consing each new generation onto the front and trimming with subseq to length m. A parent-sampling function picks a generation with random and then a type weighted by payoff; a recursive run returns the generation at which only one type remains, and mapcar over random seeds collects fixation times with and without the store for comparison.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-community-stability-regime-inference",
      description: "Community stability regime inference reads a many-species community's stability regime from abundance time series under a fluctuating environment, with no store of past types; dormancy adds a seed bank whose memory reintroduces lost types and stabilizes coexistence.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-oscillatory-evolutionarily-stable-state",
      description: "Both concern populations whose type frequencies cycle: an oscillatory ESS is a deterministic stable limit cycle of replicator dynamics that rare mutants cannot invade, while dormancy keeps a stochastic rock-paper-scissors cycle from ending when drift removes a type.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-growth-extinction-hedging-tradeoff",
      description: "Both ask how lineages survive fluctuations: growth-extinction hedging trades average growth rate against extinction risk in a randomly switching environment, while dormancy shelters types from interaction-driven fluctuations and so extends the time to fixation.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-reinforcement-forgetting-retention-boundary",
      description: "Both treat persistence as a balance inside a store: the retention boundary sets which memory traces outlast decay, and in a seed bank how far back parents can be drawn sets how long a lost type remains recoverable.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
