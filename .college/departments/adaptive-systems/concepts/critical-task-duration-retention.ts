/**
 * Critical Task Duration Retention -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2607.05609 (2026).
 *
 * @module departments/adaptive-systems/concepts/critical-task-duration-retention
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 112 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const criticalTaskDurationRetention: RosettaConcept = {
  id: "adaptive-systems-critical-task-duration-retention",
  name: "Critical Task Duration Retention",
  domain: 'adaptive-systems',
  description:
    "For a lifelong learner facing a changing stream of tasks, keeping everything as if all tasks were learned jointly is not always the right aim. Retained knowledge that conflicts with the current task gives a warm start but leaves a persistent bias, while learning from scratch pays a fading transient cost. Lanzillotta, Samiei, Precup, Pascanu and Vernade cast continual learning as online optimization of the Average Lifelong Error (arXiv 2607.05609, 2026). Transfer Efficiency measures the tension between Instability, the bias inherited from conflicting past experience, and Transient Error, the optimization cost of learning new tasks from scratch. Under mild convergence conditions, holding across linear and neural network models, this yields a closed-form Critical Task Duration beyond which historical knowledge transitions from a warm-start advantage to an optimization liability whenever retention induces a positive stationary bias, a prediction they validate on continual image classification and reinforcement learning benchmarks. Their Predictive Continual Learning optimizes expected future performance under an explicit, dynamically updated model of future tasks; a Window algorithm interpolating between Joint-Task and Independent-Task Learning outperforms both under controlled distributional drift. Distinct from drift-plus-penalty continual learning, which enforces a fixed bound on average forgetting, this concept asks whether retention is the right target.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a short numpy script fits a linear model by gradient descent on a sequence of regression tasks whose optimal weights drift. It runs one learner warm-started from the previous weights and one reset to zero, averages each run's per-step error over the task, and sweeps task length to find where the warm start stops paying; a collections.deque of recent tasks gives a window between joint and independent learning.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ each learner holds an Eigen::VectorXd of weights updated by plain gradient steps, and task targets come from a std::mt19937 generator. One learner carries its weights across tasks, a second resets them, and a third trains on a std::deque holding the last W tasks; the program prints each learner's average error against task length and reports the first length at which resetting wins.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a task stream is a list of targets and a learner is a closure over its weights, so retention policies are higher-order functions: (warm learner), (reset learner) and (window 3 learner) wrap one update rule. A loop over task lengths keeps a running average of error for each policy and returns the first length at which the reset policy beats the warm one, the toy critical duration.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-drift-plus-penalty-continual-learning",
      description: "Drift-plus-penalty continual learning enforces a fixed bound on average forgetting, whereas critical task duration questions retention as the target, showing that inherited knowledge turns from a warm start into a liability once tasks last long enough.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-reinforcement-forgetting-retention-boundary",
      description: "Both decide what a learner should keep: the retention boundary balances strengthening on recurrence against persistent decay, while critical task duration weighs the bias inherited from conflicting tasks against the transient cost of relearning.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-tempered-bayes-filter",
      description: "Both tune how much a recursive learner leans on its past: a tempered Bayes filter rebalances prior against data when its model is imperfect, while a window learner chooses how much task history to keep under drift.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-forgetting-as-predictive-inconsistency",
      description: "Forgetting as predictive inconsistency gives one learner-agnostic measure of how much a learner forgets, whereas critical task duration argues that less forgetting is not always better when retained knowledge biases long new tasks.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
