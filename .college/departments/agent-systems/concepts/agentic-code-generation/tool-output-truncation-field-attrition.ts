/**
 * Tool Output Truncation Field Attrition -- agent-systems concept (October-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2610.36114 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/tool-output-truncation-field-attrition
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 228 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const toolOutputTruncationFieldAttrition: RosettaConcept = {
  id: "agent-tool-output-truncation-field-attrition",
  name: "Tool Output Truncation Field Attrition",
  domain: 'agent-systems',
  description:
    "A harness that cuts a serialized structured tool result at a fixed length does not shorten it evenly: it deletes whatever sits near the end, so which fields reach the model depends on position, even with the context window nearly empty. In a fault-diagnosis agent reading Linux kernel traces (arXiv 2610.36114, 2026), across 720 runs the single largest prompt used only 5.75% of the window, yet a third of all tool results (3,827 of 11,189) were cut and every cut result became broken JSON. One field reached the model in only 4.7% of calls; a second, in the same results, in 99.3%. A controlled experiment shows the cost first as extra work: 43% more tool calls, twice the computation, and yield falling from 0.61 to 0.31. Two of seven surveyed frameworks cut tool output the same unsafe way; whether the cut causes an accuracy drop remains open. Distinct from unsignalled tool failure, which covers an agent's handling of an unusable payload arriving as a success: this adds the harness-side mechanism and a per-field measure. Implication for building agent systems: measure per-field delivery of tool output, not window occupancy.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-unsignalled-tool-failure-fabrication",
      description: "Unsignalled tool failure covers what an agent does with a nominally successful but unusable payload; fixed-length slicing is a harness-side source of such payloads, since every cut result became broken JSON.",
    },
    {
      type: "cross-reference",
      targetId: "agent-tool-result-context-misbinding",
      description: "Misbinding concerns a real, unmodified result consumed in an execution context it was not produced for; field attrition concerns a result whose serialization tail was deleted before it reached the model.",
    },
    {
      type: "cross-reference",
      targetId: "agent-load-bearing-eviction",
      description: "Eviction manages what is lost when accumulated interaction history outgrows the window; field attrition is loss without that pressure, measured while the single largest prompt used only 5.75% of the window.",
    },
    {
      type: "analogy",
      targetId: "agent-cross-api-conversation-preservation",
      description: "Just as fixed-length truncation means per-field delivery of tool output has to be measured instead of window occupancy, cross-API conversation preservation means a translator has to be tested for what it preserves, not only for whether the target API accepts the request.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
