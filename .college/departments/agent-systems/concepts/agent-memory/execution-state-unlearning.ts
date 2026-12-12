/**
 * Execution-State Unlearning -- agent-systems concept (September-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2609.04875 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/execution-state-unlearning
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 201 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const executionStateUnlearning: RosettaConcept = {
  id: "agent-execution-state-unlearning",
  name: "Execution-State Unlearning",
  domain: 'agent-systems',
  description:
    "Forgetting in a stateful agent means the whole runtime must behave as if it had never observed the target; deleting a plaintext memory record leaves derived summaries, pending tool plans and the KV cache intact. Execution-state unlearning (arXiv 2609.04875, 2026) models the runtime as a deterministic transition system and proves that the pre-target prefix is shared with the counterfactual world for free, that the post-target suffix is irreducibly tainted without token-level attribution, and that exact unlearning requires at least T-τ+1 recomputed transitions, where τ is the target's injection step. Provenance-Guided Selective Replay attains this bound with a provenance graph, KV-cache cropping and sanitized replay. In audits, memory deletion leaves leakage unchanged, instruction-based forgetting collapses under elicitation (Leak@probes = 1.00), and source redaction still acts on a revoked preference in 80% of episodes, while selective replay is indistinguishable from a full reset at up to 9x fewer recomputed tokens. Distinct from revoked-skill resurrection, which covers a withdrawn skill rebuilt from residual carriers: this defines forgetting for a running agent's own derived state. Implication for building agent systems: record provenance and checkpoints so a forget request can replay from the injection step.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-revoked-skill-resurrection",
      description: "Both hold that deleting a record does not remove what was derived from it; resurrection concerns a withdrawn skill's residual carriers, while execution-state unlearning concerns a running agent's summaries, pending plans and cache.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-unlearning-suppression-reversal",
      description: "The parameter-level case has the same shape: machine-unlearning methods do not actually erase the targeted knowledge, just as deleting a memory record does not erase the runtime state derived from it.",
    },
    {
      type: "cross-reference",
      targetId: "agent-run-dependency-graph",
      description: "Selective replay needs a provenance graph to locate the injection point; a run dependency graph, which models one run as a graph over its step nodes, is the kind of record that supports that lookup.",
    },
    {
      type: "cross-reference",
      targetId: "agent-support-certificate-memory-repair",
      description: "Execution-state unlearning records provenance so a forget request can replay from the injection step; support certificate memory repair finds material-support provenance reaches 95-100% of stale state while covering only about half of structural descendants at greater depth.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
