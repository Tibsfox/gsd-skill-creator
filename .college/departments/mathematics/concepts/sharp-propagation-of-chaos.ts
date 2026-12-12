/**
 * Sharp Propagation of Chaos -- mathematics concept (arXiv 18-month scan 3 2025-2026, Calculus wing).
 *
 * Source: arXiv:2603.10988 (2026).
 *
 * @module departments/mathematics/concepts/sharp-propagation-of-chaos
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 93 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const sharpPropagationOfChaos: RosettaConcept = {
  id: "math-sharp-propagation-of-chaos",
  name: "Sharp Propagation of Chaos",
  domain: 'mathematics',
  description:
    "Propagation of chaos licenses replacing N interacting particles by one mean-field equation. In a McKean-Vlasov system each particle's drift depends on its position and on the empirical measure of all N particles; the limiting McKean-Vlasov equation describes one particle whose coefficients depend on its own law. Chaos means independence: particles started independent stay asymptotically independent in any fixed group, each following the mean-field law. The rate measures the error: for pairwise interactions with a Lipschitz kernel, coupling each particle with a mean-field copy gives pathwise errors of order 1/sqrt(N), while errors on laws can shrink faster as first-order fluctuations average out. Arnese and Lacker establish the sharp rate of propagation of chaos for McKean-Vlasov equations with coefficients non-linear in the measure argument, not necessarily pairwise, on bounded time horizon and uniform in time, and deduce the sharp rate for the convergence problem in mean field games and control and for mean field Langevin dynamics, uniform in time in the strongly displacement convex regime (arXiv 2603.10988, 2026). Distinct from mean-field Langevin dynamics as a Wasserstein gradient flow, which takes the mean-field limit for granted, this concept justifies that limit and measures its error.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy simulates the N-particle system by Euler-Maruyama: positions are a length-N array, the empirical measure enters through vectorised reductions such as X.mean() or a kernel matrix, and each step adds sqrt(dt) times standard normal noise. Repeating for N = 10, 100, 1000 and comparing one particle's variance or histogram with the mean-field law, for instance with scipy.stats.wasserstein_distance, exhibits the rate.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, the particle system is a std::vector<double> updated in place each time step, with std::mt19937_64 and std::normal_distribution supplying Brownian increments. A coefficient that depends on the measure only through moments, such as (mean + 1)^2, is a function of std::accumulate reductions computed once per step, so a step costs O(N), not the O(N^2) of a general pairwise kernel. Independent replicas run on std::thread to estimate laws.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Common Lisp the mean-field drift is a higher-order function of (position measure), so one step function serves both the N-particle system, given the empirical measure, and the McKean-Vlasov limit, given the exact law. A loop with Gaussian increments from a Box-Muller helper built on (random 1d0) advances the particles, and a closure accumulating statistics over replicas compares one particle's variance with the mean-field variance.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "Mean-field Langevin dynamics is run as N interacting particles standing in for the McKean-Vlasov gradient flow; propagation of chaos bounds that substitution, and the cited paper gives its sharp rate uniformly in time under strong displacement convexity.",
    },
    {
      type: "dependency",
      targetId: "math-entropic-curvature-displacement-convexity",
      description: "The uniform-in-time rate for mean field Langevin dynamics holds in the strongly displacement convex regime, where the free energy is uniformly convex along Wasserstein geodesics, the convexity notion that concept develops.",
    },
    {
      type: "dependency",
      targetId: "math-optimal-transport",
      description: "Wasserstein distances from optimal transport are a standard way to quantify propagation of chaos, comparing the joint law of k particles with the product of k copies of the mean-field law.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-mean-field-phase-transition-order",
      description: "That concept analyses phase transitions of a McKean-Vlasov population density; propagation of chaos ties such mean-field states to finite populations, and coexisting stationary states can obstruct uniform-in-time bounds.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
