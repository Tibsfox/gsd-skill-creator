/**
 * Multi-Hop Relay Resilient Consensus -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2511.19327 (2025).
 *
 * @module departments/adaptive-systems/concepts/multi-hop-relay-resilient-consensus
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 38 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const multiHopRelayResilientConsensus: RosettaConcept = {
  id: "adaptive-systems-multi-hop-relay-resilient-consensus",
  name: "Multi-Hop Relay Resilient Consensus",
  domain: 'adaptive-systems',
  description:
    "Resilient consensus lets the normal agents of a network agree, or follow a leader, while some neighbours send false values. Under the mean subsequence reduced (MSR) rule each agent sorts what it receives, discards the largest values above its own and the smallest below it, up to a tolerated count f on each side, and averages the rest, so any value that survives is bracketed by honest ones. The guarantee is structural: the rule succeeds only when, of any two disjoint groups of agents, one has a member with enough independent links from outside it; otherwise honest but thinly connected information is discarded along with the lies. Yuan and Ishii (arXiv 2511.19327, 2025) study followers with first-order or second-order dynamics tracking a time-varying leader while agents relay messages over multiple hops. They derive a necessary and sufficient graph condition for their algorithms to succeed, tighter than the sufficient conditions in the literature even without relays, report tracking error bounds smaller than that of the existing method, and obtain more relaxed graph requirements with multi-hop relays. Distinct from trust-weighted Bregman consensus, which averages estimates among honest agents with unequal trust; this adds adversarial neighbours, the discard-extremes rule and an exact graph condition that relaying relaxes.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the rule is a few lines of NumPy: for agent i gather neighbour values, np.sort them, drop up to f entries above x[i] from the top and up to f below it from the bottom, then average the rest with x[i]. Looping this over a networkx.DiGraph while a leader node follows r(t) and an adversary node broadcasts arbitrary values lets a short script plot the followers' tracking error as edges are removed.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps each agent's inbox as a std::vector<double>, orders it with std::sort, erases at most f values greater than the agent's own and at most f smaller, then applies std::accumulate to the remainder. With the graph in adjacency lists and relayed messages stored as structs carrying a value and the path it travelled, a small simulator steps first-order or second-order followers and reports the maximum tracking error.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a message is a pair (value . path), so relaying is consing the sender onto the path and filtering is list surgery: (sort inbox #'< :key #'car), then remove the f extreme entries on each side of the agent's own value, then (/ (reduce #'+ kept :key #'car) (length kept)). A recursive function over subsets of nodes can test a small graph by checking that one of every two disjoint groups has a member with enough outside neighbours.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-trust-weighted-bregman-consensus",
      description: "Trust-weighted Bregman consensus supplies the averaging iteration among honest agents; resilient consensus keeps that iteration but first deletes extreme received values, so agreement must survive neighbours who lie.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-cross-inhibition-collective-decision",
      description: "Both show that the local update rule, not the agents' individual accuracy, decides whether a decentralized group withstands unreliable members: there the opinion-change rule, here the rule for discarding extreme values.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-decentralized-marl-stationarity-limit",
      description: "Both ask what agents can achieve from information within a few hops: that concept bounds what k-hop policy updates can reach, while here extending message reach by relays relaxes the graph requirement for agreement.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-internal-model-principle-observers",
      description: "A follower that only averages received values lags a moving leader by a bounded error, which is the internal model principle seen from below: exact tracking would need a copy of the leader's dynamics.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
