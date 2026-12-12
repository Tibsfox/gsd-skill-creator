/**
 * Excitation Gramian as Information Curvature -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2610.04822 (2026).
 *
 * @module departments/adaptive-systems/concepts/excitation-gramian-as-information-curvature
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 46 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const excitationGramianAsInformationCurvature: RosettaConcept = {
  id: "adaptive-systems-excitation-gramian-as-information-curvature",
  name: "Excitation Gramian as Information Curvature",
  domain: 'adaptive-systems',
  description:
    "An adaptive estimator for a linearly parameterized model y = φᵀθ learns only along directions its regressor φ has explored. The excitation Gramian, the sum of φφᵀ over a time window, measures this: persistent excitation asks that its smallest eigenvalue stay bounded away from zero over every window of a fixed length, which is the classical condition for parameter convergence, while a zero eigenvalue marks a direction the data never constrain. Patil (arXiv 2610.04822, 2026) reads the same matrix in two further ways: for linearly parameterized models the excitation Gramian is simultaneously the Hessian of accumulated prediction loss and, under Gaussian observations, Fisher information up to scaling. Persistent, finite and partial excitation then become uniform, finite-horizon and restricted temporal curvature, and memory methods retain previously acquired curvature. On a closed convex parameter set, deterministic adaptation is a projected gradient/Onsager flow, with reflected Langevin dynamics, no-flux Fokker-Planck evolution and constrained free-energy flow as the stochastic counterpart, and the framework distinguishes information supplied by data from confinement supplied by regularization or hard constraints. The abstract reports no quantitative result. Distinct from the self-tuning regulator, which uses least-squares estimation inside a control loop; this concept adds the excitation conditions themselves, read as temporal curvature and Fisher information.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stacks regressors as rows of a numpy array Phi and forms the Gramian G = Phi.T @ Phi; np.linalg.eigvalsh(G) on sliding windows tests excitation, a smallest eigenvalue near zero flagging an unexcited direction. The same G is the Hessian of 0.5*np.sum((y - Phi @ theta)**2), and G / sigma**2 is the Fisher information under Gaussian noise, so its inverse is the Cramer-Rao covariance bound.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ accumulates the Gramian online with Eigen: G += phi * phi.transpose() per sample in an Eigen::MatrixXd, with a std::deque of recent outer products when a sliding window is wanted. Eigen::SelfAdjointEigenSolver returns the smallest eigenvalue as the excitation level. A projected update clamps theta to a box with cwiseMax and cwiseMin after each gradient step, keeping the constraint's confinement apart from the data's curvature.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the loss is an expression, so its Hessian can be derived symbolically: differentiate half the sum of (expt (- y (dot phi theta)) 2) twice with a small deriv function and the result is the sum of outer products of phi, the Gramian. A fold (reduce #'mat+ (mapcar #'outer phis)) accumulates it; passing a window of the list instead of the whole list makes persistent, finite and partial excitation one test.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-self-tuning-regulator",
      description: "The self-tuning regulator re-estimates plant coefficients by least squares at every step; the excitation Gramian is the information matrix of that least-squares problem, and its eigenvalues say which coefficients the estimates can converge on.",
    },
    {
      type: "dependency",
      targetId: "math-information-geometry",
      description: "Information geometry takes Fisher information as the metric on a family of distributions; for a linear model with Gaussian noise that metric is the excitation Gramian up to scaling, so excitation measures statistical distinguishability of parameters.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-controller-identifiability-regret",
      description: "Controller identifiability regret separates parameter directions the data reveal from those they do not and asks which matter for the optimal gain; the Gramian's zero-eigenvalue directions are exactly the unrevealed ones.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-functional-identifiability",
      description: "Functional identifiability asks whether ideal records could determine the unknown dynamics at all; excitation asks whether the particular input history actually supplied curvature in every parameter direction of an identifiable linear model.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
