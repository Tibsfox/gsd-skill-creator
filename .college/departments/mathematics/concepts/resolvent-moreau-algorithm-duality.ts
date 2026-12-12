/**
 * Resolvent Moreau Algorithm Duality -- mathematics concept (October-2026 arXiv, Calculus wing).
 *
 * Source: arXiv:2610.29548 (2026).
 *
 * @module departments/mathematics/concepts/resolvent-moreau-algorithm-duality
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 60 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const resolventMoreauAlgorithmDuality: RosettaConcept = {
  id: "math-resolvent-moreau-algorithm-duality",
  name: "Resolvent Moreau Algorithm Duality",
  domain: 'mathematics',
  description:
    "The resolvent of a set-valued operator A is J_A = (Id + A)^(-1); when A is the subdifferential of a convex function f it is the proximal map, sending x to the minimiser of f(u) + |u - x|^2/2. Moreau's decomposition x = prox_f(x) + prox_f*(x) splits a point between a function and its convex conjugate, and its operator form J_A + J_(A^-1) = Id follows by rearranging inclusions, with no convexity used. Proximal algorithms such as forward-backward and Douglas-Rachford splitting are built from resolvents. Calcan, De Marchi and Lindstrom (arXiv 2610.29548, 2026) show that the known primal-dual relationships between forward-backward splitting and Tseng's alternating minimization algorithm, and between the Douglas-Rachford method and ADMM, hold generically and irrespective of problem assumptions: monotonicity, weak monotonicity, Lipschitz continuity and injectivity of linear operators are all shown to be unnecessary. They also reveal a novel pairing of backward-backward splitting with a special instance of the alternating minimization algorithm, and their experiments show the backward-backward splitting-based approach reliably outperforming the FISTA and SR3 algorithms for the LASSO problem. Distinct from Bregman projection, which covers Legendre-conjugate duality between two divergence projections for a convex potential, this concept places duality between whole algorithm schemes.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy a proximal map is a one-line function: np.sign(x) * np.maximum(np.abs(x) - lam, 0) is soft-thresholding, the prox of lam*|x|, and np.clip(x, -lam, lam) is the projection that is the prox of its conjugate. A short script asserts with np.allclose that the two sum to x on random vectors (Moreau's decomposition), then runs forward-backward splitting on a small LASSO and compares the answer with sklearn's Lasso.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ models a resolvent as a callable: one functor per term whose operator() takes an Eigen::VectorXd by const reference, so forward-backward, Douglas-Rachford and ADMM become loops templated on two such functors. A short program wraps any functor P in a Dual adaptor returning x - P(x), the resolvent of the inverse operator, runs a splitting loop with soft-thresholding and with its Dual, and prints each fixed-point residual.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a resolvent is a closure and duality is a higher-order function: (defun dual (j) (lambda (x) (- x (funcall j x)))) maps the resolvent of A to the resolvent of its inverse. With (soft 1) a soft-thresholding closure, (funcall (dual (soft 1)) 3) returns 1, the clip of 3 to [-1, 1], and applying dual twice gives back the original map. Algorithms compose such closures, so a scheme and its dual partner differ by a rewrite.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "math-bregman-projection",
      description: "Bregman projection pairs two divergence projections through the Legendre conjugate of a convex potential; resolvent duality pairs two whole iterative schemes through an identity linking an operator's resolvent to its inverse's, with convexity not required.",
    },
    {
      type: "cross-reference",
      targetId: "math-discrete-convex-analysis",
      description: "Discrete convex analysis rebuilds convexity for functions on integer points, a theory about functions; resolvent duality instead relates the operators and algorithms that solve a problem, and persists when convexity is absent.",
    },
    {
      type: "analogy",
      targetId: "math-optimal-transport",
      description: "Kantorovich duality pairs transport plans with dual potentials, and Sinkhorn's rescalings are alternating maximisation of the entropic dual and alternating projections on the primal; resolvent duality treats such alternating-versus-proximal pairings at the level of operators.",
    },
    {
      type: "cross-reference",
      targetId: "math-kurdyka-lojasiewicz-convergence-analysis",
      description: "Both work beyond convexity: Kurdyka-Lojasiewicz analysis proves that an algorithm's whole sequence converges, whereas resolvent duality identifies which proximal and alternating-minimization algorithms are one iteration seen from the primal and dual sides.",
    },
    {
      type: "cross-reference",
      targetId: "math-proximal-regret-correlated-equilibria",
      description: "Resolvent Moreau duality pairs forward-backward splitting with Tseng's alternating minimization and Douglas-Rachford with ADMM; proximal regret correlated equilibria give proximal operators a game-theoretic use, a regret strictly between external and swap regret whose vanishing leads convex-game play to proximal correlated equilibria.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
