/**
 * Stochastic Behavioral Predictive Control -- adaptive-systems concept (July-2026 arXiv, Control-Theoretic (Panel B) wing).
 *
 * Source: arXiv:2607.15949 (2026).
 *
 * @module departments/adaptive-systems/concepts/stochastic-behavioral-predictive-control
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 8 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const stochasticBehavioralPredictiveControl: RosettaConcept = {
  id: "adaptive-systems-stochastic-behavioral-predictive-control",
  name: "Stochastic Behavioral Predictive Control",
  domain: 'adaptive-systems',
  description:
    "Behavioral systems theory describes a dynamical system as the set of input-output trajectories it can produce, not as a state-space model, so for a linear time-invariant system sufficiently rich recorded data can replace an identified model. Stochastic behavioral predictive control keeps that view under noise: a window of past and future signals is one Gaussian vector, the future is predicted by conditioning on the known part, and inputs are re-optimized against that prediction each step. The failure mode is optimism: treating a covariance estimated from finite data as exact. The paper defines Gaussian behaviors, a deterministic linear time-invariant behavior augmented with a Gaussian noise component, predicts by conditioning using the sample covariance of trajectory data, and shows that predictive control over feedforward or disturbance affine feedback policies is convex (arXiv 2607.15949, 2026). It derives a finite-sample confidence bound covering aleatoric and epistemic uncertainty, recovers subspace predictive control when only the mean prediction is used, and shows that data-enabled predictive control accounts for prediction uncertainty in an optimistic fashion. Distinct from the LQR-Kalman duality concept, which covers model-based state-space estimation and control through Riccati equations, this adds the model-free view: prediction as conditioning on trajectory data.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stacks recorded windows as rows of a NumPy array W, each row a stretch of past and future inputs and outputs. S = np.cov(W, rowvar=False) is the sample covariance. With k indexing the known entries (past data, planned inputs) and f the future outputs, the gain is K = S[np.ix_(f, k)] @ np.linalg.inv(S[np.ix_(k, k)]) and the forecast covariance is the Schur complement. cvxpy then minimizes expected quadratic cost over the inputs.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the windows in an Eigen::MatrixXd with one window per row, subtracts the column means, and forms the sample covariance as X.transpose() * X / (N - 1). An Eigen::LLT factorization of the known block solves for the prediction gain without forming an inverse, and the Schur complement gives the forecast covariance. A short program prints the mean forecast and its variance for one measured past and one planned input.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a trajectory is a list of (input . output) pairs and the data set is a list of such windows, so the recorded behavior is itself the model. (sample-covariance windows) folds outer products with reduce, and (condition-on cov known-values) returns the predicted mean and covariance as two values read with multiple-value-bind. A closure capturing the gain is the predictor that a receding-horizon loop calls at each step.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-functional-identifiability",
      description: "Both ask what input-output records alone determine about a dynamical system: identifiability asks whether the dynamics can be uniquely recovered, while behavioral prediction skips recovery and conditions directly on trajectory statistics.",
    },
    {
      type: "dependency",
      targetId: "data-science-epistemic-aleatoric-uncertainty",
      description: "The forecast error splits the same way: process noise is aleatoric and remains with unlimited data, while error in a covariance estimated from finitely many trajectories is epistemic and shrinks as data accumulates.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lorenz-predictability-limit",
      description: "Both concern forecast quality over a horizon: Lorenz's chaotic deterministic flow limits how far ahead prediction stays useful, while Gaussian conditioning attaches an explicit covariance to each predicted step of a noisy linear system.",
    },
    {
      type: "dependency",
      targetId: "stat-regression",
      description: "The conditional mean of a jointly Gaussian window is the linear least-squares regression of the future outputs on the known part, so the mean predictor is a regression fitted to recorded trajectories.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consistent-model-chasing",
      description: "Each names its own hazard: behavioral predictive control risks optimism, treating a covariance estimated from finite data as exact, while consistent model chasing, a worst-case design for adversarial disturbances, risks the transient paid while its set of consistent models is still large.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-extremum-seeking-control",
      description: "Behavioral predictive control re-optimizes inputs each step through a convex problem over feedforward or disturbance affine feedback policies, whereas extremum seeking control behaves on average like gradient descent, settling near a merely local extremum with a residual oscillation from its dither.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-risk-sensitive-control-renyi-divergence",
      description: "Stochastic behavioral predictive control predicts by conditioning on trajectory data and derives a finite-sample confidence bound covering aleatoric and epistemic uncertainty, whereas risk-sensitive control as Rényi divergence minimization lets a single parameter set the controller's attitude to rare outcomes.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-pac-bayes-controller-learning",
      description: "Stochastic behavioral predictive control predicts by conditioning, using the sample covariance of trajectory data, and derives a finite-sample confidence bound, whereas PAC-Bayes controller learning bounds, with high probability, the expected cost of a controller drawn from a posterior over a controller class.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
