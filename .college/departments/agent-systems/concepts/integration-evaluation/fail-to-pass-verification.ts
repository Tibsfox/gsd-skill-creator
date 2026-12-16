/**
 * Fail-to-Pass Verification -- agent-systems concept (self-improving agents 2026-12, Integration & Evaluation wing).
 *
 * Source: arXiv:2612.17324, arXiv:2612.07455, arXiv:2610.14495, arXiv:2607.13083 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/fail-to-pass-verification
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 317 * 2 * Math.PI / 61;
const radius = 0.85;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const failToPassVerification: RosettaConcept = {
  id: "agent-fail-to-pass-verification",
  name: "Fail-to-Pass Verification",
  domain: 'agent-systems',
  description:
    "A check is evidence for a fix or a lesson only if it discriminates: it must fail before the change and pass after, and a fix for a failure never observed should be refused. PhysHow (arXiv 2612.17324, 2026) accepts a generated environment only if the goal stays unmet when the robot stays still and a closed-loop expert reaches it in every sampled scene, reaching over 90% physical validity without human inspection. S-Code (arXiv 2612.07455, 2026) distills a lesson only when a failing check passes after an edit, admitting it after approval; on recurring coding and terminal tasks, Experiences raised success over no memory by 10.6 and 12.0 percentage points at two call budgets, though recovery does not show the edit caused it. Reels-RSI (arXiv 2610.14495, 2026) compiles a checkable lesson into a rule with must-fail and must-pass examples, reruns it over earlier work, catching four latent defects. Phantom Guardrails (arXiv 2607.13083, 2026) shows the converse: given legal episodes with a rule-shaped pattern, a harness proposer invented a failure in 15/60 runs versus 0/60 on featureless input, invisible to suppression-only acceptance. Distinct from the held-out evolution gate, which admits any edit that does not regress, this first requires the targeted failure to be shown. Implication for building agent systems: record the failing run before accepting any fix, lesson or rule.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-held-out-evolution-gate",
      description: "The held-out gate admits a self-evolved edit if it does not regress on unseen tasks; fail-to-pass adds that the targeted failure must first be observed, since a phantom guardrail changes no true outcome and so passes a non-regression check.",
    },
    {
      type: "cross-reference",
      targetId: "agent-generated-test-oracle-independence",
      description: "Both ask whether a check can discriminate: oracle independence keeps generated tests from inheriting the faults of the code they judge, and fail-to-pass requires a check to fail on the unfixed state before its pass counts.",
    },
    {
      type: "cross-reference",
      targetId: "lesson-admission-gate",
      description: "The shipped gate demands external verification of the outcome a lesson rests on; a fail-to-pass record supplies that verification for repair lessons by showing the check failing before the edit and passing after it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
