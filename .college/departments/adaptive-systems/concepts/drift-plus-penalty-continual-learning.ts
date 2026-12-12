/**
 * Drift-Plus-Penalty Continual Learning -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2606.08452 (2026).
 *
 * @module departments/adaptive-systems/concepts/drift-plus-penalty-continual-learning
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 34 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const driftPlusPenaltyContinualLearning: RosettaConcept = {
  id: "adaptive-systems-drift-plus-penalty-continual-learning",
  name: "Drift-Plus-Penalty Continual Learning",
  domain: 'adaptive-systems',
  description:
    "Drift-plus-penalty turns a long-term constraint into a feedback loop. A learner facing a sequence of tasks wants low loss on each new task subject to a bound on average forgetting of earlier ones. A virtual queue accumulates each step's constraint violation, rising when forgetting exceeds its budget and draining when it falls below; at every task the learner minimizes the current loss scaled by a control parameter plus the queue length times the forgetting measure. A long queue makes forgetting expensive, so the queue acts as a self-adjusting multiplier, and its stability enforces the constraint; the parameter sets how much violation accumulates before the correction takes hold. Nazreen Shah, Govinda Arya, Bharath B. N. and Ranjitha Prasad (arXiv 2606.08452, 2026) apply this principle from stochastic optimization to replay-based continual learning as COLD, with an oracle variant COLD-ORACLE, and establish stability and convergence guarantees that characterize the stability-plasticity trade-off through a tunable control parameter; experiments on standard benchmarks show COLD consistently outperforming a broad range of state-of-the-art methods with competitive, controllable forgetting. Distinct from the two-gate guardrail, which bounds self-modification with a static validation margin and capacity cap: this adds a dynamic regulator whose penalty weight is the accumulated violation.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python runs the regulator as a loop over tasks. Keep the queue Q as a float; at each task choose the plasticity x that minimizes V*loss(x) + Q*forget(x) (scipy.optimize.minimize_scalar, or a closed form), then set Q = max(Q + forget(x) - budget, 0). Appending x and Q to lists and plotting them with matplotlib shows Q rising to a plateau proportional to V while forgetting settles at the budget.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the controller state in a small struct { double Q, V, budget; } with a step() member that takes the candidate updates' losses and forgetting values as std::span<const double>, picks the index minimizing V*loss[i] + Q*forget[i] with std::min_element over an index range, and applies Q = std::max(Q + forget[i] - budget, 0.0). An assert on Q's upper bound in a test turns the stability claim into a checked invariant.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the regulator is a fold. (reduce #'dpp-step tasks :initial-value 0.0) threads the queue through the task list, where dpp-step returns (max 0 (+ q (- (forget (choose q task)) budget))) and choose picks the candidate minimizing (+ (* v (loss c)) (* q (forget c))). Because the policy is a function of q alone, replacing choose with a fixed-weight version shows what the queue's memory contributes.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-two-gate-guardrail",
      description: "The two-gate guardrail admits or rejects a self-modification against fixed conditions; drift-plus-penalty instead lets every update through at a price, with the price set by a queue that remembers past constraint violations.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-dual-variable-consensus-constraint-coordination",
      description: "Both enforce a constraint through a multiplier-like variable instead of a hard check: there neighbours reach consensus on a Lagrange multiplier for a shared resource, here a virtual queue plays that role over time.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-drift-stability-plasticity-signature",
      description: "That concept reads which mechanism protects old knowledge from how representations change; this one supplies a mechanism whose protection strength is not fixed but regulated task by task through the queue.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Treating an update rule as a dynamical system in feedback with its objective is the viewpoint drift-plus-penalty needs: the virtual queue is an extra state whose boundedness is the stability property to prove.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-critical-task-duration-retention",
      description: "Drift-plus-penalty continual learning prices forgetting through a virtual queue of past constraint violations, with a control parameter tuning the stability-plasticity trade-off; critical task duration retention weighs bias inherited from conflicting past experience against the transient cost of learning from scratch.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
