/**
 * Trace Corpus Behavior Automaton -- agent-systems concept (August-2026 arXiv scan, Integration & Evaluation wing).
 *
 * Source: arXiv:2608.23670, arXiv:2608.14352 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/trace-corpus-behavior-automaton
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 183 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const traceCorpusBehaviorAutomaton: RosettaConcept = {
  id: "agent-trace-corpus-behavior-automaton",
  name: "Trace Corpus Behavior Automaton",
  domain: 'agent-systems',
  description:
    "Agent behavior has structure visible only across runs: collapsing an entire trace corpus into one compact finite-state machine recovers the cross-run topology linking next-step prediction and failure prediction. Automata from Agent Traces (arXiv 2608.23670, 2026) builds such FSMs on twelve public datasets: they are compact (7-43 states), replay held-out data at >=0.997 fitness with near-identical topology across splits, and build in milliseconds. FSM-state context outperforms Agent Workflow Memory for next-step prediction on every ground-truth-matched dataset, per-state behavioral features reach held-out AUROC up to 0.94 for failure prediction, and an online monitor ranks failing runs above passing ones from a partial trace, triggering early stopping well before completion. ATLAS (arXiv 2608.14352, 2026) likewise infers finite-state models by automata learning, exposing a penetration-testing agent's strategies across 12 vulnerable machines. Distinct from the run dependency graph, which models one run as a graph to predict and localize its failure: this learns one state machine from the whole corpus. Implication for building agent systems: mine the harness's traces into an automaton and monitor live runs against it, since topology appears shaped more by the harness than by the LLM.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-run-dependency-graph",
      description: "The dependency graph represents a single run as a graph over its step nodes; the behavior automaton is learned from the whole trace corpus, so one explains a run and the other the population of runs.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-recall-controlled-abort-cascade",
      description: "Both stop doomed episodes before completion: the abort cascade predicts failure from hidden states, while the automaton's online monitor ranks failing runs above passing ones from a partial trace, on a structural substrate the paper calls model-agnostic.",
    },
    {
      type: "analogy",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "Both concern a runtime monitor judging a run from a finite prefix: the LTL semantics yields a multi-valued verdict against a stated property, while the automaton monitor scores a partial trace against learned topology.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
