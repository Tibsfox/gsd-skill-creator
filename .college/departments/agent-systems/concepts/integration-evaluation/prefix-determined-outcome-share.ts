/**
 * Prefix-Determined Outcome Share -- agent-systems concept (October-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2610.24048 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/prefix-determined-outcome-share
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 233 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const prefixDeterminedOutcomeShare: RosettaConcept = {
  id: "agent-prefix-determined-outcome-share",
  name: "Prefix-Determined Outcome Share",
  domain: 'agent-systems',
  description:
    "When a trajectory's outcome becomes settled is measurable: replay an episode exactly to a chosen step, resample the rest many times, and split outcome variance into a part fixed at that step and a part decided afterwards. Branching rollouts (arXiv 2610.24048, 2026) apply this where an agent reads a prompt injection. Across four AgentDojo suites, a Qwen3 agent without thinking is largely decided at read time (0.91 of the outcome variance lies between states); with thinking on, this share drops to 0.62 (95% CI of the drop [-0.38, -0.22]). Zero-shot chain-of-thought monitors on cheaper models miss much of what is already decided, whereas stronger monitors and a lookahead monitor judging simulated next actions come close to what the prefix determines; single-run labels of thinking agents disagree with a rerun up to 35% of the time. Distinct from the evaluator validity audit, which examines a benchmark's scorer: this measures how much of the run-to-run variance a chosen step has already fixed. Implication for building agent systems: measure what a step's state already fixes before placing a monitor there, and rerun each task.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-evaluator-validity-audit",
      description: "The validity audit treats a benchmark's scoring harness as fallible and reports a score spread across reruns of one setup; branching rollouts likewise find single-run labels of thinking agents unstable, and add a measure of how much of the outcome variance a chosen step has already fixed.",
    },
    {
      type: "dependency",
      targetId: "data-science-causal-variance-decomposition",
      description: "Splitting outcome variance into a between-state part and a part decided afterwards has the form of that concept's total-variance split, with the replayed prefix state as the conditioning variable.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-recall-controlled-abort-cascade",
      description: "Both ask how early an episode's outcome can be known: the abort cascade predicts failure from hidden states, while branching rollouts measure by resampling how much a given step has already fixed.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
