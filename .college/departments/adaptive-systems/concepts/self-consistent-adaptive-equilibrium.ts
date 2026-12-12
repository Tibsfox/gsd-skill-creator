/**
 * Self-Consistent Adaptive Equilibrium -- adaptive-systems concept (November-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2611.15649 (2026).
 *
 * @module departments/adaptive-systems/concepts/self-consistent-adaptive-equilibrium
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 25 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const selfConsistentAdaptiveEquilibrium: RosettaConcept = {
  id: "adaptive-systems-self-consistent-adaptive-equilibrium",
  name: "Self-Consistent Adaptive Equilibrium",
  domain: 'adaptive-systems',
  description:
    "When a controller is updated from data produced by the very dynamics it shapes, its training distribution moves with the parameters, and state distribution and parameters evolve as one coupled system. If every fixed parameter value induces a unique invariant distribution, the slow parameter motion follows the learning update averaged over that distribution, and an adaptive equilibrium is a parameter value at which this stationary mean update is zero. Stability is read from the Jacobian of the averaged update, which includes the shift of the invariant distribution caused by the controller, not only the update's direct dependence on the parameter. The paper (arXiv 2611.15649, 2026) formulates the coupled evolution through a self-consistent transfer operator, establishes existence of adaptive equilibria using Brouwer degree without requiring global convexity, and under suitable differentiability and spectral-gap assumptions derives a finite-dimensional criterion for local exponential convergence at sufficiently small positive learning rates; the asymptotic slow relaxation time scales inversely with the learning rate. Distinct from the Perron-Frobenius flow semigroup, which transports densities under one fixed flow, this concept couples the transported distribution to the learner's own parameters and characterizes the closed loop's equilibrium.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python computes the reduced equation directly: for each parameter value on a numpy grid, estimate the stationary mean update by simulating the closed loop, or use the closed-form invariant variance when one exists, then call scipy.optimize.brentq to locate its zeros. A central finite difference of that averaged update, not of the per-sample update, gives the Jacobian, so the shift of the invariant distribution is included.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ runs the coupled loop on two time scales: an inner loop advances the state with std::normal_distribution noise and accumulates the update in a running mean, and an outer loop moves the parameter by the learning rate times that mean. Storing (parameter, mean update) pairs in a std::vector and scanning for sign changes brackets each equilibrium; the slope across the bracket gives its stability and its relaxation rate.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp self-consistency is a fixed point of composed functions: (invariant-law theta) returns a closure for the stationary distribution, (mean-update theta law) integrates the update against it, and an equilibrium satisfies (zerop (mean-update theta (invariant-law theta))). Passing a law frozen at another theta to the same function isolates the direct term, so the difference of two slopes exposes the linear-response part.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-perron-frobenius-flow-semigroup",
      description: "The Perron-Frobenius semigroup moves densities under one fixed system; the self-consistent transfer operator lets the system that moves the density depend on parameters which that density in turn drives, closing the adaptation loop.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-self-tuning-regulator",
      description: "The self-tuning regulator is one specific loop of this kind, re-estimating coefficients by least squares from closed-loop data; the adaptive-equilibrium equation says where a data-driven update rule comes to rest and whether that rest point is stable.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "That concept treats an optimizer as a feedback loop fed by the gradient at its own output; here the loop closes through the invariant distribution the parameters induce, so the data feeding the update move with the iterate.",
    },
    {
      type: "analogy",
      targetId: "data-science-induced-distribution-evaluation-estimands",
      description: "There the prompts a model is evaluated on depend on the model because users adapt to it; here the states a controller learns from depend on the controller, and both replace a fixed distribution with an induced one.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-soft-update-equilibrium-selection",
      description: "Self-consistent adaptive equilibrium locates where one controller's parameters rest when its training data move with them; soft update equilibrium selection leaves the fixed points of agents learning in a shared game unchanged and lets a partial update step decide which equilibrium each start reaches.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-two-time-scale-population-selection",
      description: "Self-consistent adaptive equilibrium asks where one controller's averaged update vanishes and whether that rest point is stable, while two-time-scale population selection turns each hyperparameter's Boltzmann-Gibbs equilibrium into an effective fitness and states when the population mean moves toward the fittest hyperparameter.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-temperature-sharpening-spectral-collapse",
      description: "Self-consistent adaptive equilibrium locates where a controller trained on closed-loop data rests and gives a local exponential convergence criterion; temperature sharpening spectral collapse follows a model retrained on its own samples, drifting toward a deterministic operator when sampled below temperature 1.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
