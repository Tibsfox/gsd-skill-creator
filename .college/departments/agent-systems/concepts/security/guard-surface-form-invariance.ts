/**
 * Guard Surface-Form Invariance -- agent-systems concept (October-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2610.24055 (2026).
 *
 * @module departments/agent-systems/concepts/security/guard-surface-form-invariance
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 242 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const guardSurfaceFormInvariance: RosettaConcept = {
  id: "agent-guard-surface-form-invariance",
  name: "Guard Surface-Form Invariance",
  domain: 'agent-systems',
  description:
    "A step-level guard's verdict can depend on the surface form of the action it reads, so accuracy on tidy JSON tool calls does not predict its operating point behind a code-acting agent. ToolRosetta (arXiv 2610.24055, 2026) re-renders every candidate action in the AgentDojo and AgentHarm splits of TS-Bench as a Python call and a shell command, verified by round-trip parsing, with request, history, label and effect fixed. Across eleven guards with two placebo controls, no frontier error rate moves by more than 3.4 points, but for four of five specialized agent guards false-positive rates rise by 21 to 47 points on AgentDojo under the shell form, and TS-Guard's by 38 points on its own home benchmark, blocking between a third and nine in ten benign actions; a parser restoring the canonical call in front of the guard removes the effect for these renderings, by construction. Distinct from tool-schema interface invariance, which varies equivalent tool definitions and measures the agent: this fixes agent and action effect and measures the guard's error rates. Implication for building agent systems: test a guard in the action form the deployed agent emits, and canonicalize calls before it.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-tool-schema-interface-invariance",
      description: "Same invariance test applied to another component: schema invariance exposes one executable action through equivalent tool definitions and checks the agent, while this re-renders one action and checks the guard's error rates.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-tool-mediated-harm-decision-gap",
      description: "Both show safety decisions shifting with how an action is mediated instead of with its harm: there harmful tool-mediated interactions are refused less often, here specialized guards block more benign actions under a shell rendering.",
    },
    {
      type: "cross-reference",
      targetId: "guard-refusal-protocol",
      description: "The shipped skill covers the agent's side when a guard matched the form of a permitted action (restate plainly once and report); this concept supplies the guard-side invariance test and the canonicalizing parser.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
