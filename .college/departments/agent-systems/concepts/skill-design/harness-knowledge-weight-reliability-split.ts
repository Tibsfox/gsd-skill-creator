/**
 * Harness Knowledge Weight Reliability Split -- agent-systems concept (November-2026 arXiv, Skill Design wing).
 *
 * Source: arXiv:2611.15268 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/harness-knowledge-weight-reliability-split
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 269 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const harnessKnowledgeWeightReliabilitySplit: RosettaConcept = {
  id: "agent-harness-knowledge-weight-reliability-split",
  name: "Harness Knowledge Weight Reliability Split",
  domain: 'agent-systems',
  description:
    "An agent's self-improvement divides between two carriers: rules written into harness-side skills supply knowledge, and trained weights supply reliability. A teacher-free co-evolution study (arXiv 2611.15268, 2026) starts from a Gemma 4 12B agent that reads its domain policy from on-demand skills. Each round the base model diagnoses failed conversations and writes gated rules into the skills, then reinforcement learning (GRPO) trains a LoRA adapter. On the retail and airline domains of τ^2-bench, without training or selecting on official tasks, the agent after two rounds improves on its starting point by 12.5 and 19.5 pass^1 points and by 18.4 and 22.0 pass^4 points. A 2x2 ablation shows that the rules rescue tasks the agent never solved and carry policy knowledge that RL with the rules in context does not internalize, whereas the trained weights make solved tasks reliable. Distinct from experience internalization collapse, which says to keep raw experience external and internalize distilled principles: this adds what each carrier contributes, measured on one model in two domains. Implication for building agent systems: keep the rules in the harness after training, and track single-pass and repeated-pass success separately.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-experience-internalization-collapse",
      description: "Internalization collapse concerns which experience may safely be baked into weights; this split says what each carrier is for, with rules making new tasks solvable and training making solved tasks pass consistently.",
    },
    {
      type: "cross-reference",
      targetId: "agent-verified-memory-release",
      description: "Verified memory release lets an external record leave retrieval only once the updated model matches without it; here RL with the rules in context does not internalize their policy knowledge, so the rules stay.",
    },
    {
      type: "cross-reference",
      targetId: "agent-held-out-evolution-gate",
      description: "Both admit a self-written artifact only after a test: the held-out gate commits a self-evolved candidate only if it does not regress on a disjoint held-out split, and here a rule survives only if it passes code checks, counterexample self-review, a paired retest and a noise-calibrated validation gate.",
    },
    {
      type: "cross-reference",
      targetId: "agent-elicitation-vs-expansion",
      description: "The split advises keeping harness rules after training and tracking single-pass and repeated-pass success separately; elicitation versus expansion adds that pass@1 alone cannot tell whether a gain means more reliable success on reachable tasks or newly reachable ones.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
