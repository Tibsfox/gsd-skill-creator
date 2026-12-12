/**
 * Optimization Algorithms as Feedback Systems -- adaptive-systems concept (October-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2610.23206 (2026).
 *
 * @module departments/adaptive-systems/concepts/optimization-algorithms-as-feedback-systems
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 21 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const optimizationAlgorithmsAsFeedbackSystems: RosettaConcept = {
  id: "adaptive-systems-optimization-algorithms-as-feedback-systems",
  name: "Optimization Algorithms as Feedback Systems",
  domain: 'adaptive-systems',
  description:
    "A first-order optimization method is a feedback loop: its update rule is a linear dynamical system whose input is the gradient evaluated at its own output. A class of objectives, such as smooth strongly convex functions, is then described by quadratic inequalities on its gradients (integral quadratic constraints), and a convergence guarantee becomes a robust-stability certificate computed by semidefinite programming; the failure mode is a step rule that some admissible objective destabilizes. The paper models methods as linear systems over finite-time intervals in feedback with the gradient nonlinearity, characterizes the class by discrete-time Zames-Falb integral quadratic constraints, and uses a robust H2 control framework to obtain convex semidefinite programs certifying tight worst-case bounds on the terminal distance to the optimizer; it also gives a convex synthesis procedure for a transient-optimal method that achieves the optimal finite-horizon bounds and guarantees error reduction over any prescribed number of steps, and extends to delayed gradient measurements (arXiv 2610.23206, 2026). Distinct from the circle criterion, which certifies a hardware loop of a linear plant and a static sector-bounded nonlinearity, this concept treats the algorithm itself as the loop, replaces the sector by Zames-Falb constraints, bounds finite-horizon error and designs the method as a controller.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python states the certificate as a semidefinite program in cvxpy. For gradient descent with step a on the class with constants m and L, declare lam >= 0 and rho2, form the symmetric matrix [[1 - rho2 - lam*m*L, -a + lam*(m+L)/2], [-a + lam*(m+L)/2, a*a - lam]], require it to be negative semidefinite and minimise rho2. With m = 1, L = 10, a = 2/11 the solver returns rho2 = 81/121, the square of the worst-case rate 9/11.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ checks the same certificate with Eigen. Fill an Eigen::Matrix2d from the step, a multiplier and a trial squared rate, call Eigen::SelfAdjointEigenSolver, and accept the rate when the largest eigenvalue is below a small tolerance. Bisection on the squared rate, with the multiplier set to the step squared, converges to 81/121 for m = 1, L = 10, step 2/11. A loop over curvatures 1 and 10 confirms that quadratics attain it.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the method is data. A list such as (:next (- x (* a g)) :query x) is the linear part, and the gradient is a closure supplied as the feedback. (close-loop method grad) returns the iteration as a function, and (worst-ratio method '(1 10) n) maps it over the extreme curvatures to give the n-step error ratio. Because the method is a list, a synthesis routine can rewrite its coefficients and re-run the certificate.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "The certificate for the algorithm-as-loop is a quadratic function that shrinks along the iterates for every admissible gradient, which is Lyapunov's direct method applied to an update rule instead of a physical system.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-extremum-seeking-control",
      description: "Extremum seeking builds a feedback loop that optimizes a measured performance without a model, while this concept runs the reading backwards and treats an existing optimization algorithm as a feedback loop to be certified.",
    },
    {
      type: "cross-reference",
      targetId: "math-kurdyka-lojasiewicz-convergence-analysis",
      description: "Both certify optimization algorithms through a function tracked along the iterates: the Kurdyka-Lojasiewicz analysis proves that the whole sequence converges, whereas this framework computes worst-case finite-horizon bounds over a function class by semidefinite programming.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-turnpike-property-strict-dissipativity",
      description: "An integral quadratic constraint acts as a quadratic supply rate for the gradient block, so the stability certificate is a dissipation inequality, the same storage-and-supply bookkeeping that strict dissipativity brings to turnpike analysis.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-stochastic-approximation-tail-regimes",
      description: "Optimization algorithms as feedback systems certifies tight worst-case bounds on a method's terminal distance to the optimizer by semidefinite programming, whereas stochastic approximation tail regimes shows that a random operator occasionally expanding distances can make errors heavy-tailed though the average operator contracts.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
