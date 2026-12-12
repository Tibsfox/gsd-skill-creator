/**
 * Action-Outcome Binding Gap -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2610.02769 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/action-outcome-binding-gap
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 300 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const actionOutcomeBindingGap: RosettaConcept = {
  id: "agent-action-outcome-binding-gap",
  name: "Action-Outcome Binding Gap",
  domain: 'agent-systems',
  description:
    "For interaction history to become experience within a task, an agent has to connect each past action to the outcome it produced, and language agents appear not to make that connection reliably. A study of how agents use history (arXiv 2610.02769, 2026) finds that history improves task completion overall, yet much of the benefit persists even when past actions are shuffled, and disrupting the correspondence between actions and observations causes only a modest decline in task success. Explicitly labelling each returned observation as the outcome of the preceding action improves task success and reduces next-action repetition without introducing new environmental information. A learned calibrator that reassesses past actions and selectively records experience improves task success beyond outcome labelling alone. Distinct from tool-result context misbinding, where a real persisted result is consumed in an execution context other than the one that produced it, this concerns one live trajectory in which the agent fails to tie an observation to the action that caused it. Implication for building agent systems: present history as explicit action-outcome pairs before expecting an agent to learn from its own attempts.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-tool-result-context-misbinding",
      description: "Misbinding detaches a persisted tool result from the context that produced it; the binding gap is the same detachment inside one live trajectory, where an observation is not tied to the action that caused it.",
    },
    {
      type: "cross-reference",
      targetId: "agent-failure-history-context-cost",
      description: "Failure-history cost prices how much failed-action text history should keep; the binding gap asks whether kept actions are linked to their outcomes at all, which outcome labelling repairs without removing any content.",
    },
    {
      type: "cross-reference",
      targetId: "agent-epistemic-working-memory",
      description: "Epistemic working memory keeps confirmed and suspected findings as an explicit structure; the learned calibrator likewise reassesses past actions and records experience explicitly instead of leaving it implicit in raw history.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
