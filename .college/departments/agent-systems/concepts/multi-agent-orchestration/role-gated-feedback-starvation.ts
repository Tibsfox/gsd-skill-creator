/**
 * Role-Gated Feedback Starvation -- agent-systems concept (November-2026 arXiv, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2611.03931 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/role-gated-feedback-starvation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 263 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const roleGatedFeedbackStarvation: RosettaConcept = {
  id: "agent-role-gated-feedback-starvation",
  name: "Role-Gated Feedback Starvation",
  domain: 'agent-systems',
  description:
    "Roles in a multi-agent team allocate decisions as well as work: a role holding submission approval gates how often the team reaches an external evaluator, so a withholding reviewer can starve it of corrective feedback. A study of Planner-Executor-Reviewer teams (arXiv 2611.03931, 2026) varies role instructions while holding agents, topology, call budget and evaluator constant, using three open-weight models on Omni-MATH and two on SciBench. After a failed first answer the role-structured team submits less often and receives fewer evaluator verdicts, and in an exploratory comparison the role-free team recovers more often across all five model-benchmark settings. At equal numbers of verdicts the pooled recovery difference is small (+0.009, 95% interval [-0.014, +0.033], post hoc); in an exploratory intervention (400 Omni-MATH problems, gemma-4), forcing submission in every cycle raises recovery from 0.198 to 0.613. Distinct from least-intrusive supervisory control, which prices a refusal by the inference call its retry costs: this adds that an internal approval gate throttles external verdicts. Implication for building agent systems: where external feedback is reliable, measure who may submit, how often the team receives feedback, and which agents can act on it.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-least-intrusive-supervisory-control",
      description: "That concept counts the inference call each refusal costs when a refused agent proposes again; this one counts a second cost of an internal refusal, the external evaluator verdicts the team never receives while approval is withheld.",
    },
    {
      type: "analogy",
      targetId: "agent-partial-order-recovery-admission",
      description: "There a runtime gate in a propose-reject loop is a search operator that shapes which trajectories follow; here a reviewer's approval gate shapes how many submissions, and so how many corrective verdicts, the team gets.",
    },
    {
      type: "cross-reference",
      targetId: "agent-realized-authority-structure-measurement",
      description: "Authority measurement asks whether declared roles and review mechanisms reflect the authority realized in practice; this concept measures what a reviewer's realized authority over submission costs the team in feedback opportunities and recovery after a failed answer.",
    },
    {
      type: "cross-reference",
      targetId: "agent-team-safety-responsibility-diffusion",
      description: "Both show that assigning roles allocates more than work: there a designated safety lead agent is effective at restoring single-agent alignment, while here a reviewer holding submission approval reduces the evaluator verdicts the team receives.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
