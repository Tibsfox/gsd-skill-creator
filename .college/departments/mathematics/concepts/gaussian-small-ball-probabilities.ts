/**
 * Gaussian Small Ball Probabilities -- mathematics concept (November-2026 arXiv, Geometry wing).
 *
 * Source: arXiv:2611.17071 (2026).
 *
 * @module departments/mathematics/concepts/gaussian-small-ball-probabilities
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 75 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const gaussianSmallBallProbabilities: RosettaConcept = {
  id: "math-gaussian-small-ball-probabilities",
  name: "Gaussian Small Ball Probabilities",
  domain: 'mathematics',
  description:
    "A Gaussian small ball probability is the probability that a centred Gaussian vector G lies in a small symmetric convex set, a body K scaled by a small factor eps. When K is the unit ball of a norm it is the chance that the norm of G is at most eps, and by polarity it is the lower tail of the supremum of the Gaussian process indexed by the polar body of K. In n dimensions it decays like the power eps^n, but in infinite dimensions it collapses exponentially: for Brownian motion on [0,1] in the sup norm, -log P is asymptotic to pi^2/(8 eps^2). The paper (arXiv 2611.17071, 2026) establishes a sharp two-sided characterization of Gaussian small ball probabilities, involving both metric entropy and local widths of the underlying convex body, which yields an explicit chaining-type description of lower quantiles of Gaussian processes and a general comparison inequality for convex sets. Distinct from generic chaining, which bounds the expected supremum of a process through the multiscale geometry of its index set, this concept covers the probability that the supremum is unusually small.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the simplest cases are exact: for a standard Gaussian vector in R^n the cube of half-width eps has probability math.erf(eps / math.sqrt(2)) ** n, and the Euclidean ball has scipy.stats.chi2.cdf(eps**2, df=n). A short numpy program draws rng.standard_normal((N, n)), takes np.abs(G).max(axis=1), compares the fraction at most eps with the formula, and plots -log p against n to show the exponent growing linearly.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ takes the cube probability from std::erf in the cmath header; because it decays exponentially in n, the program sums n * std::log1p(-std::erfc(eps / std::sqrt(2.0))) instead of multiplying. A Monte Carlo check fills a std::vector of doubles from std::normal_distribution driven by std::mt19937_64, finds the largest absolute coordinate with std::max_element and a comparator, and counts how often it is at most eps.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Common Lisp a discretised Brownian path is a list built by accumulating Gaussian steps of variance 1/m, and its sup norm is (reduce #'max (mapcar #'abs path)). Counting with count-if how many of many paths have that value at most eps estimates the small ball probability; printing (- (log p)) beside (/ (* pi pi) (* 8 eps eps)) for shrinking eps shows the exponent growing like the inverse square of eps.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-generic-chaining-majorizing-measures",
      description: "Generic chaining characterises the expected supremum of a Gaussian process by the multiscale geometry of its index set; small ball probabilities ask for the lower tail of that same supremum, which the expected value does not determine.",
    },
    {
      type: "cross-reference",
      targetId: "math-tail-integral-moment-representation",
      description: "The tail-integral formula applied to 1/X writes a negative moment of a positive variable as an integral of its lower tail, so small ball estimates decide which negative moments of a Gaussian norm are finite.",
    },
    {
      type: "cross-reference",
      targetId: "math-measure-quantization",
      description: "By Anderson's inequality every ball of radius eps has Gaussian measure at most the centred small ball probability, so n quantization points cover little mass until n is comparable to its reciprocal, which bounds the quantization error from below.",
    },
    {
      type: "cross-reference",
      targetId: "math-poincare-log-sobolev-functional-inequalities",
      description: "The logarithmic Sobolev inequality for the Gaussian measure yields Gaussian concentration around the typical size of a supremum; the small ball regime, far below that size, is a lower-tail question that concentration alone does not settle.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
