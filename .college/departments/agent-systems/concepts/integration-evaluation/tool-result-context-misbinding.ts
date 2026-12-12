/**
 * Tool Result Context Misbinding -- agent-systems concept (October-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2610.16333 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/tool-result-context-misbinding
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 231 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const toolResultContextMisbinding: RosettaConcept = {
  id: "agent-tool-result-context-misbinding",
  name: "Tool Result Context Misbinding",
  domain: 'agent-systems',
  description:
    "A tool result is an execution artifact that must remain associated with the context that produced it: as results persist across caches, recovery mechanisms, and shared runtime state, this association can break, so a real and unmodified result is consumed in an incompatible execution context and leads to an unsafe action. ReplayBench (arXiv 2610.16333, 2026) studies this tool-result misbinding through controlled replay across 19 agent scenarios, 4 failure properties, and 3 replay mechanisms. Across eight LLMs and three agent frameworks it finds widespread replay-induced failures, with a mean Final-State Error Rate of 0.649 under cross-task replay; stage-wise analysis localizes them to model-side action generation, and susceptibility remains high under result staleness and implicit environment changes. Runtime validity mechanisms eliminate final-state errors in the evaluated settings while preserving legitimate recovery. Distinct from entity binding failure, which covers a well-formed call acting on the wrong real-world entity: this adds the result side, a real result replayed into a context it was not produced for. Implication for building agent systems: bind each tool result to its producing context and check that binding at runtime before acting on it.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-entity-binding-failure",
      description: "Entity binding failure is a correct tool and well-formed arguments acting on the wrong real-world entity; misbinding is the same association failure on the result side, a real result consumed in the wrong execution context.",
    },
    {
      type: "cross-reference",
      targetId: "agent-semantic-tool-transactions",
      description: "Semantic tool transactions give a multi-step workflow a task-scoped boundary for commit, rollback, recovery and audit; misbinding shows that results persisting across recovery also need an explicit tie to their producing context.",
    },
    {
      type: "analogy",
      targetId: "agent-memory-validity-gate",
      description: "The validity gate catches a retrieved fact that a later turn overturned before it is used; a runtime validity check asks the parallel question of a persisted tool result, whether it belongs to the current execution context.",
    },
    {
      type: "analogy",
      targetId: "agent-action-outcome-binding-gap",
      description: "In tool result context misbinding a persisted result reaches an incompatible context, and runtime validity mechanisms eliminated final-state errors in evaluated settings; in the action-outcome binding gap agents seem not to tie observations reliably to causing actions, and outcome labelling improves task success.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
