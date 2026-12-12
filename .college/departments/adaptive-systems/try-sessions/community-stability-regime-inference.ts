/**
 * Community Stability Regime Inference try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/community-stability-regime-inference
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const communityStabilityRegimeInferenceSession: TrySessionDefinition = {
  id: "adaptive-systems-community-stability-regime-inference-first-steps",
  title: "Community Stability Regime Inference: Read the Regime Off the Time Series",
  description:
    "Work a one-species stochastic logistic model by hand to see how a mean field, environmental noise and a Gamma abundance law fit together, then invert the chain to infer parameters from a series. The toy model is this session's illustration, not the paper's.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take N identical species with dx_i/dt = x_i (1 - x_i + m M), where M is the mean abundance of the whole community. Find the uniform fixed point x* (all species equal, so M = x*) for m = -1, m = 0.5 and m = 0.9, and say what happens at m = 1.",
      expectedOutcome:
        "x* = 1/(1 - m): 0.5 for m = -1, 2 for m = 0.5 and 10 for m = 0.9. At m = 1 the uniform dynamics are dx/dt = x, positive for every x > 0, so abundance grows without bound and no positive fixed point exists (only the unstable x = 0 remains). Each species feels the others only through the single number M.",
      hint: "Set the bracket to zero with M = x*: 1 - x* + m x* = 0.",
      conceptsExplored: ["adaptive-systems-community-stability-regime-inference","adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
    {
      instruction:
        "Now follow one representative species with the field absorbed into its growth rate and add environmental noise: dx = x (mu - x) dt + sigma x dW (Ito form). Apply Ito's formula to ln x and evaluate the noise-corrected growth rate for mu = 1, sigma^2 = 0.5.",
      expectedOutcome:
        "d ln x = (mu - sigma^2/2 - x) dt + sigma dW. Multiplicative noise lowers the effective growth rate from mu to mu - sigma^2/2, which is 0.75 for mu = 1 and sigma^2 = 0.5.",
      hint: "Ito's formula for ln x subtracts half the squared noise coefficient divided by x^2: (sigma x)^2 / (2 x^2) = sigma^2/2.",
      conceptsExplored: ["adaptive-systems-community-stability-regime-inference"],
    },
    {
      instruction:
        "Find the stationary density of that process from the zero-flux condition p(x) proportional to (1/(sigma^2 x^2)) exp(integral of 2 x (mu - x)/(sigma^2 x^2) dx). Identify the distribution and compute its shape, scale, mean, variance and coefficient of variation for mu = 1, sigma^2 = 0.5.",
      expectedOutcome:
        "p(x) is proportional to x^(2 mu/sigma^2 - 2) exp(-2x/sigma^2): a Gamma law with shape k = 2 mu/sigma^2 - 1 and scale sigma^2/2. For mu = 1, sigma^2 = 0.5: k = 3, scale 0.25, mean 0.75, variance 0.1875, coefficient of variation 1/sqrt(3), about 0.577.",
      hint: "A Gamma density is x^(k-1) exp(-x/scale); its mean is k times scale and its variance is k times scale squared.",
      conceptsExplored: ["adaptive-systems-community-stability-regime-inference"],
    },
    {
      instruction:
        "Hold mu = 1 and raise the environmental noise: sigma^2 = 1, then 1.6, then 2. Recompute shape, mean and coefficient of variation each time and describe the density near x = 0.",
      expectedOutcome:
        "sigma^2 = 1: k = 1 (an exponential), mean 0.5, CV 1. sigma^2 = 1.6: k = 0.25, mean 0.2, CV 2, and because k < 1 the density diverges at x = 0, so the species spends long stretches at very low abundance. sigma^2 = 2: k = 0, and x^(-1) exp(-x) cannot be normalized, so there is no stationary density. This is the extinction boundary: the species keeps returning but spends almost all its time near zero, and any stronger noise (sigma^2 > 2 mu) drives it to extinction. Noise alone moved the toy from steady coexistence toward extinction.",
      hint: "CV of a Gamma law is 1/sqrt(k), and the mean is mu - sigma^2/2. At k = 0 the density behaves like 1/x near zero, and its integral diverges there.",
      conceptsExplored: ["adaptive-systems-community-stability-regime-inference"],
    },
    {
      instruction:
        "Invert the chain. A long series from the toy model has sample mean 0.75 and sample variance 0.1875. Use the method of moments for a Gamma law, then recover sigma^2 and mu.",
      expectedOutcome:
        "k = mean^2/variance = 0.5625/0.1875 = 3 and scale = variance/mean = 0.25, so sigma^2 = 2 x 0.25 = 0.5 and mu = mean + sigma^2/2 = 1.0. Two summary statistics of the abundance series fix both parameters, and with them the regime.",
      hint: "Scale equals sigma^2/2 and mean equals mu - sigma^2/2.",
      conceptsExplored: ["adaptive-systems-community-stability-regime-inference","stat-regression"],
    },
    {
      instruction:
        "Do the same inference as a regression. Simulate ln x with step dt = 0.01 for mu = 1, sigma^2 = 0.5 over 100000 steps, then regress the increments of ln x divided by dt on x. Report the intercept, the slope and the variance of the raw increments' residuals.",
      expectedOutcome:
        "The intercept comes out near 0.75 (mu - sigma^2/2) and the slope near -1 (self-limitation), each within about 0.1 from run to run, and the residual variance of the increments of ln x is close to sigma^2 dt = 0.005. Dividing that by dt returns sigma^2 of about 0.5 and adding sigma^2/2 to the intercept returns mu of about 1: growth, limitation and noise strength all come from the series.",
      hint: "Step ln x directly: add (mu - sigma^2/2 - x) dt + sigma sqrt(dt) times a standard normal draw. The noise variance is pinned down tightly; intercept and slope scatter more and tighten with a longer run.",
      conceptsExplored: ["adaptive-systems-community-stability-regime-inference","stat-regression"],
    },
    {
      instruction:
        "Connect the toy to the paper. In two or three sentences, state what Megías, Ontiveros, Alonso and Capitán add that a one-species exercise cannot, using only what their abstract claims.",
      expectedOutcome:
        "You state that the paper treats stochastic Generalized Lotka-Volterra dynamics with random interactions by dynamical mean-field theory, predicts three stability regimes (stable coexistence, intermittent dynamics close to extinction, unbounded growth) separated by analytical boundaries, finds a Gamma-law steady-state species abundance distribution, and recasts the effective dynamics as a multivariate regression that infers interaction statistics, environmental variability and the characteristic timescale without reconstructing the interaction network, applied to natural communities.",
      hint: "The toy fixed the field by hand; the paper's theory determines the representative species' effective process from the statistics of random interactions.",
      conceptsExplored: ["adaptive-systems-community-stability-regime-inference","adaptive-systems-functional-identifiability","adaptive-systems-mean-field-phase-transition-order"],
    },
  ],
};
