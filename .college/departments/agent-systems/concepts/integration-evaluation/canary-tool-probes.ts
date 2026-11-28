/**
 * Canary Tool Probes -- agent-systems concept (August-2026 arXiv scan, Integration & Evaluation wing).
 *
 * Source: arXiv:2608.04719 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/canary-tool-probes
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 185 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const canaryToolProbes: RosettaConcept = {
  id: "agent-canary-tool-probes",
  name: "Canary Tool Probes",
  domain: 'agent-systems',
  description:
    "A wrong-tool outcome shows that tool selection failed, not why; planting diagnostic probe tools in the agent's tool set, each engineered to probe one tool-selection weakness, makes the cause attributable. Canary tools (arXiv 2608.04719, 2026) are planted in a Model Context Protocol (MCP) tool set under a six-type taxonomy (semantic decoys, parameter traps, capability mirages, prerequisite blindness, temporal decoys, granularity traps) that turns a single wrong-tool outcome into a multi-dimensional profile of how a model reasons about tools. Across eight models and 120 tasks under three canary-density conditions and three seeds (8,640 runs), plus a 2,880-run subtlety ablation, the per-task canary susceptibility rate ranges about 36x across models; capability mirages most reliably trap frontier models, softening each canary's give-away phrase leaves frontier susceptibility essentially unchanged, and susceptibility predicts task failure (Spearman rho = -0.34). Distinct from same-capability risk retrieval, which scores a retriever on risky same-capability siblings: this adds deliberately planted, typed probes that yield a per-weakness profile. Implication for building agent systems: seed tool sets with typed canaries to diagnose selection reasoning, and do not assume capability tier alone predicts safety.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-same-capability-risk-retrieval",
      description: "Risk retrieval scores a skill retriever on whether a family-correct result is still unsafe; canary probes instead plant controlled decoys so each wrong selection is attributable to one named reasoning weakness.",
    },
    {
      type: "cross-reference",
      targetId: "agent-least-privilege-tool-selection",
      description: "Least-privilege selection studies one hazard, choosing a higher-privilege tool when a lower-privilege one suffices; canary probes extend measurement to a typed taxonomy of selection weaknesses using planted tools.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-lexical-anchor-probe",
      description: "Both test whether a score reflects reasoning or surface cues: the lexical anchor probe checks reliance on familiar variable names, and the canary subtlety ablation softens give-away phrases to rule out phrase-spotting.",
    },
    {
      type: "cross-reference",
      targetId: "agent-tool-schema-interface-invariance",
      description: "Canary tool probes plant typed diagnostic tools in an agent's tool set so a wrong-tool outcome yields a per-weakness profile, whereas tool schema interface invariance tests whether agents behave consistently across functionally equivalent tool definitions of the same executable action.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
