/**
 * Stochastic Approximation Tail Regimes -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2605.20999 (2026).
 *
 * @module departments/adaptive-systems/concepts/stochastic-approximation-tail-regimes
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 43 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const stochasticApproximationTailRegimes: RosettaConcept = {
  id: "adaptive-systems-stochastic-approximation-tail-regimes",
  name: "Stochastic Approximation Tail Regimes",
  domain: 'adaptive-systems',
  description:
    "A stochastic approximation iteration x_{k+1} = x_k + a_k (T_k(x_k) - x_k) averages a random operator T_k with step sizes a_k; its error is random, and how likely a large error is, the tail of its distribution, depends on more than the average behaviour. What matters is the step-size sequence and whether each realised operator contracts distances, never expands them, or sometimes expands them: occasional expansion compounds multiplicatively, so an update can be heavy-tailed even when its average operator contracts. The paper establishes maximal concentration bounds (arXiv 2605.20999, 2026) for noise with a finite-state Markovian component plus a Martingale-difference component. With bounded Martingale-difference noise the error tail can be sub-Gaussian, sub-Weibull, or something lighter than any Pareto but heavier than any Weibull, and worst-case examples show that qualitatively sharper bounds are impossible; with unbounded noise, a contractive average operator and step sizes of order 1/k, an almost surely non-expansive random operator gives an error tail at most three times heavier than the noise tail, whereas one expansive with positive probability may give substantially heavier tails. Distinct from optimization algorithms as feedback systems, which certifies deterministic worst-case convergence of an update rule, this concept classifies the probability of large errors in a noisy iteration.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python runs many independent copies at once: x = np.zeros(N), then for each k, A = rng.choice([0.0, 1.6], size=N, p=[0.75, 0.25]) and x = (1 - a) * x + a * (A * x + 1). Sorting np.abs(x) and plotting np.log of the empirical survival fraction against np.log of the level gives a straight line for a power-law tail and a downward curve for a lighter one; swapping 1.6 for 1.0 shows the change of class.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ draws the random multiplier with std::discrete_distribution over an std::mt19937_64 and updates a std::vector<double> of independent runs in place: x[i] = (1.0 - a) * x[i] + a * (A * x[i] + 1.0). std::nth_element then extracts the 0.99 and 0.999 quantiles without a full sort, and their ratio is compared between a multiplier bounded by 1 and one that can exceed 1.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the update is a closure over the step size, (lambda (x) (+ (* (- 1 a) x) (* a (+ (* (draw-multiplier) x) 1)))), and a run is that closure applied k times with (dotimes (i k) (setf x (funcall update x))). Collecting final values with (loop repeat n collect (run k)) and counting (count-if (lambda (v) (> v level)) samples) at doubling levels estimates the tail directly.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Treating an optimization method as a feedback loop certifies its update rule over a class of objectives, while the tail regimes describe how often the same kind of iteration strays far once its operator is random.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-self-consistent-adaptive-equilibrium",
      description: "A controller updated from data produced by the dynamics it shapes can be read as a stochastic approximation with state-dependent noise, and the tail regimes bear on how large its fluctuations around the equilibrium can be.",
    },
    {
      type: "analogy",
      targetId: "data-science-sub-gaussian-confidence-interval-limits",
      description: "Both separate reaching a target on average from certifying a light-tailed error: one concerns confidence intervals for a mean with finite unknown variance, the other the error tail of an iterative averaging scheme.",
    },
    {
      type: "dependency",
      targetId: "math-tail-integral-moment-representation",
      description: "Tail classes are compared through the survival function P(X > t), and the tail-integral representation links how fast that function decays to which moments of the error exist.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-memory-induced-extreme-event-clustering",
      description: "Stochastic approximation tail regimes show how occasional expansion of a random operator can compound into heavy error tails even when the average operator contracts; memory-induced extreme event clustering shows long-term memory making extreme events arrive in clusters, beyond the Arrhenius picture.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
