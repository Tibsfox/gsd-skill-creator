/**
 * Discounted Optimal Control Stability Loss -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2508.19599 (2025).
 *
 * @module departments/adaptive-systems/concepts/discounted-optimal-control-stability-loss
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 92 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const discountedOptimalControlStabilityLoss: RosettaConcept = {
  id: "adaptive-systems-discounted-optimal-control-stability-loss",
  name: "Discounted Optimal Control Stability Loss",
  domain: 'adaptive-systems',
  description:
    "The state feedback minimizing a discounted quadratic cost, the sum over time of gamma^k times a penalty on state and input, need not stabilize a linear plant. Cheap distant costs let the optimum tolerate a growing state: the discounted problem is the undiscounted one for the plant scaled by sqrt(gamma), which guarantees only closed-loop poles inside radius 1/sqrt(gamma). Without discounting, stabilizability and detectability make the optimal loop stable; with a small discount factor they are not enough in general. For deterministic, discrete linear time-invariant systems with infinite-horizon discounted quadratic cost, de Brusse, Daafouz, Granzotto, Postoyan and Nesic review stability conditions based on the optimal value function and highlight their conservatism, then propose novel (necessary and) sufficient conditions, still based on the optimal value function, that guarantee stability of the origin for the optimal closed loop (arXiv 2508.19599, 2025). When the optimal law is not stabilizing, they give linear matrix inequality-based conditions and a variant of policy iteration to construct stabilizing near-optimal static state-feedback laws. Distinct from cost controllability for predictive control, which bounds finite-horizon optimal cost by stage cost so short-horizon MPC stabilizes, this concept shows discounting can make the optimal law itself destabilizing.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, scipy.linalg.solve_discrete_are solves the discounted Riccati equation when given sqrt(gamma)*A and sqrt(gamma)*B, since the discounted problem is the undiscounted one for that scaled plant. The gain K = gamma*inv(R + gamma*B.T@P@B)@B.T@P@A follows, and np.abs(np.linalg.eigvals(A - B@K)).max() above 1 flags an optimal law that fails to stabilize; a sweep over gamma finds the threshold.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, Eigen stores A, B, Q and R as Eigen::MatrixXd, and a loop iterates the discounted Riccati map P = Q + gamma*A'PA - gamma^2*A'PB(R + gamma*B'PB)^-1*B'PA until it stops changing. Eigen::EigenSolver on A - BK returns the closed-loop poles, and a constrained policy-iteration loop alternates a Lyapunov solve to evaluate a gain with an improvement step, keeping only gains whose poles stay inside the unit circle.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the scalar case fits in a few forms: (defun riccati-step (p) ...) returns q + gamma*a^2*p - (gamma*a*b*p)^2/(r + gamma*b^2*p), a fixed-point loop iterates it, and (defun gain (p) ...) gives K. Mapping a lambda that returns |a - b*K| over a list of discount factors prints where the closed-loop pole crosses 1, so the destabilizing range of gamma appears as plain data.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-cost-controllability-predictive-control",
      description: "Both ask when optimizing a cost delivers closed-loop stability: cost controllability bounds finite-horizon optimal cost by stage cost so short-horizon MPC stabilizes, while discounting an infinite-horizon cost can make the optimal law itself destabilizing.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "Value-function stability conditions are Lyapunov arguments: without discounting the optimal value falls by the stage cost each step, but with discount gamma it falls only where the stage cost exceeds (1 - gamma) times the value.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-turnpike-property-strict-dissipativity",
      description: "Both concern what optimality implies about long-run behaviour: under strict dissipativity optimal trajectories stay near a reference solution for most of a long horizon, whereas heavy discounting can let the optimal closed-loop state diverge.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-risk-sensitive-control-renyi-divergence",
      description: "Both show that one parameter of the criterion reshapes the optimal controller: the risk-sensitivity parameter sets its attitude to risk, while the discount factor sets its myopia and, when small, whether it stabilizes at all.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
