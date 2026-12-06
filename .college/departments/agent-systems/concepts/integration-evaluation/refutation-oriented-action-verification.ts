/**
 * Refutation-Oriented Action Verification -- agent-systems concept (November-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.02950 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/refutation-oriented-action-verification
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 257 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const refutationOrientedActionVerification: RosettaConcept = {
  id: "agent-refutation-oriented-action-verification",
  name: "Refutation-Oriented Action Verification",
  domain: 'agent-systems',
  description:
    "Verifying a proposed action by establishing that the conditions supporting it hold leaves a blind spot: a wrong action often passes every check that asks whether it is right. Verification should instead ask whether the agent can find evidence that refutes the action. BlackSwan (arXiv 2611.02950, 2026) is a refutation-oriented, expect-suspect-test procedure: it predicts the intended effect of each state-mutating action, formulates specific and empirically testable hypotheses for how it could be wrong, tests them using existing observations or additional non-mutating actions, and executes the action only if none survives testing. On challenging AppWorld tasks it improves success rate over the strongest baseline by 14.9 and 25.2%p with and without the backbone model's thinking mode, and it improves WebShop performance by 12.7%p. Distinct from calibrated action abstention, which measures whether an agent recognizes when not to act: this adds the verification procedure itself, refutation by non-mutating probes. Implication for building agent systems: make the check before a state-mutating action search for the specific ways it could be wrong, and run the action only when those hypotheses fail.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-calibrated-action-abstention",
      description: "Calibrated action abstention scores whether an agent recognizes that acting is wrong, using twin tasks; refutation-oriented verification is a per-action procedure that elicits that recognition by testing hypotheses of how the action could be wrong.",
    },
    {
      type: "cross-reference",
      targetId: "agent-entity-binding-failure",
      description: "Entity binding failure is a correct tool and well-formed call aimed at the wrong real-world entity, the kind of wrong action that passes a confirmation check and that a specific refutation hypothesis can target.",
    },
    {
      type: "analogy",
      targetId: "log-scientific-reasoning",
      description: "The hypothetico-deductive method forms a hypothesis and tests it empirically; refutation-oriented verification applies the same shape to one proposed action, where the hypotheses are the ways that action could be wrong.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
