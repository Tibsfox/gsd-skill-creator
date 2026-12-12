/**
 * Smoothing Coverage-Optimality Trade-Off -- mathematics concept (arXiv 18-month scan 2025-2026, Calculus wing).
 *
 * Source: arXiv:2605.16520 (2026).
 *
 * @module departments/mathematics/concepts/smoothing-coverage-optimality-trade-off
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 82 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const smoothingCoverageOptimalityTradeOff: RosettaConcept = {
  id: "math-smoothing-coverage-optimality-trade-off",
  name: "Smoothing Coverage-Optimality Trade-Off",
  domain: 'mathematics',
  description:
    "Gaussian smoothing replaces an objective f by f_sigma(x) = E[f(x + sigma Z)] with Z standard normal, the average of f over a cloud of width sigma. Its gradient equals E[f(x + sigma Z) Z]/sigma, so it can be estimated from sampled function values alone, and moving the mean of a sampling distribution toward its better samples is a noisy descent step on f_sigma. Averaging flattens narrow wells, so large sigma can make a multi-well landscape convex, but the minimiser of f_sigma is in general not the minimiser of f. The paper (arXiv 2605.16520, 2026) recasts sampling-based optimization (cross-entropy method, evolutionary algorithms) as gradient descent on a smoothed objective and uncovers a coverage-optimality trade-off: smoothing enlarges the locally convex region around the global minimizer, but at the cost of introducing an optimality gap. It gives non-asymptotic convergence guarantees to a neighborhood of the global minimizer and proposes an annealed algorithm, Diffusion-Inspired Dual-Annealing (DIDA), which is provably convergent to the global optimum. Distinct from smoothed analysis of continuous optimization, which averages an algorithm's cost over random perturbations of the input: here the smoothed objective itself is descended, its larger convex region paid for with bias.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy the smoothed gradient is one line: draw z = rng.standard_normal(m), evaluate f(x + sigma*z) and return np.mean(f(x + sigma*z) * z) / sigma. A short script runs this estimator inside a descent loop on f(x) = x**4 - 2*x**2 + 0.5*x for several sigma, plots the closed-form smoothed curves with matplotlib, and prints where each run stops, showing the local trap at small sigma and the shifted minimiser at large sigma.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ draws the perturbations with std::normal_distribution over a std::mt19937 engine and accumulates f(x + sigma*z)*z in a plain loop, so one gradient estimate costs m function calls and no allocation. A templated functor carries the objective, and an outer loop over a std::vector of decreasing sigma values implements annealing: each stage starts from the point where the previous stage stopped.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the smoothing operator is a higher-order function: (smooth f sigma m) returns a closure that averages (funcall f (+ x (* sigma (gauss)))) over m draws, and (smoothed-gradient f sigma m) returns another closure. Annealing is then a reduce over a list of sigma values, threading the current point through (descend (smoothed-gradient f s m) x), so the schedule is data and each stage is function composition.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-smoothed-analysis-continuous-optimization",
      description: "Smoothed analysis perturbs the input instance and averages an algorithm's cost, whereas this concept averages the objective over perturbations of the query point and then descends that averaged function.",
    },
    {
      type: "cross-reference",
      targetId: "math-kurdyka-lojasiewicz-convergence-analysis",
      description: "Kurdyka-Lojasiewicz analysis proves that a descent sequence converges to some critical point without convexity; smoothing changes the landscape so that the critical point reached lies near the global minimiser.",
    },
    {
      type: "analogy",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "Langevin dynamics injects noise into the particles and lets temperature set how far they spread, while smoothing injects the noise into the objective and lets sigma set how much of the landscape is averaged.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-extremum-seeking-control",
      description: "Extremum seeking estimates a gradient from perturbed measurements of a live system, the same derivative-free idea as estimating the smoothed gradient from function values at sampled points.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
