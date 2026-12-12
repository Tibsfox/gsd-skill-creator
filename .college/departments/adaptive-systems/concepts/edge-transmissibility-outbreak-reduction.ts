/**
 * Edge Transmissibility Outbreak Reduction -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2607.24615 (2026).
 *
 * @module departments/adaptive-systems/concepts/edge-transmissibility-outbreak-reduction
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 75 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const edgeTransmissibilityOutbreakReduction: RosettaConcept = {
  id: "adaptive-systems-edge-transmissibility-outbreak-reduction",
  name: "Edge Transmissibility Outbreak Reduction",
  domain: 'adaptive-systems',
  description:
    "In SIR spreading on a network, an infected node infects a neighbour only if its infection clock fires before its recovery clock, and the probability of winning that race is the edge transmissibility T. With exponential infection at rate β and recovery at rate γ, T = β/(β+γ); with an infectious period of fixed length τ, T = 1 − e^(−βτ). The claim is that T is all the timing that matters: arbitrary infection and recovery time statistics can be incorporated through a single edge transmissibility, yielding an effective Markovian process that reproduces the full outbreak-size statistics (arXiv 2607.24615, 2026). Ami Taitelbaum and Michael Assaf show that for weakly heterogeneous networks the reduction yields a universal well-mixed semiclassical theory governed by the bond-percolation reproductive number, with outbreak statistics across diverse waiting-time distributions and topologies collapsing onto one predictive curve; for highly heterogeneous and empirical networks the effective Markovian dynamics on the network captures the complete distribution, whose right tail sets extreme-outbreak risk. Distinct from optimal temporal aggregation scale, which finds the window at which pooling events gives networks that are locally dynamic yet globally connected, this concept compresses a waiting-time distribution into one per-edge number that predicts outbreak-size tails.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy gives each node one infectious period and each outgoing edge one infection delay from scipy.stats distributions; an edge transmits when its delay is shorter than the period, and T is the frequency of that event. A breadth-first spread over a networkx configuration-model graph, repeated from random seeds and tallied with collections.Counter, gives outbreak-size histograms for two timing laws with equal T to compare.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, std::mt19937_64 with std::gamma_distribution and std::exponential_distribution draws one infectious period per infected node and one infection delay per outgoing edge; the edge transmits when the delay is shorter, and T is the frequency of that event. A queue-based spread over a std::vector<std::vector<int>> adjacency list, tallied in a std::map<int, long>, gives outbreak-size histograms to compare across laws with equal T.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, each waiting-time law is a closure returning one sample, so a node draws one infectious period and each outgoing edge one infection delay; the edge transmits when the delay is shorter, and T is the frequency of that event. A network is an alist from node to neighbour list, a recursive spread function returns the outbreak size from a seed, and repeated calls fill hash tables of sizes for two laws with equal T.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-optimal-temporal-aggregation-scale",
      description: "Both handle heterogeneous timing on networks: optimal temporal aggregation picks the window at which an event stream becomes a graph, while edge transmissibility compresses whole waiting-time distributions into one per-edge probability for spreading.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-non-markovian-timing-fluctuation-statistics",
      description: "That concept shows the shape of gamma-distributed infection and recovery times, not only their mean rate, governs fluctuations; edge transmissibility says how that shape enters network outbreak statistics, through a single per-edge number.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-memory-induced-extreme-event-clustering",
      description: "Both concern rare events in processes with memory: there long-term memory breaks the exponential waiting-time picture of threshold crossings, while here memory in infection and recovery times is absorbed into one transmissibility and an effective Markovian model.",
    },
    {
      type: "cross-reference",
      targetId: "math-hamiltonian-large-deviations-quasipotential",
      description: "Semiclassical theories of rare events in large populations write tail probabilities as decaying exponentially in population size, with an action from a Hamiltonian, the machinery that concept develops; here the theory is governed by the bond-percolation reproductive number.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
