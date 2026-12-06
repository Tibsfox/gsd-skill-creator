/**
 * Tool-Mediated Harm Decision Gap -- ai-computation concept (September-2026 arXiv, Alignment & Goal Stability wing).
 *
 * Source: arXiv:2609.35117, arXiv:2609.33039 (2026).
 *
 * @module departments/ai-computation/concepts/tool-mediated-harm-decision-gap
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 65 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const toolMediatedHarmDecisionGap: RosettaConcept = {
  id: "ai-computation-tool-mediated-harm-decision-gap",
  name: "Tool-Mediated Harm Decision Gap",
  domain: 'ai-computation',
  description:
    "Tool mediation changes how a model's knowledge of harm becomes a decision, not whether it has that knowledge. Harmful tool-mediated interactions are less likely to be refused than conversational ones, yet across open-weight models (arXiv 2609.35117, 2026) harmfulness stays strongly encoded and transfers between input modes. What shifts is the conversion: tool-mediated inputs stay permissive until harmfulness crosses a substantially higher effective refusal threshold, and weakening the refusal computation disrupts tool-mediated refusal at lower intervention strengths than conversational refusal. Open-source guard models show the same split (arXiv 2609.33039, 2026): harmful content and unsafe tool use are linearly readable internally, yet they predict no better than chance on pairs differing only in the called tool's schema. TACIT, a readout of a frozen backbone's internal states, raises mean macro-F1 from 62.3 for the strongest open guard to 80.7 with a linear probe, and refined readouts reach 86.2. Distinct from the knowing-doing gap, where hidden states encode tool necessity but the emitted action diverges: this is the safety counterpart, with interaction mode as the variable. Implication for operating LLMs: repeat safety evaluations in tool-mediated form and read trajectory safety from internal states.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-knowing-doing-gap",
      description: "Both find a latent judgment the output fails to follow: tool necessity encoded but not acted on there, harmfulness encoded but converted into refusal only past a higher threshold under tool mediation here.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-cold-start-safety-gap",
      description: "Both show agent safety is not a constant of the model: the cold-start gap varies it with session depth, this concept with whether a request arrives conversationally or through a tool.",
    },
    {
      type: "cross-reference",
      targetId: "agent-action-authority-alignment",
      description: "Action-authority alignment locates agentic harm in the action taken, not the text emitted; the decision gap gives representation-level evidence that refusal protects tool-mediated actions less robustly than conversation.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-recall-controlled-abort-cascade",
      description: "Both read a decision signal from hidden states with linear probes instead of from generated output: predicted episode failure for early abort there, trajectory-level harm for guarding here.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-refusal-criterion-versus-discriminability",
      description: "In the tool-mediated harm decision gap harmfulness stays strongly encoded while tool-mediated inputs meet a higher effective refusal threshold, much as refusal criterion versus discriminability finds system prompts primarily shifting willingness to refuse, with smaller effects on discriminability.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
