/**
 * Epistemic Working Memory -- agent-systems concept (July-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2607.12267 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/epistemic-working-memory
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 152 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const epistemicWorkingMemory: RosettaConcept = {
  id: "agent-epistemic-working-memory",
  name: "Epistemic Working Memory",
  domain: 'agent-systems',
  description:
    "An agent's investigative state — what it has confirmed, what it suspects, and what it still needs — should be an explicit structure it maintains and acts on, not left implicit in a growing context window where later retrievals bury early discoveries. SLEUTH (arXiv 2607.12267, 2026) keeps an epistemic working memory of Confirmed Facts grounded to sources, Active Hypotheses ranked by evidence, and Open Questions that drive the next action. Across five multi-hop benchmarks and five baselines its advantage grows with difficulty, from +5 points on HotpotQA to +11 on 4-hop chains, surpassing Reflexion without multiple episodes. A lightweight commitment trigger fixes agents that find the answer but fail to commit, but only when structured state exists; the identical trigger on an unstructured agent yields no improvement. Enforcing protocol adherence on a weaker model recovers up to +19 points on the hardest problems. Distinct from context-resident state, which shows an agent's plan lives only as tokens in the context window: this adds a typed investigative state as the necessary condition for effective commitment. Implication for building agent systems: maintain a facts, hypotheses and open-questions ledger before adding any stop rule.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-context-resident-state",
      description: "Builds on the finding that an agent's plan persists only while its tokens remain in the context window, replacing that implicit state with a maintained structure of source-grounded facts, ranked hypotheses and open questions.",
    },
    {
      type: "cross-reference",
      targetId: "agent-adaptive-retrieval-stopping",
      description: "Both ask when an iterative-retrieval agent should stop and answer; the stopping rule supplies a signal, while epistemic working memory supplies the organized state without which a commitment trigger yields no improvement.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-evidence-centric-reasoning",
      description: "Both make evidence a first-class object instead of transient reasoning text; evidence-centric reasoning persists the evidence used in a chain-of-thought, while this keeps source-grounded facts beside ranked hypotheses and open questions.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
