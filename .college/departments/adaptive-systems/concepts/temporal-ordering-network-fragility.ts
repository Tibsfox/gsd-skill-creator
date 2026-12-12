/**
 * Temporal Ordering Network Fragility -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2604.07347 (2026).
 *
 * @module departments/adaptive-systems/concepts/temporal-ordering-network-fragility
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 110 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const temporalOrderingNetworkFragility: RosettaConcept = {
  id: "adaptive-systems-temporal-ordering-network-fragility",
  name: "Temporal Ordering Network Fragility",
  domain: 'adaptive-systems',
  description:
    "In a mutualistic dependency network, such as plants and their pollinators, a species persists only while partners it relies on are present, and losses spread: when one species disappears, partners that depended on it can follow in secondary extinctions. When interactions happen at different times in a season, a species needs support at each stage of its own active period, so the ordering of interactions creates bottlenecks that a time-aggregated network, which pools every interaction into one graph, hides. Clegg and Gross (arXiv 2604.07347, 2026) build a structural plant-pollinator model with seasonal turnover and analyse it with percolation methods, deriving simple analytical solutions that link network structure to emergent community diversity. Temporal structure organises diversity into distinct ecological phases, with the potential for alternative high- and low-diversity states and bistable regimes, and decides whether transitions are gradual shifts or abrupt, catastrophic collapses; it reduces robustness, creating bottlenecks that inhibit species persistence and increase susceptibility to secondary extinctions. Distinct from optimal temporal aggregation scale, which chooses the window for pooling events into a network, this concept shows what the ordering of interactions does to robustness and to the kind of collapse.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores each interaction as a networkx edge with a weeks attribute and builds two views: the season-aggregated graph and one subgraph per week. A removal loop deletes a plant, then repeatedly drops any species lacking a surviving partner in some week of its own season, counting secondary extinctions; the same loop on the aggregated graph, where one partner overall suffices, shows how much robustness pooling overstates.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps each species' activity as a std::bitset<52> of weeks and its partners in a std::vector<int>. A species survives when the OR of its surviving partners' bitsets covers every week it is active, one mask test per check. A queue-driven cascade after each removal counts secondary extinctions, and a sweep over the fraction removed shows whether persistence declines smoothly or jumps.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a species is a plist such as (:name bee :weeks (3 4 5) :partners (clover vetch)). A predicate uses every over the species' weeks and some over its surviving partners to demand a partner active in each week, and a recursive cascade removes the failures and re-tests until the list stops shrinking; swapping in a predicate that needs one partner overall exposes the bottleneck.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-optimal-temporal-aggregation-scale",
      description: "Optimal temporal aggregation scale chooses the window over which timestamped events are pooled into a graph; temporal ordering network fragility shows that pooling a season's interactions hides ordering bottlenecks that lower robustness and decide whether collapse is gradual or abrupt.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-mean-field-phase-transition-order",
      description: "Mean-field phase transition order concerns whether ordered states appear continuously or with a jump; plant-pollinator diversity shows the same split, with temporal structure deciding between gradual shifts and abrupt, catastrophic collapse of the community.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Both get alternative stable states from a self-reinforcing loop: outsourcing erodes the competence that sustains independence, while in a mutualistic network each lost species removes support others need, so high- and low-diversity states coexist.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dormancy-temporal-refuge-coexistence",
      description: "In both, timing decides persistence, in opposite directions: a dormant store carries types across time and rescues coexistence, while seasonal turnover makes each species find partners within its own active period, creating bottlenecks that cut persistence.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
