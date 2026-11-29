/**
 * Quantitative Gamma Convergence -- mathematics concept (October-2026 arXiv, Calculus wing).
 *
 * Source: arXiv:2610.06645 (2026).
 *
 * @module departments/mathematics/concepts/quantitative-gamma-convergence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 62 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const quantitativeGammaConvergence: RosettaConcept = {
  id: "math-quantitative-gamma-convergence",
  name: "Quantitative Gamma Convergence",
  domain: 'mathematics',
  description:
    "Gamma-convergence is De Giorgi's notion of convergence for a sequence of functionals F_n, built so that minimisers pass to the limit. F_n Gamma-converges to F when, for every x, every sequence x_n tending to x has liminf F_n(x_n) at least F(x), and some recovery sequence attains F(x) in the limit. If the family is equi-coercive, minimum values converge and limits of minimisers of F_n minimise F. Dominguez and Milman (arXiv 2610.06645, 2026) make it quantitative by combining it with Gagliardo's work on relative completions in interpolation theory. A central new tool is the extrapolation of variational K-functionals, which associates to an arbitrary family of functionals a dynamic penalty method that simultaneously characterizes their Gamma-limits and yields explicit rates of convergence for minimizers; for discrete approximations of the Rudin-Osher-Fatemi image model, the regularity of the observed image that guarantees a prescribed optimal rate is measured by the decay of these K-functionals. Their methods also unify, and considerably extend, classical pointwise convergence and Gamma-versions of the Bourgain-Brezis-Mironescu and Maz'ya-Shaposhnikova formulae. Distinct from measure quantization, which studies the limit of one minimisation problem as the number of points grows, this concept is a notion of convergence for whole families of functionals, with rates for their minimisers.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy a Gamma-limit is probed numerically: evaluate F_n on a fine grid, take a running minimum over a small window around each x with scipy.ndimage.minimum_filter, and watch the envelopes settle as n grows and the window shrinks. For rates, solve a discretised Rudin-Osher-Fatemi problem with skimage's denoise_tv_chambolle on successively finer grids and fit the slope of log error against log mesh size with np.polyfit.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds a discretised functional as a functor over an Eigen::VectorXd and a family F_t as a class template parameter or a constructor argument t. A short program minimises (x-2)^2 + t*max(x-1,0)^2 by a few Newton steps for t = 1, 9 and 99, prints the gap to the constrained minimiser 1, and confirms it equals 1/(1+t); the same loop run over mesh sizes gives an empirical rate for a one-dimensional total-variation model.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a family of functionals is a function returning closures: (penalised f g) yields (lambda (tt) (lambda (x) (+ (funcall f x) (* tt (funcall g x))))). A K-functional is then a higher-order operator, (k-functional f g), mapping tt to the minimum of that closure over a grid of x; tabulating it for nonnegative g shows a nondecreasing concave function of tt, and a short loop reads off how fast it approaches its limit as tt tends to zero (zero when min f is 0).",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-measure-quantization",
      description: "Measure quantization follows a single minimisation problem as the number of points grows and obtains an asymptotic rate; quantitative Gamma-convergence is a general framework for limits of families of functionals, with rates for their minimisers.",
    },
    {
      type: "cross-reference",
      targetId: "math-dual-space-interpolation",
      description: "Dual-space interpolation fits a function to data by matching conditions such as point values and derivatives; the K-functionals used here come from interpolation of function spaces, a different theory that measures regularity between two spaces.",
    },
    {
      type: "cross-reference",
      targetId: "math-optimal-transport",
      description: "The JKO scheme of optimal transport obtains a gradient flow as the limit of minimisation problems indexed by a time step; Gamma-convergence is the general theory of when minimisers of a family of functionals converge.",
    },
    {
      type: "cross-reference",
      targetId: "math-resolvent-moreau-algorithm-duality",
      description: "The Rudin-Osher-Fatemi minimiser is the proximal map of total variation applied to the observed image, one instance of the resolvents from which the algorithm-duality concept builds its schemes; the convergence rates here concern discrete approximations of that one model.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
