/**
 * Local Error Response Propagation -- agent-systems concept (November-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.31063 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/local-error-response-propagation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 259 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const localErrorResponsePropagation: RosettaConcept = {
  id: "agent-local-error-response-propagation",
  name: "Local Error Response Propagation",
  domain: 'agent-systems',
  description:
    "In a multi-agent system errors propagate through intermediate messages, and each agent has a local response to the errors it receives: it amplifies, attenuates or corrects them. Outcome-based evaluation obscures these responses; measuring them makes system-level error propagation predictable. Response-Aware Error Propagation among Agents (REPA) (arXiv 2611.31063, 2026) is a structural model connecting measured local responses to system-level error propagation, estimating input assembly and agent processing separately across multiple error channels. Across three Qwen base models, six workflows and ten knowledge and reasoning settings in ErrPropBench-10, REPA achieves a mean condition-level Spearman correlation of 0.84 across base models, compared with 0.47 for direct regression. For targeted recovery, REPA-guided retrieval-augmented generation improves accuracy over no retrieval by an average of 19 percentage points with 16% additional tokens. Distinct from correlated-failure reliability composition, which tests independence between agents' failures before reliabilities are multiplied: this adds a measurement of what each agent does with an error it is handed. Implication for building agent systems: measure how each agent responds to errors in its input, and spend recovery effort where errors are amplified.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-correlated-failure-reliability-composition",
      description: "Correlated-failure composition asks whether component reliabilities may be multiplied, which depends on independence between agents' failures; local error response instead measures how each agent transforms an error it receives from upstream.",
    },
    {
      type: "cross-reference",
      targetId: "agent-relay-information-bottleneck",
      description: "The relay bottleneck concerns what isolated agents lose when their context passes through bounded messages; local error response concerns what an agent does with an erroneous message that does arrive: amplify, attenuate or correct.",
    },
    {
      type: "cross-reference",
      targetId: "agent-inherited-work-acceptance-bias",
      description: "Inherited-work acceptance bias is one case of an upstream error surviving downstream, an agent taking a predecessor's reported completion as given; local error response measures that tendency per agent and per error channel.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
