/**
 * Fast-Noise Slow-Noise Asymmetry -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2611.00516 (2026).
 *
 * @module departments/adaptive-systems/concepts/fast-noise-slow-noise-asymmetry
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 121 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const fastNoiseSlowNoiseAsymmetry: RosettaConcept = {
  id: "adaptive-systems-fast-noise-slow-noise-asymmetry",
  name: "Fast-Noise Slow-Noise Asymmetry",
  domain: 'adaptive-systems',
  description:
    "A memory that runs on two clocks can be noisy in two places: the fast state variables, such as neural activity, fluctuate from moment to moment, while the slow couplings that store the memories, such as synapses, drift between learning episodes. The two do not merge into one noise level. Slow couplings respond to the statistics of fast activity rather than to its instantaneous values, so state noise enters learning indirectly, while coupling noise writes errors straight into what is stored. Kurikawa and Kaneko (arXiv 2611.00516, 2026) find that the two act asymmetrically on the structural robustness of associative memories: synaptic noise degrades memory formation, while neural noise stabilizes the network against structural perturbations. For sequential learning of multiple memories, the average recall performance is maximized at an intermediate neural-noise amplitude, whereas increasing synaptic noise rapidly degrades memory performance. An adiabatic mean-field framework gives an analytical stationary distribution of stability factors, revealing that fast neural fluctuations push the system away from marginal stability, an indispensable prerequisite for systemic stability. Distinct from short-term plasticity trampoline recall, which separates fast temporary plasticity from slow stored weights, this concept assigns opposite roles to noise on the fast state and on the slow couplings.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python simulates a small associative network with numpy: couplings J learned from ±1 patterns, a fast state whose local fields get Gaussian noise of amplitude sigma_fast at every update, and Gaussian perturbations of amplitude sigma_slow added to J after each learning episode. A sweep over the two amplitudes records recall overlap and a histogram of stability factors, xi_i*h_i divided by the norm of row i of J.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the couplings in an Eigen::MatrixXf and the fast state in an Eigen::VectorXf, with two std::normal_distribution objects fed by one seeded std::mt19937: one perturbs the fields at every update step, the other perturbs the couplings once per learning episode. Looping over episodes and storing the minimum stability factor of each pattern shows how close every memory sits to marginal stability.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the two noise sources are closures over separate random streams, (make-noise sigma) returning a sampling function, so a learning episode is a fold that applies fast noise inside the inner relaxation loop and slow noise once to the coupling array afterwards. Mapping the episode function over a grid of (sigma-fast sigma-slow) pairs returns an association list of recall scores to compare.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-short-term-plasticity-trampoline-recall",
      description: "Trampoline recall separates a fast, temporary plasticity from slow stored weights; this concept keeps a fast-slow split but asks how noise on each layer acts, finding that fast noise stabilizes memories and slow noise degrades them.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-attractor-bifurcation-memory-formation",
      description: "That concept treats a learning network as slow weights under a fast state settling onto attractors; this one builds on that two-timescale picture, adding that fast-state noise and slow-weight noise push robustness in opposite directions.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-critical-load-for-stability",
      description: "Critical load for stability asks how many stored fixed points can all be dynamically stable at once; this concept asks how noise on fast states and on slow couplings moves stored memories toward or away from marginal stability.",
    },
    {
      type: "cross-reference",
      targetId: "math-multiple-time-scales-method",
      description: "An adiabatic treatment assumes fast neural activity equilibrates while synapses stay effectively fixed; the method of multiple time scales makes such timescale separation systematic by introducing a separate slow time variable for weakly nonlinear oscillators.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
