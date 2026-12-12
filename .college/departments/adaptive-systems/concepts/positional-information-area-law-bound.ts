/**
 * Positional Information Area-Law Bound -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2511.01682 (2025).
 *
 * @module departments/adaptive-systems/concepts/positional-information-area-law-bound
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 107 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const positionalInformationAreaLawBound: RosettaConcept = {
  id: "adaptive-systems-positional-information-area-law-bound",
  name: "Positional Information Area-Law Bound",
  domain: 'adaptive-systems',
  description:
    "Self-organized patterning can be read as noisy encoding: units interacting only with near neighbours build a pattern whose local state tells each unit where it sits, and positional information, the mutual information between position and local state, is roughly the log2 of how many positions the pattern reliably distinguishes. Noise blurs this code; does robustness then have a fundamental ceiling? Romeo and colleagues prove one (arXiv 2511.01682, 2025): the positional information capacity of short-range classical systems with discrete states obeys a bound reminiscent of area laws for quantum information. Lattice models, captured by continuum models from exact coarse-graining and validated through Dynamical Renormalization Group calculations, illustrate it. The universal bound is saturated by fine-tuning transport coefficients, rationalized in the continuum limit through boundary effects on domain wall dynamics. Long-range correlations can bypass the limit: in a wave-pinning model motivated by biological mechanisms, global constraints reduce the need for fine-tuning by providing effective integral feedback. In control terms, integral action cancels constant disturbances for any stabilizing gain. Distinct from the thermodynamic lag bound, which limits how closely a driven Markov network tracks a changing input, this concept bounds the positional information a noisy self-organizing pattern can encode robustly, with a global-feedback route around it.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python positional information is a mutual information: build the joint table p(x, s) of position and cell state as a numpy array from many simulated patterns, then sum p * np.log2(p / (px * ps)) over nonzero entries. Sampling a jittering domain wall with numpy.random fills the table, and a finite-difference or scipy.integrate.solve_ivp run of a bistable front shows the wall drifting unless a parameter is tuned exactly.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a one-dimensional lattice of discrete-state cells is a std::vector<int> updated by nearest-neighbour stochastic rules drawn from std::mt19937. Repeated runs fill a std::map<std::pair<int,int>, long> of (position, state) counts, from which a short loop computes positional information in bits; adding one global counter that every update reads turns the short-range model into one with a global constraint.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp an ensemble of patterns is a list of state vectors, and positional information is a fold: reduce with #'+ over an association list of ((position . state) . probability) entries, each term p * log2(p / (px * ps)). Closures make the control comparison direct: (make-wall kappa) returns a stepping function for w' = kappa (c - c-pin), and running it for several kappa shows the same rest position.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-thermodynamic-lag-error-bound",
      description: "Both are fundamental limits on how faithfully a noisy system's state carries information: the lag bound limits a driven Markov network's tracking of a changing input, the area-law bound limits positional information in a self-organized pattern.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-internal-model-principle-observers",
      description: "Integral feedback is the internal model of a constant signal; the wave-pinning route around the positional-information bound relies on global constraints acting as effective integral feedback, the internal model principle in its simplest form.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-infinitesimal-period-homeostasis",
      description: "Homeostasis asks that an output stay nearly constant while a parameter varies; a pattern boundary made less sensitive to transport coefficients, as global integral-feedback constraints help make it by reducing the need for fine-tuning, is homeostatic in that sense.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dissipation-buys-information-reliability",
      description: "Both measure with mutual information what a noisy physical system can hold: one the predictability of a Langevin system's future from its present, the other the positional information a self-organized pattern encodes.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
