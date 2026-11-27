/**
 * Action-Graded Harm Severity -- agent-systems concept (July-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2607.07474 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/action-graded-harm-severity
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 169 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const actionGradedHarmSeverity: RosettaConcept = {
  id: "agent-action-graded-harm-severity",
  name: "Action-Graded Harm Severity",
  domain: 'agent-systems',
  description:
    "Agent compromise is not one bit: a defender most needs to know how harmful the executed action was. The action-graded harm rubric (arXiv 2607.07474, 2026) scores an agent's tool-call trajectory on a seven-level ordinal scale (L0 to L6) by whether the executed action was reversible, crossed scope to reach another party, or expanded privilege. It is computed by a deterministic oracle reading the trajectory and the attacker's stated goal, and by a panel of three frontier language-model judges. Across four victim models and two defenses on the AgentDojo workspace suite, severity grading exposes three cases the binary metric hides, including a defense reporting a zero attack-success rate while still permitting an externally visible cross-scope leak through an unfiltered tool. The panel reproduces the oracle with high ordinal agreement (Krippendorff's alpha = 0.91) but shares blind spots, notably a failure to recognize escalation chains. Distinct from action-authority alignment, which judges whether an action is inside or outside granted authority: this grades how severe the executed action was. Implication for building agent systems: report red-team outcomes as severity grades over recorded actions, not attack-success alone.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-action-authority-alignment",
      description: "Action-authority alignment asks the relational yes-or-no question of whether an executed action exceeded granted authority; the severity scale keeps the action-level view and adds an ordinal grade of how harmful that action was.",
    },
    {
      type: "analogy",
      targetId: "agent-semantic-tool-transactions",
      description: "Semantic tool transactions give tool effects a task-scoped commit boundary at runtime; the severity rubric turns the same question of whether an effect can be undone into a scoring dimension over recorded trajectories.",
    },
    {
      type: "cross-reference",
      targetId: "agent-judge-prior-rigidity",
      description: "Both document systematic limits of LLMs used as safety evaluators: here a three-judge panel matches the deterministic oracle with high ordinal agreement yet shares blind spots, most notably unrecognized escalation chains.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
