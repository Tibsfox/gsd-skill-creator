/**
 * Generalized Hamiltonian Monte Carlo -- data-science concept (November-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2611.15634 (2026).
 *
 * @module departments/data-science/concepts/generalized-hamiltonian-monte-carlo
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 76 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const generalizedHamiltonianMonteCarlo: RosettaConcept = {
  id: "data-science-generalized-hamiltonian-monte-carlo",
  name: "Generalized Hamiltonian Monte Carlo",
  domain: 'data-science',
  description:
    "Hamiltonian Monte Carlo samples a target density proportional to exp(-U(q)) by pairing the position q with a Gaussian momentum p and following the dynamics of H(q, p) = U(q) + |p|^2/2, simulated by the leapfrog integrator. Generalized HMC states one iteration as three choices: refresh the momentum only partly, integrate a trajectory of chosen length, and optionally accept the result with probability min(1, exp(-change in H)), which removes the integrator's bias. The survey by Miguel Fernandez-de-Retana and Aitor Almeida (arXiv 2611.15634, 2026) uses Generalized HMC as its organizing framework: varying the trajectory length, the degree of momentum refreshment, and the presence of a Metropolis correction recovers several familiar Hamiltonian and Langevin samplers as special cases, and the metric, the Hamiltonian used by the acceptance test, and the numerical integrator are three further, largely independent directions. Standard effective sample size estimators, it notes, assume a reversibility that generalized and modified samplers lack, and ignore the importance weights that modified Hamiltonians introduce. Distinct from piecewise deterministic Markov samplers, which change velocity at random event times with no accept-reject step: this covers numerically integrated trajectories with momentum refreshment and an optional Metropolis correction.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the leapfrog step is three NumPy lines: a half step on momentum using the gradient of U, a full step on position, a second half step on momentum. A generalized HMC kernel is a function of eps, n_steps, c and adjust; n_steps=1 with c=0 reproduces the Langevin proposal. PyMC, NumPyro and BlackJAX ship the No-U-Turn sampler, and ArviZ reports effective sample size and R-hat for the draws.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "Stan is a widely used C++ implementation: its math library obtains the gradient of U by reverse-mode automatic differentiation and its sampler runs leapfrog under an adapted diagonal or dense Euclidean metric. A minimal version keeps position and momentum in Eigen::VectorXd, takes the gradient as a templated callable, updates both in place, and compares H before and after the trajectory to form min(1, exp(-dH)).",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the three choices become a record type, for example GhmcConfig with fields stepSize : Float, steps : Nat, persistence : Float and adjust : Boolean, and each named sampler is one value of that type. The leapfrog step is a pure function from a (position, momentum) pair to a new pair; randomness for the momentum refresh and the accept test is requested through an ability, so a seeded handler replays a chain exactly.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-piecewise-deterministic-markov-samplers",
      description: "Both move a point with an auxiliary velocity or momentum; the piecewise deterministic sampler changes velocity at random event times with no accept-reject step, while generalized HMC integrates trajectories numerically and may add a Metropolis correction.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-relative-entropy-sampler-iteration-length",
      description: "That concept studies draws from a proposal corrected by importance weights; HMC variants with a modified Hamiltonian in the acceptance test also carry importance weights, which standard effective sample size estimators ignore.",
    },
    {
      type: "cross-reference",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "Mean-field Langevin dynamics there minimizes an entropy-regularized risk over probability measures; here Langevin samplers are the members of the generalized HMC family whose trajectory is a single integrator step.",
    },
    {
      type: "cross-reference",
      targetId: "math-information-geometry",
      description: "Riemannian HMC replaces the constant metric of the kinetic energy with a position-dependent one, and the Fisher information metric that information geometry places on a statistical model is a common choice.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
