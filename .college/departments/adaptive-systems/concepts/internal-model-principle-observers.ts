/**
 * Internal Model Principle Observers -- adaptive-systems concept (October-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2610.08987, arXiv:2610.04343 (2026).
 *
 * @module departments/adaptive-systems/concepts/internal-model-principle-observers
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 19 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const internalModelPrincipleObservers: RosettaConcept = {
  id: "adaptive-systems-internal-model-principle-observers",
  name: "Internal Model Principle Observers",
  domain: 'adaptive-systems',
  description:
    "The internal model principle says that a system which tracks, rejects or predicts a signal must contain a copy of the dynamics that generate it. Treat the signal as the output of an exogenous generator and drive a stable system with it: the system's state settles onto a fixed function of the generator's state, an invariant subspace when both are linear and an invariant manifold when they are not. The driven system then acts as an observer of the generator, and a readout that reproduces the signal turns it, once the loop is closed, into an autonomous predictor carrying the generator's modes; the loop's remaining modes decide whether that predictor is stable. The primary paper reads reservoir computing this way, connecting linear signal generators to Luenberger observers and frequency-domain interpolation, nonlinear ones to Kazantzis-Kravaris/Luenberger observers and nonlinear moment matching, and explaining possible instability of trained predictors (arXiv 2610.08987, 2026). A second paper traces the forecasting ability of reservoirs to the observer internal model principle and derives an upper bound on the prediction error over a fixed forecast horizon (arXiv 2610.04343, 2026). Distinct from the self-tuning regulator, which adapts by re-estimating plant coefficients, this concept is a structural requirement on any tracker or predictor.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python writes generator and reservoir as NumPy matrices S, A, B and a signal map C. scipy.linalg.solve_sylvester(A, -S, -B @ C) returns Pi with Pi S = A Pi + B C, the steady-state map from generator state to reservoir state. The readout is W = C @ np.linalg.pinv(Pi), and np.linalg.eigvals(A + B @ W) lists the closed-loop modes: the eigenvalues of S must appear, and any other one outside the unit circle marks an unstable predictor.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps S, A, B and C as Eigen::MatrixXd. The Sylvester equation Pi S - A Pi = B C becomes one linear system through Eigen::kroneckerProduct, (S^T kron I - I kron A) vec(Pi) = vec(B C), solved with colPivHouseholderQr. A second least-squares solve gives the readout W with W Pi = C, and Eigen::EigenSolver on A + B * W returns the copy of the generator's spectrum plus the transverse modes that decide the predictor's stability.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the generator and the reservoir are closures that return their next value, so one driven step is (funcall reservoir (funcall generator)). Closing the loop is a single substitution: replace the generator closure with (lambda () (readout state)), and the same driver now runs the trained predictor. Driving two reservoirs from different initial states with one signal list and printing their difference checks synchronization.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-self-tuning-regulator",
      description: "A self-tuning regulator copes with unknown plant coefficients by re-estimating them at every step; the internal model principle instead names what any successful tracker or predictor must contain, a copy of the signal generator.",
    },
    {
      type: "analogy",
      targetId: "elec-disturbance-observer-based-control",
      description: "Disturbance-observer-based control estimates the disturbance acting on a plant and cancels the estimate at the input; an internal-model observer does the same for a structured signal by synchronizing to the generator that produces it.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-nonlinear-filter-stability-duality",
      description: "Both concern an estimator that forgets where it started: a driven reservoir synchronizes to the signal generator from any initial state, and a stable filter for a hidden Markov model forgets its initial prior.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-stochastic-behavioral-predictive-control",
      description: "Behavioral predictive control describes a system by the trajectories it can produce instead of a state-space model; readout training likewise builds a predictor from recorded signal trajectories, with the internal model left implicit in the closed loop.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-graded-information-processing-capacity",
      description: "Internal model principle observers read reservoir forecasting as a driven state settling onto a function of the generator's state, the loop's remaining modes deciding predictor stability, while graded information processing capacity derives capacity profiles of state-affine systems from covariance matrices satisfying Lyapunov equations.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-thermodynamic-lag-error-bound",
      description: "Internal model principle observers have a driven stable system settle onto a fixed function of the generator's state, while the thermodynamic lag error bound counts the lag of a finite-timescale relaxation as error, which only substantial dissipation or long-lived memory keeps small.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-cue-driven-synchronization-recall",
      description: "Internal model principle observers have a driven system settle onto a function of the generator's state, with remaining loop modes deciding predictor stability; cue-driven synchronization recall uses a finite cue to drive the state into the robust head of an octopus-like basin.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
