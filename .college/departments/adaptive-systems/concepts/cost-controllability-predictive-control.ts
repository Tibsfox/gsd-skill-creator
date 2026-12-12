/**
 * Cost Controllability Predictive Control -- adaptive-systems concept (November-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2611.14393 (2026).
 *
 * @module departments/adaptive-systems/concepts/cost-controllability-predictive-control
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 26 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const costControllabilityPredictiveControl: RosettaConcept = {
  id: "adaptive-systems-cost-controllability-predictive-control",
  name: "Cost Controllability Predictive Control",
  domain: 'adaptive-systems',
  description:
    "Cost controllability bounds what optimal control costs from a state by what the cheapest stage costs there: the finite-horizon optimal value V_N(x) is at most gamma times the minimal stage cost at x, for one constant gamma. In model predictive control (MPC), which applies the first input of each finite-horizon optimum and re-plans, this bound makes the optimal value decrease along the closed loop once the horizon suits gamma, so stability and a suboptimality estimate follow with no terminal cost or constraint; without it, a short horizon can fail to stabilise. The paper establishes cost controllability for maximal monotone control systems subject to input constraints, a class encompassing finite- and infinite-dimensional port-Hamiltonian systems with colocated input and output (arXiv 2611.14393, 2026). Its main result is that cost controllability holds globally with semiglobal exponential rate; moreover, under a coercivity condition, the MPC scheme without terminal conditions renders the equilibrium globally asymptotically stable with semiglobal exponential rate already for prediction horizon two. Distinct from the turnpike property, which uses strict dissipativity to keep long-horizon optimal trajectories near a reference solution: this concept bounds cost by stage cost to certify short-horizon closed loops.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python computes the horizon-N value of a linear-quadratic problem by backward Riccati recursion in NumPy: start from P = Q and iterate P = Q + A.T @ P @ A - A.T @ P @ B @ solve(R + B.T @ P @ B, B.T @ P @ A). The constant gamma for that horizon is the largest generalized eigenvalue from scipy.linalg.eigh(P, Q). A short script compares gamma with 2 and simulates the horizon-two closed loop to see whether the state decays.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds A, B, Q, R as Eigen matrices and runs the same backward recursion, solving for the gain with an LDLT factorisation. Eigen::GeneralizedSelfAdjointEigenSolver applied to (P, Q) returns the eigenvalues of P relative to Q; the largest is gamma for that horizon. A loop over N prints gamma and the spectral radius of A - B*K, showing the horizon from which the receding-horizon loop is stable.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a scalar problem is a closure: (make-step a lam) returns the value recursion p -> 1 + a*a*lam*p/(lam + p) for dynamics a*x + u and stage cost x*x + lam*u*u. Folding it N-1 times from p = 1 with reduce gives V_N divided by the cheapest stage cost, that is gamma for horizon N, as an exact rational. (mapcar #'gamma '(2 3 4)) lists the constants and a predicate tests whether the first is below 2.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-turnpike-property-strict-dissipativity",
      description: "Both analyse optimal control over a horizon: the turnpike route uses strict dissipativity to keep long-horizon optima near a reference solution, while cost controllability bounds optimal cost by stage cost so that short horizons already stabilise.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-stochastic-controllability-kalman-rank-test",
      description: "Controllability asks whether admissible controls can steer the state at all; cost controllability builds on it by pricing the steering, bounding the cost of driving the state to equilibrium by the stage cost.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-stochastic-behavioral-predictive-control",
      description: "Stochastic behavioral predictive control builds its predictions from input-output trajectories instead of a state-space model; cost controllability addresses the complementary question of when a receding-horizon loop without terminal conditions is stable.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "In the horizon-two argument the optimal value function acts as a Lyapunov function that decreases along the closed loop; recurrent Lyapunov functions relax that kind of decrease requirement to finite-time return to a sub-level set.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-discounted-optimal-control-stability-loss",
      description: "Cost controllability lets MPC without terminal conditions stabilize maximal monotone systems, under coercivity already at horizon two; discounted optimal control stability loss states when a discounted infinite-horizon optimum stabilizes and, when it does not, constructs stabilizing near-optimal feedback by policy iteration.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
