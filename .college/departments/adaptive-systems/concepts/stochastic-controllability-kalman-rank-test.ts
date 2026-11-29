/**
 * Stochastic Controllability Kalman Rank Test -- adaptive-systems concept (October-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2610.14975 (2026).
 *
 * @module departments/adaptive-systems/concepts/stochastic-controllability-kalman-rank-test
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 22 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const stochasticControllabilityKalmanRankTest: RosettaConcept = {
  id: "adaptive-systems-stochastic-controllability-kalman-rank-test",
  name: "Stochastic Controllability Kalman Rank Test",
  domain: 'adaptive-systems',
  description:
    "Controllability asks whether admissible controls can steer a system's state from any start to any target. For a deterministic linear system dx/dt = Ax + Bu the answer is a finite algebraic test: it is controllable exactly when the Kalman matrix [B, AB, ..., A^(n-1)B] has rank n, and when the rank falls short some combination of the states evolves untouched by every input. With noise the property splits, since one may ask to reach a target exactly or only arbitrarily closely, and to reach zero or an arbitrary random target. The paper classifies approximate, approximate null, exact null and exact controllability for finite-dimensional linear stochastic systems with constant coefficients and multidimensional Brownian noise: a finite decreasing sequence of subspaces defines a common geometric obstruction whose vanishing characterizes the two approximate properties and exact null controllability, while exact controllability to arbitrary random targets additionally requires the joint diffusion-control matrix to be surjective; finite rank tests in the original coefficients follow, with a Kalman-type full-rank condition for exact controllability under surjectivity (arXiv 2610.14975, 2026). Distinct from the estimation-control duality concepts, which invoke controllability only as the mirror image of observability, this concept defines it, gives its rank tests and separates the notions that noise creates.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python builds the Kalman matrix with numpy: K = np.hstack([np.linalg.matrix_power(A, k) @ B for k in range(n)]), and np.linalg.matrix_rank(K) == n is the test. For the double integrator A = [[0, 1], [0, 0]], B = [[0], [1]] the rank is 2. scipy.linalg.expm with a quadrature gives the Gramian, whose inverse yields the minimum-energy input, and a second matrix_rank call on a diffusion-control matrix checks surjectivity.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds A and B as Eigen::MatrixXd and fills the n by n*m Kalman matrix block by block: K.block(0, k*m, n, m) = P, then P = A * P, starting from P = B. Eigen::FullPivLU<Eigen::MatrixXd> lu(K) with lu.setThreshold(tol) returns lu.rank(); the explicit threshold matters because rank is fragile in floating point. The same call on a diffusion-control matrix tests surjectivity, which means rank equal to the number of rows.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the reachable subspace grows as a list of basis vectors. Start from the columns of B, apply A to the newest vectors, and keep a vector only if subtracting its projections onto the list leaves a nonzero remainder. The recursion (grow basis frontier) stops when the frontier is empty, after at most n rounds, and (= (length basis) n) is the controllability test. Exact rationals keep the rank decision free of rounding error.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-nonlinear-filter-stability-duality",
      description: "Filter-stability duality uses controllability as the mirror image of observability, while this concept supplies the definition and the finite rank tests that the duality takes for granted, and adds the refinements that noise creates.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-controller-identifiability-regret",
      description: "An adaptive linear-quadratic regulator learns the state and input matrices while it controls, and the regulator it aims for exists only when the input can stabilize the state, which a passed controllability rank test guarantees.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-functional-identifiability",
      description: "Identifiability asks whether distinct dynamics give distinct observations, and controllability asks whether inputs can reach every state; both are structural tests computed from the model's equations before any data or controller exists.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-stochastic-behavioral-predictive-control",
      description: "Behavioral data-driven control represents a linear system by its recorded trajectories, and the fundamental lemma that justifies this assumes a controllable system, the assumption that this concept's rank test checks from a model.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
