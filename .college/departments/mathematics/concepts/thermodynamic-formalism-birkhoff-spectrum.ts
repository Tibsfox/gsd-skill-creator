/**
 * Thermodynamic Formalism Birkhoff Spectrum -- mathematics concept (September-2026 arXiv, Complex Analysis wing).
 *
 * Source: arXiv:2609.20036 (2026).
 *
 * @module departments/mathematics/concepts/thermodynamic-formalism-birkhoff-spectrum
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 56 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const thermodynamicFormalismBirkhoffSpectrum: RosettaConcept = {
  id: "math-thermodynamic-formalism-birkhoff-spectrum",
  name: "Thermodynamic Formalism Birkhoff Spectrum",
  domain: 'mathematics',
  description:
    "The Birkhoff average of an observable phi along the orbit of a point x under a map T is the limit of (phi(x) + phi(Tx) + ... + phi(T^(n-1)x))/n. For an ergodic measure almost every point gives the same value, yet other values occur on null level sets that can have positive Hausdorff dimension; the Birkhoff spectrum sends each value alpha to the dimension of its level set. Thermodynamic formalism computes it: pressure is the supremum over invariant measures of entropy plus the integral of a potential, its maximisers are equilibrium measures, and a conditional variational principle writes the spectrum as the supremum of entropy divided by Lyapunov exponent over invariant measures on which phi integrates to alpha. Parabolic maps have indifferent periodic points, where the uniform expansion behind the classical theory fails. For parabolic rational maps the paper (arXiv 2609.20036, 2026) establishes a conditional variational principle and proves real analyticity and strict monotonicity of the Birkhoff spectrum, with a unique measure attaining the supremum, on a certain region. Distinct from the Perron-Frobenius flow semigroup, which transports densities to decide almost global attractivity, this concept adds pressure, equilibrium measures and a dimension spectrum of level sets.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy the model case is a shift on finitely many symbols: put the weights exp(q * phi_i) into a transition matrix, take the pressure P(q) as the log of its largest eigenvalue from np.linalg.eigvals, differentiate numerically for the average alpha(q), and tabulate the entropy P(q) - q * alpha(q) over a grid of q. Simulate orbits from random digits, because x -> 2x mod 1 in float64 hits 0 after about 53 steps.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds the weighted transition matrix in an Eigen::MatrixXd and gets the pressure by power iteration: multiplying and renormalising a vector converges to the Perron eigenvalue, whose logarithm is P(q), and its eigenvectors assemble the equilibrium measure. Orbits are simulated as symbol sequences from std::mt19937_64 with std::bernoulli_distribution, keeping Birkhoff sums as std::uint64_t counts so averages are exact ratios.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Lisp treats pressure as a function-returning function: (pressure phi) yields a closure in q, and (derivative f) and (legendre f grid) are combinators whose composition is the spectrum. Exact rationals give orbit averages without round-off: (loop for x = 1/7 then (mod (* 2 x) 1) repeat 3 sum (if (>= x 1/2) 1 0)) returns 1, hence the Birkhoff average 1/3 along the orbit of 1/7 under doubling.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "math-perron-frobenius-flow-semigroup",
      description: "The Perron-Frobenius semigroup pushes densities forward along a flow; thermodynamic formalism uses a weighted relative for maps, the Ruelle transfer operator, whose leading eigenvalue for an expanding map is the exponential of the pressure.",
    },
    {
      type: "dependency",
      targetId: "math-fractal-geometry",
      description: "Iterating z^2 + c, the map behind the Mandelbrot set, produces the Julia sets that carry such spectra; at c = 1/4 the fixed point 1/2 has derivative 1, a standard example of a parabolic rational map.",
    },
    {
      type: "dependency",
      targetId: "math-perron-frobenius-centrality",
      description: "For a shift on finitely many symbols with a potential depending on one symbol, pressure is the logarithm of the Perron-Frobenius eigenvalue of a weighted transition matrix, the same theorem that makes eigenvector centrality well-posed.",
    },
    {
      type: "analogy",
      targetId: "math-information-geometry",
      description: "The equilibrium measures of the potentials q*phi behave like an exponential family with pressure as log-partition function: its derivative in q is the mean of phi, and P(q) - q*P'(q) is the entropy of the equilibrium measure.",
    },
    {
      type: "cross-reference",
      targetId: "math-shrinking-target-recurrence-dimension",
      description: "The Birkhoff spectrum sends each orbit-average value to the Hausdorff dimension of its level set; shrinking target and recurrence dimension theory finds that dimension for sets of orbits that enter a shrinking ball or return near their start infinitely often.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
