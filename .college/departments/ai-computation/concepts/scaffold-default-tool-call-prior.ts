/**
 * Scaffold Default Tool-Call Prior -- ai-computation concept (October-2026 arXiv, Representation Probing wing).
 *
 * Source: arXiv:2610.09624 (2026).
 *
 * @module departments/ai-computation/concepts/scaffold-default-tool-call-prior
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 69 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const scaffoldDefaultToolCallPrior: RosettaConcept = {
  id: "ai-computation-scaffold-default-tool-call-prior",
  name: "Scaffold Default Tool-Call Prior",
  domain: 'ai-computation',
  description:
    "Whether an agentic model calls a tool or responds directly can be decided by default plus suppression: the scaffold (role instructions, tool schemas, format templates) establishes a tool-call prior, analysis verbs suppress it, and execution verbs largely leave it intact. The study (arXiv 2610.09624, 2026) converts agentic prompts into minimal contrastive pairs in which a single request verb flips the decision (write versus discuss), using 500 paired prompts across Python, Java, and C++ (300 for mechanistic analysis, 200 held out). It traces the decision to a vector, μ_Δ, reported as causally necessary and sufficient and generalizing to native multi-turn τ²-Bench trajectories and verb-free requests. Transcoder decomposition attributes the suppression to features signaling that tool use is unnecessary; scaffold-reading attention heads and MLP features read out the state, the same mechanism recurring across seven models from the Qwen, Mistral, and Granite families. Distinct from the knowing-doing gap, which shows tool necessity is encoded in hidden states while the emitted action diverges: this states how the decision is formed. Implication for operating LLMs: read an unnecessary tool call as a scaffold-set prior the request did not suppress.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-knowing-doing-gap",
      description: "The knowing-doing gap establishes that hidden states encode whether a tool is needed while the action diverges; this adds how the call decision is formed, a scaffold-set prior that analysis verbs suppress.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-attention-readout-gap",
      description: "The readout gap separates where a model attends from which tool call it emits; this concept covers the call-or-answer decision and names what reads it out, scaffold-reading attention heads and MLP features.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-feature-use-versus-steering",
      description: "The vector is reported as causally necessary and sufficient, but the abstract does not report whether the interventions stay at natural-range values, so the claim is read under the use-versus-steering contract.",
    },
    {
      type: "cross-reference",
      targetId: "agent-constraint-induced-tool-suppression",
      description: "Both end with a tool call not being made, by unrelated routes: a decode-time grammar mask that forbids tokens there, internal features through which analysis verbs suppress a scaffold-set prior here.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
