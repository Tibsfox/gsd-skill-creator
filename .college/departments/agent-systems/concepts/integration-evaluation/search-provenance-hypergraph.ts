/**
 * Search Provenance Hypergraph -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Integration & Evaluation wing).
 *
 * Source: arXiv:2612.05687 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/search-provenance-hypergraph
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 302 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const searchProvenanceHypergraph: RosettaConcept = {
  id: "agent-search-provenance-hypergraph",
  name: "Search Provenance Hypergraph",
  domain: 'agent-systems',
  description:
    "An automated discovery search should be diagnosed from its trace and not only from the score of its best artifact, which reveals little about pathologies in the search. The provenance hypergraph (arXiv 2612.05687, 2026) is a system-agnostic abstraction of such a trace: each node is a generated solution, and each directed hyperedge points from a set of prior solutions to the new solution they could have influenced. Detectors on it locate and count redundant rediscovery (RR), an exploration failure, and poorly grounded next steps (PGNS), an exploitation failure. On the Erdős minimum overlap problem, the detector readings helped design a memory intervention that reaches the baseline's final score with 28% fewer solutions on the mean curve of three runs, and diagnose a second intervention that failed. Distinct from the run dependency graph, which models one agent run as step nodes to localize its failure, this links a population of candidate solutions by influence and counts pathologies on which the best score reveals little. Implication for building agent systems: record which prior candidates could have fed each new one, and count rediscovery and poorly grounded steps before changing the search.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-run-dependency-graph",
      description: "Both read a trace as a graph: the run dependency graph links the steps of one agent run to localize its failure, while the provenance hypergraph links candidate solutions across a search to count its pathologies.",
    },
    {
      type: "cross-reference",
      targetId: "agent-integrate-not-select-self-improvement",
      description: "Integrate-not-select advances a self-improving lineage by integrating mechanisms rather than selecting one evaluated child; the provenance hypergraph can represent such many-parent influence, with hyperedges from sets of prior solutions to each new one.",
    },
    {
      type: "cross-reference",
      targetId: "agent-test-time-scaling-inflection-point",
      description: "The inflection point reads a session's compute-to-quality curve to decide when to stop; the provenance hypergraph reads the search trace beneath such a curve, locating redundant rediscovery and poorly grounded steps on which the score reveals little.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
