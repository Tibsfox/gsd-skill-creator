/**
 * Essential Convergence Rate -- mathematics concept (arXiv 18-month scan 3 2025-2026, Calculus wing).
 *
 * Source: arXiv:2512.23317 (2025).
 *
 * @module departments/mathematics/concepts/essential-convergence-rate
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 91 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const essentialConvergenceRate: RosettaConcept = {
  id: "math-essential-convergence-rate",
  name: "Essential Convergence Rate",
  domain: 'mathematics',
  description:
    "A continuous-time model of an optimization method is an ordinary differential equation whose solution x(t) drives an objective f toward its minimum; gradient flow, dx/dt = -grad f(x), is the basic example, and for convex f it guarantees f(x(t)) - min f at most |x0 - x*|^2/(2t). A convergence rate says how fast that gap shrinks as t grows. Such a rate is not intrinsic: substituting t = tau(s) for an increasing tau traces the same path on a faster clock, so an exponentially growing tau makes gradient flow converge exponentially on every convex function. Discretization takes the speed-up back, because Euler steps of size h on the rescaled equation act like steps of size h*tau'(s) on the original, and stability caps those near 2/L for an L-smooth objective. To eliminate this ambiguity the paper introduces the essential convergence rate (arXiv 2512.23317, 2025) and proves that, under appropriate assumptions on discretization, no method obtained by discretizing an ODE can achieve a faster rate than its essential convergence rate. Distinct from z-transform rate asymptotics, which read rates of discrete iterations from generating-function singularities, this concept treats rates of continuous-time models, which a change of clock alters at will.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, scipy.integrate.solve_ivp integrates gradient flow dx/dt = -grad f(x) and a rescaled copy dy/ds = -tau'(s) grad f(y) on a numpy quadratic, showing one path traced on two clocks. A loop of explicit Euler steps then shows that only the product h*tau'(s) matters: once it passes 2/L the iterates blow up, so the apparent speed-up of the ODE never reaches the iteration count.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a templated stepper takes the vector field as a lambda over Eigen::VectorXd and applies explicit Euler with step h. Run on f(x) = (x1^2 + 10*x2^2)/2 under several constant rescalings c, it logs error per iteration into a std::vector; runs with equal c*h give identical curves and the best contraction stays at 9/11, so a constant rescaling only relabels the step size.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a continuous-time model is a function from state to velocity, and a rescaling is the higher-order function (rescale field dtau), returning (lambda (s y) (scale (funcall dtau s) (funcall field y))). An Euler stepper is a fold over step sizes, so a REPL session confirms that Euler on the rescaled field with step h equals Euler on the original with step h times dtau(s).",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-z-transform-convergence-rate-asymptotics",
      description: "The z-transform reads the rate of a discrete iteration from the singularity of its generating function; the essential convergence rate addresses the step before, which continuous-time rate can survive discretization into such an iteration.",
    },
    {
      type: "cross-reference",
      targetId: "math-kurdyka-lojasiewicz-convergence-analysis",
      description: "KL analysis derives per-iteration rates for the sequence of a descent method from the KL exponent of its potential; the time-rescaling caveat says a rate stated for a gradient flow compares with such sequence rates only once ODE time is tied to iteration count.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Both treat an optimizer as a dynamical system; the feedback view certifies discrete-time rates directly, while this concept warns that rates stated for the continuous-time version are not fixed until the clock is.",
    },
    {
      type: "cross-reference",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "Mean-field Langevin dynamics is analysed as a continuous-time gradient flow over measures; any convergence rate stated in that time carries the same rescaling ambiguity, which is settled only when the flow is discretized into an algorithm with an admissible step size.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
