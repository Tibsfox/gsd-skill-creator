/**
 * Equation Discovery Attractor Equivalence -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2509.03769 (2025).
 *
 * @module departments/adaptive-systems/concepts/equation-discovery-attractor-equivalence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 42 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const equationDiscoveryAttractorEquivalence: RosettaConcept = {
  id: "adaptive-systems-equation-discovery-attractor-equivalence",
  name: "Equation Discovery Attractor Equivalence",
  domain: 'adaptive-systems',
  description:
    "Fitting a sparse set of governing equations to measurements does not single out one model when the data are imperfect: many symbolic right-hand sides nearly agree on the region of state space the trajectory visits, so small disturbances or a change of measurement procedure decide which terms the optimizer keeps. The failure mode is interpretive, since each fitted model reproduces the behaviour while its terms say little about mechanism. The paper shows (arXiv 2509.03769, 2025) that for many chaotic systems, widely used sparse-optimization methods produce models that depend sensitively on the measurement procedure, yet all such models generate virtually identical chaotic attractors. Calculating Koopman spectra, the authors find that the different sets of equations agree in their large eigenvalues and the differences begin to appear when the eigenvalues are smaller than an equation-dependent threshold; they suggest that physically interpreting discovered equations may lead to misleading conclusions. Distinct from functional identifiability, which tests whether dynamics are uniquely recoverable from ideal noise-free records, this concept covers the practical case in which different equations generate virtually the same attractor, so models should be compared by what they generate.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python builds a library matrix Theta with columns such as x, x**3 and x*(1 - x**2 - y**2) evaluated on the sampled states and solves np.linalg.lstsq(Theta, dxdt). np.linalg.cond(Theta) exposes near-collinear columns, and refitting after adding small noise to dxdt shows the coefficients moving. scipy.integrate.solve_ivp then integrates each fitted model so their long-run trajectories can be compared.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the candidate library in an Eigen::MatrixXd and fits with Theta.colPivHouseholderQr().solve(dxdt); the ratio of largest to smallest singular value from Eigen::JacobiSVD flags directions the data do not constrain. Each fitted right-hand side is a lambda passed to a fixed-step RK4 loop, and two models are compared by the distance between their long trajectories, not by their coefficients.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp each candidate model is a list of (coefficient . term) pairs, such as ((-1 . x) (0 . (expt x 3))), so two discovered equations can be compared as data with equal and found different. A function (simulate model x0 steps) evaluates the terms and returns the trajectory, and (every #'close-enough (simulate m1 x0 n) (simulate m2 x0 n)) returns true for models that differ in form.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-functional-identifiability",
      description: "Functional identifiability asks whether distinct dynamics give distinct observations in ideal noise-free records, while attractor equivalence describes imperfect data, where distinct fitted equations reproduce the same observed behaviour and cannot be told apart by it.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-koopman-generator-edmd-approximation",
      description: "Comparing candidate models by their Koopman spectra uses the fact that a nonlinear system acts linearly on functions of its state, the operator view that the generator approximation concept develops.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lorenz-predictability-limit",
      description: "The Lorenz predictability limit concerns how a chaotic system loses track of its initial state, while attractor equivalence concerns how data from a chaotic system fail to fix the equations that produced them.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-forced-response-emulator-validation",
      description: "Both judge a model of a dynamical system by what it generates: emulator validation checks the response to external perturbations beyond stationary statistics, and attractor equivalence compares attractors and spectra instead of symbolic terms.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
