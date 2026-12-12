/**
 * Hamiltonian Large Deviations Quasipotential -- mathematics concept (October-2026 arXiv, Calculus wing).
 *
 * Source: arXiv:2610.27179 (2026).
 *
 * @module departments/mathematics/concepts/hamiltonian-large-deviations-quasipotential
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 61 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const hamiltonianLargeDeviationsQuasipotential: RosettaConcept = {
  id: "math-hamiltonian-large-deviations-quasipotential",
  name: "Hamiltonian Large Deviations Quasipotential",
  domain: 'mathematics',
  description:
    "A large deviation principle says the probability of an atypical outcome decays like exp(-I/eps) as eps tends to 0, with rate function I zero at the typical outcome. For a diffusion dX = b(X) dt + sqrt(eps) dW, substituting the WKB form u = exp(S/eps) into the backward Kolmogorov equation leaves, to leading order, a Hamilton-Jacobi equation with Hamiltonian H(x, p) = b(x) p + p^2/2. Its Legendre transform is the Lagrangian |x' - b(x)|^2/2, whose time integral is the action, the rate function on paths. Minimising the action over paths leaving a stable state defines the quasipotential, whose barrier height sets the exponential scale of escape times. Lecture notes by Cirigliano, Piñeros, Poggialini, Rotskoff and Vanden-Eijnden (arXiv 2610.27179, 2026) develop the theory by this one method in three regimes: small noise or large volume; long time with small noise, giving the quasipotential formalism for metastability; and long time at finite noise, via tilted generators. Distinct from Wasserstein gradient flow for Langevin dynamics, which describes where a stationary law concentrates at low temperature, this concept gives exponential rates of rare events for the dynamics itself.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy, Euler-Maruyama simulates dX = (X - X**3) dt + sqrt(eps) dW in one vectorised loop over many paths; a straight-line fit of log mean escape time from the left well against 1/eps with np.polyfit recovers the quasipotential barrier V(0), slope near 1/2. For the minimum action path, discretise the action 0.5 * sum((dx/dt - b)**2) * dt on a time grid and hand it to scipy.optimize.minimize with both endpoints fixed.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ suits the Monte Carlo side: std::mt19937_64 with std::normal_distribution drives an Euler-Maruyama loop, one std::thread per batch of paths, collecting first-passage times in a std::vector of doubles. A second routine holds a discretised path in another std::vector and runs gradient descent on the action sum, with the Lagrangian passed as a template functor so that the same minimiser serves a diffusion or a jump process.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the Hamiltonian is data: with H written as the s-expression (+ (* b p) (* 1/2 p p)), a small symbolic differentiator returns Hamilton's equations dx/dt = dH/dp and dp/dt = -dH/dx as new expressions, which a closure-based integrator then steps. In one dimension, solving H(x, p) = 0 for the nonzero root p and summing p dx along a grid from the stable state up to the barrier tabulates the quasipotential, so changing the model means changing one list.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "The Langevin concept locates where the stationary law concentrates as temperature falls; large deviation theory quantifies the dynamics around that point, the quasipotential giving the exponential cost and time scale of leaving a stable state.",
    },
    {
      type: "analogy",
      targetId: "math-thermodynamic-formalism-birkhoff-spectrum",
      description: "Both describe atypical averages through a Legendre transform: thermodynamic formalism pairs a pressure function with the spectrum of Birkhoff averages, while large deviation theory pairs a Hamiltonian or cumulant generating function with a rate function.",
    },
    {
      type: "cross-reference",
      targetId: "math-perron-frobenius-flow-semigroup",
      description: "The Perron-Frobenius semigroup carries densities forward along a deterministic flow; the backward Kolmogorov equation is the adjoint description for a noisy flow, and its small-noise WKB limit is where the large deviation Hamiltonian appears.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-risk-sensitive-control-renyi-divergence",
      description: "The exponential criterion (1/theta) log E[exp(theta C)] of risk-sensitive control is a scaled cumulant generating function, the same kind of object whose Legendre transform is a large deviation rate function.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-selection-as-large-deviation-conditioning",
      description: "Large deviation theory treats long times at finite noise through tilted generators; selection as large deviation conditioning shows that in large-population Moran model variants, reproduction and selection realize large-deviation dynamics of the random walk, recasting genome-distribution transitions as dynamical phase transitions.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-maximum-caliber-trajectory-inference",
      description: "Large deviation theory takes the time integral of a Lagrangian as the rate function on diffusion paths; Maximum Caliber trajectory inference fits an exponential family over whole paths, whose Lagrange multipliers, estimated by logistic regression, reveal metacommunity migration rates and species interactions.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-non-markovian-timing-fluctuation-statistics",
      description: "Hamiltonian large deviation theory derives rare-event rates from a WKB Hamiltonian and the quasipotential, whose barrier height sets the escape-time scale; non-Markovian timing fluctuation statistics shows that in epidemics waiting-time width can greatly alter outbreak sizes and disease lifetimes.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
