/**
 * Temporal Ordering Network Fragility try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/temporal-ordering-network-fragility
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const temporalOrderingNetworkFragilitySession: TrySessionDefinition = {
  id: "adaptive-systems-temporal-ordering-network-fragility-first-steps",
  title: "Temporal Ordering Network Fragility: Partners Must Show Up on Time",
  description:
    "Working from a three-node contact sequence to a toy mutualistic feedback map, you see why a pooled network overstates robustness and how, in the toy, timing can turn a gradual decline into bistability and abrupt collapse, the kinds of behaviour the cited paper derives with percolation methods.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Three nodes interact: A meets B at time 2 and B meets C at time 1. Draw the time-aggregated graph, then list which nodes can pass something to which along time-respecting paths, where each contact must come after the previous one.",
      expectedOutcome:
        "The aggregated graph is the path A-B-C and looks connected both ways. Along time-respecting paths C reaches B at time 1 and then A at time 2, but A reaches only B: its contact with B comes after the B-C contact. Pooling the contacts invented a route from A to C that time order forbids.",
      hint: "Follow A forward in time: after time 2 there are no more contacts to use.",
      conceptsExplored: ["adaptive-systems-temporal-ordering-network-fragility","adaptive-systems-optimal-temporal-aggregation-scale"],
    },
    {
      instruction:
        "A pollinator Q is active in two windows of the season and needs a flowering partner in each. Plant P1 flowers only in window 1 and plant P2 only in window 2. Each plant survives a bad year independently with probability 0.8. Compute Q's survival probability if it only needs one partner overall, as the aggregated graph suggests, and if it needs a partner in each window.",
      expectedOutcome:
        "Needing one partner overall gives 1 - 0.2 x 0.2 = 0.96. Needing a partner in each window gives 0.8 x 0.8 = 0.64. The aggregated graph gives Q two partners and redundancy, but in time each partner is a single point of failure: losing either plant starves Q in one window.",
      hint: "Aggregated: Q fails only if both plants fail. Temporal: Q fails if either plant fails.",
      conceptsExplored: ["adaptive-systems-temporal-ordering-network-fragility"],
    },
    {
      instruction:
        "Give Q four partners, two flowering in each window, with the same survival probability 0.8. Recompute both survival probabilities and write the general temporal rule as a product over windows.",
      expectedOutcome:
        "Aggregated: 1 - 0.2^4 = 0.9984. Temporal: (1 - 0.2^2)^2 = 0.96^2 = 0.9216. In general survival is the product over windows of (1 - 0.2^k), where k is the number of partners active in that window, so the window with fewest partners is the bottleneck and dominates the risk.",
      hint: "Within a window, Q needs at least one of the k partners there; across windows, all windows must be covered.",
      conceptsExplored: ["adaptive-systems-temporal-ordering-network-fragility"],
    },
    {
      instruction:
        "Close the mutualistic loop in a toy map, not the paper's model. Let x be the fraction of species persisting and r the fraction that would persist given partners. With four partners each, the pooled rule is x' = r(1 - (1 - x)^4) and the temporal rule is x' = r(1 - (1 - x)^2)^2. At r = 0.9 find the fixed points of each map and iterate the temporal map from x = 0.3 and from x = 0.6.",
      expectedOutcome:
        "The pooled map has a single positive fixed point near 0.90, reached from any positive start. The temporal map has three: 0 (stable, since its slope there is 0), about 0.48 (unstable) and about 0.87 (stable). Starting at 0.3 it collapses to 0; starting at 0.6 it settles near 0.87: two alternative states, high and low diversity, with a threshold between them.",
      hint: "Positive fixed points of the temporal map solve 1 = r x (2 - x)^2, so at r = 0.9 you need x (2 - x)^2 = 1/0.9, about 1.11.",
      conceptsExplored: ["adaptive-systems-temporal-ordering-network-fragility","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Now lower r and track the high state of each map. Find where the pooled map's positive state reaches zero, and where the temporal map's upper state disappears and at what x.",
      expectedOutcome:
        "The pooled map's slope at 0 is 4r, so its positive state shrinks continuously (about 0.80 at r = 0.8, 0.12 at r = 0.3) and reaches zero at r = 0.25: a gradual decline. The temporal map's upper state exists only while r x (2 - x)^2 can reach 1; x(2 - x)^2 peaks at x = 2/3 with value 32/27, so the state vanishes at r = 27/32, about 0.844, while still at x = 2/3, and the system drops to 0: an abrupt collapse.",
      hint: "Differentiate x(2 - x)^2 to get (2 - x)(2 - 3x), which vanishes at x = 2/3.",
      conceptsExplored: ["adaptive-systems-temporal-ordering-network-fragility","adaptive-systems-mean-field-phase-transition-order"],
    },
    {
      instruction:
        "Connect the toy to the cited paper (arXiv 2604.07347), which builds a structural plant-pollinator model with seasonal turnover and analyses it with percolation methods. State what it finds about phases, transitions and robustness, and say how this differs from choosing an aggregation window.",
      expectedOutcome:
        "Temporal structure organises community diversity into distinct ecological phases with the potential for alternative high- and low-diversity states and bistable regimes, determines whether transitions are gradual shifts or abrupt, catastrophic collapses, and reduces robustness by creating bottlenecks that inhibit species persistence and increase susceptibility to secondary extinctions. Choosing an aggregation window only sets how events are pooled; the ordering of interactions is what creates the bottlenecks.",
      hint: "Your toy reproduced the three qualitative claims; the paper derives analytical solutions linking network structure to emergent diversity.",
      conceptsExplored: ["adaptive-systems-temporal-ordering-network-fragility","adaptive-systems-optimal-temporal-aggregation-scale"],
    },
  ],
};
