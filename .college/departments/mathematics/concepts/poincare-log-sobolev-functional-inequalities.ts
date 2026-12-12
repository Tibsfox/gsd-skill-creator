/**
 * Poincare Log-Sobolev Functional Inequalities -- mathematics concept (November-2026 arXiv, Calculus wing).
 *
 * Source: arXiv:2611.07785 (2026).
 *
 * @module departments/mathematics/concepts/poincare-log-sobolev-functional-inequalities
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 72 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const poincareLogSobolevFunctionalInequalities: RosettaConcept = {
  id: "math-poincare-log-sobolev-functional-inequalities",
  name: "Poincare Log-Sobolev Functional Inequalities",
  domain: 'mathematics',
  description:
    "A functional inequality bounds how far a function is from constant under a probability measure pi by the average size of its gradient. The Poincare inequality with constant C says Var(f) is at most C times E|grad f|^2; the logarithmic Sobolev inequality says Ent(f^2) is at most 2C times E|grad f|^2, where Ent(g) = E[g log g] - E[g] log E[g]. For the overdamped Langevin diffusion dX = -grad V(X) dt + sqrt(2) dB, with stationary law pi proportional to exp(-V), the gradient term sets the rate at which variance or relative entropy is dissipated, so a Poincare inequality makes variances of observables decay at least as fast as exp(-2t/C), and a log-Sobolev inequality does the same for relative entropy. Log-Sobolev implies Poincare, and both pass to product measures without loss in the constant. Sam Power's informal introduction (arXiv 2611.07785, 2026) develops them through the Langevin diffusion: what they imply about convergence to equilibrium, how they transform and compose under natural operations, and how they interface with classical probabilistic approaches. Distinct from Bakry-Emery curvature-dimension, which gives a curvature criterion from which such inequalities can be derived; this concept is the inequalities themselves.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In NumPy the Poincare inequality is checked by Monte Carlo: draw x = rng.standard_normal(10**6) and compare np.var(f(x)) with np.mean(fprime(x)**2) for several test functions; for the Gaussian the ratio never exceeds the constant 1. An Euler-Maruyama loop x += -gradV(x)*h + np.sqrt(2*h)*noise simulates the Langevin diffusion, and a log-plot of the variance of an evolved observable against time has slope at most -2/C.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ simulates many Langevin particles held in a std::vector of double, advancing each by an Euler-Maruyama step with std::normal_distribution noise; the gradient of the potential is a templated functor, so the call inlines. Averaging an observable over particles sharing a start gives its evolved value there; a least-squares fit of the log variance of these averages over stationary starts against time estimates the decay rate, which a Poincare constant C bounds below by 2/C.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the two sides of the inequality are functionals: (variance f sampler) and (dirichlet-energy f sampler), where the derivative comes from a symbolic differentiator applied to the s-expression of f. (poincare-ratio f) divides them, and mapping it over the test expressions x, (* x x) and (expt x 3) under a Gaussian sampler returns about 1, 1/2 and 5/9, each at most the Poincare constant 1 of the standard Gaussian.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-bakry-emery-curvature-dimension",
      description: "The Bakry-Emery condition is a curvature criterion from which Poincare and log-Sobolev inequalities can be derived; this concept states the inequalities themselves and the convergence to equilibrium they give, whatever route proves them.",
    },
    {
      type: "cross-reference",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "Mean-field Langevin dynamics is one process whose convergence is stated through a log-Sobolev inequality; this concept defines that inequality and explains why it yields exponential decay of relative entropy.",
    },
    {
      type: "cross-reference",
      targetId: "math-contracting-transport-maps",
      description: "A 1-Lipschitz transport map carries a Poincare or log-Sobolev inequality from the model measure to the target without enlarging the constant, one of the transformation rules for these inequalities.",
    },
    {
      type: "cross-reference",
      targetId: "math-entropic-curvature-displacement-convexity",
      description: "Entropic curvature measures how entropy bends along transport geodesics, and a positive bound of that kind is another route, beside Bakry-Emery, to the Poincare-type inequalities defined here.",
    },
    {
      type: "cross-reference",
      targetId: "math-superconcentration-chaos-equivalence",
      description: "The Poincare inequality bounds Var(f) by C times the mean squared gradient; the superconcentration-chaos equivalence covers functionals where that bound is far from sharp, proving for Poisson point processes that such low variance is equivalent to chaotic decorrelation under small resampling.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
