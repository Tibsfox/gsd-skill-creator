/**
 * Cue-Driven Synchronization Recall -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2609.01914 (2026).
 *
 * @module departments/adaptive-systems/concepts/cue-driven-synchronization-recall
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 115 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const cueDrivenSynchronizationRecall: RosettaConcept = {
  id: "adaptive-systems-cue-driven-synchronization-recall",
  name: "Cue-Driven Synchronization Recall",
  domain: 'adaptive-systems',
  description:
    "A dynamical associative memory stores attractors such as limit cycles in a driven recurrent system and recalls one by feeding a temporal cue, then letting the system run freely. The usual condition for reliable recall is geometric: a broad basin of attraction. Cue-driven recall rests on generalized synchronization instead: while the cue drives the system, its state forgets its initial condition and converges toward a function of the cue at a synchronization rate, so after a long enough cue, imprecision about the start no longer decides the outcome. The cited work (arXiv 2609.01914, 2026) finds that memory basins in reservoir-computing associative memory have an octopus-like structure, a robust head near the attractor and thin, intertwined tentacles spanning state space, where initial states yield near-zero uncertainty exponents; cue-driven generalized synchronization drives the system into the robust basin head, yielding a quantitative relation linking minimum cue duration, synchronization rate and basin-head radius, and trained recurrent neural networks exhibit similar geometry. Distinct from the internal model principle, where a driven reservoir synchronizes to a signal generator to forecast, this concept uses a finite stretch of synchronization to place the state in one stored attractor's robust core.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python builds an echo-state network in numpy: a random W rescaled so np.linalg.norm(W, 2) is 0.8, updated by r = np.tanh(W @ r + W_in @ u). Two copies started apart and fed the same cue have their gap np.linalg.norm(r1 - r2) logged per step; np.polyfit on its logarithm gives the synchronization rate, and log(d0 / R) divided by that rate roughly estimates the cue steps needed to reach a head of radius R.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds the reservoir as an Eigen::MatrixXd and the state as an Eigen::VectorXd, stepped by r = (W * r + Win * u).array().tanh(). A sweep runs many perturbed copies of one start, lets each run freely after the cue and records the attractor it ends on. With no cue, the fraction of copies that disagree, plotted against perturbation size on log axes, has the uncertainty exponent as its slope; a long enough cue drives it to zero.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a driven system is a closure from (make-reservoir w w-in) that returns a step function, and a cue is a list of inputs consumed with reduce. (sync-gap cue x y) folds the same cue through two states and returns their distance, and (min-cue-steps rate d0 r) computes (ceiling (/ (log (/ d0 r)) rate)), a rough illustrative count of the cue steps that shrink the gap below the basin-head radius r.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-internal-model-principle-observers",
      description: "Both have a reservoir synchronize to its drive: the internal model principle locks it onto a signal generator to forecast, while cue-driven recall uses a finite stretch of synchronization to reach one stored attractor's basin head.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-graded-information-processing-capacity",
      description: "Builds on the driven-system view in which a reservoir's state becomes a function of its input history; generalized synchronization is that forgetting of the initial condition, used here so recall depends on the cue, not the start.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity",
      description: "Both concern networks storing dynamical attractors such as limit cycles or chaotic orbits: eigenphase decoherence sets how many such attractors fit, while cue-driven recall asks how reliably one is retrieved from a riddled-like basin.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-attractor-bifurcation-memory-formation",
      description: "Attractor bifurcation explains how learning creates a memory attractor and its basin; cue-driven recall shows that a basin dominated by riddled-like tentacles still gives reliable retrieval when the cue lasts long enough to reach its head.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
