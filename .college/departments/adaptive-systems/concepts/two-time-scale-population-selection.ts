/**
 * Two-Time-Scale Population Selection -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2603.19808 (2026).
 *
 * @module departments/adaptive-systems/concepts/two-time-scale-population-selection
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 37 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const twoTimeScalePopulationSelection: RosettaConcept = {
  id: "adaptive-systems-two-time-scale-population-selection",
  name: "Two-Time-Scale Population Selection",
  domain: 'adaptive-systems',
  description:
    "A population of learners adapts on two clocks. Each learner's parameters move quickly by noisy gradient steps, while its hyperparameters change slowly, because better-performing learners are copied (selection) and the copies are perturbed (mutation). When the clocks are far apart, the fast variables can be replaced by their equilibrium distribution for each fixed hyperparameter, and what remains is an equation for how hyperparameters are distributed across the population. Borghi, Im and Pareschi (arXiv 2603.19808, 2026) model parameters as evolving through fast noisy gradient updates of SGD/Langevin type, prove the large-population limit for the joint distribution of parameters and hyperparameters and, under strong time-scale separation, derive a selection-mutation equation for the hyperparameter density. For each fixed hyperparameter the fast dynamics relaxes to a Boltzmann-Gibbs measure, inducing an effective fitness for the slow evolution; the averaged dynamics connects population-based learning with bilevel optimisation and classical replicator-mutator models and yields conditions under which the population mean moves toward the fittest hyperparameter. Distinct from self-consistent adaptive equilibrium, which averages one controller's slow update over the distribution it induces; this concept adds a population, whose slow variable is a density shaped by selection and mutation.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python keeps the population as two NumPy arrays, theta for parameters and h for hyperparameters. An inner loop applies Euler-Maruyama steps theta += -grad * dt + np.sqrt(2 * h * dt) * rng.standard_normal(n); every K inner steps an outer step resamples h with rng.choice weighted by exp of minus the recent mean loss, then adds a small perturbation. Plotting np.histogram of h over time shows the density moving toward the fittest value.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores each learner as a struct with double theta and double h in a std::vector, and draws noise from std::normal_distribution on a std::mt19937. The fast update runs in a tight loop over the vector; the slow update builds a std::discrete_distribution from fitness weights and copies h from sampled parents before mutating it. A short program prints the mean of h per outer step beside the reduced equation integrated by Euler steps.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a learner is a pair (theta . h) and the population a list of pairs. (fast-step pop dt) maps a noisy gradient update over the list, and (slow-step pop) builds the next generation by sampling parents in proportion to fitness and perturbing each copied h. (dotimes (i k) (setf pop (fast-step pop dt))) followed by one (slow-step pop) makes the ratio k of the two clocks an explicit argument.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-self-consistent-adaptive-equilibrium",
      description: "Both average a slow update over the equilibrium distribution of fast dynamics; that concept does it for one controller and finds its rest point, while this one applies the step to a population and obtains selection-mutation dynamics.",
    },
    {
      type: "dependency",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "The fast layer is noisy gradient dynamics of Langevin type, whose equilibrium is a Gibbs measure; the population concept takes that equilibrium as given and uses it to define the fitness seen by slow selection.",
    },
    {
      type: "analogy",
      targetId: "math-multiple-time-scales-method",
      description: "Both exploit a separation between fast and slow time: multiple scales removes secular terms from fast oscillations to obtain slow amplitude equations, and here averaging over fast noisy relaxation gives a slow equation for the hyperparameter density.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-selection-as-large-deviation-conditioning",
      description: "Both describe selection acting on a mutating population in the large-population limit; that concept reads selection as conditioning a mutation random walk, and this one supplies the fitness from fast learning dynamics.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
