/**
 * Underspecification Semantic Collapse -- agent-systems concept (July-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2607.01953 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/underspecification-semantic-collapse
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 154 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const underspecificationSemanticCollapse: RosettaConcept = {
  id: "agent-underspecification-semantic-collapse",
  name: "Underspecification Semantic Collapse",
  domain: 'agent-systems',
  description:
    "An underspecified task description does not reliably show up as disagreement among a model's samples: asked multiple times, an LLM frequently collapses onto a single incorrect interpretation and consistently generates coherent but behaviorally misaligned code. The study naming this detrimental semantic collapse (arXiv 2607.01953, 2026) challenges the common assumption that ambiguous, incomplete, or contradictory task descriptions yield multiple semantically distinct implementations. The failure affects over 10% of tasks in MBPP, 3% in HumanEval, and 32% of LiveCodeBench, all benchmarks assumed to be well-specified, and deliberately injecting underspecification issues into the benchmark prompts raises the rate to over 5 times. This exposes a blind spot in disambiguation and correctness estimation techniques that rely on incoherence as a proxy for prompt underspecification. Distinct from goal-state inference, which names wrong-goal execution under an underspecified request and answers it by enumerating candidate goals: this adds that the model's own samples can agree on one wrong reading, so agreement is not evidence of an adequate specification. Implication for building agent systems: never key a clarification trigger or a correctness estimate on sample disagreement alone; probe for alternative interpretations explicitly.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-goal-state-inference",
      description: "Goal-state inference enumerates the candidate goals an underspecified request could mean; semantic collapse shows why that enumeration must be explicit, since repeated sampling tends to return one wrong reading instead of the alternatives.",
    },
    {
      type: "cross-reference",
      targetId: "agent-execution-grounded-selection",
      description: "Execution-grounded selection picks among candidates by clustering them on behavioural fingerprint; semantic collapse bounds that rule, because candidates sampled from an underspecified prompt can form one coherent cluster around a wrong interpretation.",
    },
    {
      type: "cross-reference",
      targetId: "agent-code-uncertainty-axes",
      description: "Bounds code uncertainty estimation that reads functional consistency across samples as confidence: when samples collapse onto one misaligned interpretation, high behavioural consistency coexists with code that misses the user's intent.",
    },
    {
      type: "cross-reference",
      targetId: "agent-reproduction-path-underspecification",
      description: "Semantic collapse warns that agreement among a model's samples is not evidence of an adequate specification and calls for probing alternative interpretations explicitly; reproduction-path underspecification found ambiguity blocking a uniquely specified reproduction path in eleven of thirteen Nature astronomy papers.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
