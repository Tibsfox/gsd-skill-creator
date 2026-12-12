/**
 * Drift Stability Plasticity Signature -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2608.16141 (2026).
 *
 * @module departments/adaptive-systems/concepts/drift-stability-plasticity-signature
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 63 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const driftStabilityPlasticitySignature: RosettaConcept = {
  id: "adaptive-systems-drift-stability-plasticity-signature",
  name: "Drift Stability Plasticity Signature",
  domain: 'adaptive-systems',
  description:
    "In a continual learner, the mechanism that protects old behaviour shapes how much internal representations of familiar inputs change over time. Many internal codes compute the same input-output function, so a mechanism that constrains only behaviour, such as replaying old examples, leaves the code free to move within that set, while pinning weights or activations removes freedom later tasks need. Si and Qin train convolutional networks on sequential image classification and recurrent networks on sequences of cognitive tasks, tracking fixed probe representations (arXiv 2608.16141, 2026). Experience replay preserved earlier tasks in both architectures while representations drifted progressively with the number of intervening tasks. Drift was structured: later visual-processing stages and recurrent units' temporal tuning were especially labile, whereas coarse class organization and task-relevant temporal structure persisted. An algorithm that strongly anchored weights nearly froze representations, and directly anchoring an old representation during replay suppressed drift and impaired acquisition of subsequent tasks. Drift may therefore provide an observable signature of the constraints that enable continual learning. Distinct from the dissociation of function and representation, which shows that similar function does not imply similar representations between networks; this concept adds change over time within one learner, shaped by its protection mechanism.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python tracks drift with fixed probe inputs: after each task, store the hidden activations of the probes as a NumPy array and compare them with the first snapshot by np.corrcoef on the flattened arrays. A PyTorch loop switches protection by flag: a replay buffer mixed into each batch, or a quadratic penalty on the distance from the old weights. Plotting similarity per task beside old-task accuracy separates drift from forgetting.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ makes the two protections two kinds of constraint. Replay is a std::vector of stored samples appended to each batch, constraining outputs only; anchoring is an extra gradient term lambda * (w - w_anchor) on an Eigen::VectorXd, constraining parameters. A two-layer linear model with a fixed probe matrix prints, after every task, the old-task loss and the Frobenius norm of the change in probe activations since the start.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Lisp treats the protection mechanism as a higher-order function: (replay buffer) and (anchor old-weights lam) each return a function from a task and old weights to new weights, so mechanisms swap freely. With weights as a list (w1 w2) for the chain y = w2 * w1 * x, (drift w) is the absolute change in w1 and (old-output w) is the product, and mapcar over a list of lam values tabulates drift against new-task error.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consolidation-granularity",
      description: "Consolidation granularity treats what a memory system compresses into slowly changing variables; drift as a signature adds that keeping old behaviour does not require those internal variables to stay fixed, and that forcing them to costs later learning.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-drift-plus-penalty-continual-learning",
      description: "Drift-plus-penalty regulates forgetting through a penalty weighted by a virtual queue; this concept supplies the diagnostic side, reading how tightly a protection mechanism constrains the learner from how much its probe representations move.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-drift-detection",
      description: "Drift detection adapts classical concept-drift tests (MMD, ADWIN, Page-Hinkley) to monitor LLM systems, including their embedding space, and treats detected drift as a cue for alerts; representational drift under replay is change in internal codes while old behaviour is preserved, so there it signals retained plasticity rather than failure.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-attractor-bifurcation-memory-formation",
      description: "The bifurcation account ties memorisation and catastrophic forgetting to weight changes that create attractors; drift under replay shows weight change that reshapes internal codes while old behaviour survives, the benign counterpart of that mechanism.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
