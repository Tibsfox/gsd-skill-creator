/**
 * Dissipation Buys Information Reliability try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/dissipation-buys-information-reliability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const dissipationBuysInformationReliabilitySession: TrySessionDefinition = {
  id: "adaptive-systems-dissipation-buys-information-reliability-first-steps",
  title: "Dissipation Buys Information Reliability: Mean Versus Spread of Predictability",
  description:
    "Compute pointwise mutual information by hand, see that average information and its fluctuations are separate quantities, then read the short-time result that dissipation acts on the spread and not the mean (arXiv 2605.29957, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a present state X and a future state Y, each 0 or 1, with joint probabilities p(0,0) = p(1,1) = 0.4 and p(0,1) = p(1,0) = 0.1. Compute the pointwise mutual information i(x;y) = ln[p(x,y)/(p(x)p(y))] for each pair, then its mean and variance over the joint distribution.",
      expectedOutcome:
        "Both marginals are 0.5, so matching pairs give ln 1.6 = 0.470 nats and mismatched pairs give ln 0.4 = -0.916 nats. The mean, which is the mutual information, is 0.193 nats and the variance is 0.307 nats squared; in 20% of samples the pointwise value is negative, so the present misleads about the future.",
      hint: "A two-valued quantity has variance p(1 - p) times the squared gap between its values: 0.8 x 0.2 x (ln 4)^2.",
      conceptsExplored: ["adaptive-systems-dissipation-buys-information-reliability"],
    },
    {
      instruction:
        "Build a second channel with the same mean and different reliability: a uniform binary present whose future copy is erased with probability q and is otherwise exact. Its pointwise value is ln 2 when not erased and 0 when erased. Choose q so the mutual information is 0.193 nats, then compute the variance.",
      expectedOutcome:
        "(1 - q) ln 2 = 0.193 gives q of about 0.722, and the variance q(1 - q)(ln 2)^2 is about 0.096 nats squared, roughly a third of the first channel's 0.307, with no negative values at all. Equal average information can come with very different trajectory-level reliability.",
      hint: "When not erased, p(x,y) = 0.5(1 - q) and p(x)p(y) = 0.25(1 - q), a ratio of 2; when erased the ratio is 1.",
      conceptsExplored: ["adaptive-systems-dissipation-buys-information-reliability"],
    },
    {
      instruction:
        "Let X and Y be standard normal with correlation rho = 0.9, as for a stationary scalar linear Langevin process sampled at two times. Use I = -0.5 ln(1 - rho^2) for the mutual information, and check with a numpy Monte Carlo of 10^6 pairs that the variance of the pointwise value equals rho^2.",
      expectedOutcome:
        "I = -0.5 ln 0.19 = 0.830 nats and the variance is 0.81, which the simulation reproduces to within about 0.01. Both numbers are set by rho alone, so in this scalar Gaussian case fixing the mean information fixes its fluctuation: there is no separate knob.",
      hint: "The pointwise value is -0.5 ln(1 - rho^2) + [2 rho x y - rho^2 (x^2 + y^2)] / [2(1 - rho^2)]; average it and its square over the samples.",
      conceptsExplored: ["adaptive-systems-dissipation-buys-information-reliability"],
    },
    {
      instruction:
        "Move to trajectories. For a Langevin dynamics the stochastic predictability is the pointwise mutual information between the state now and the state a short time later, evaluated along each sampled trajectory. Say which summary of it is the mutual information and which measures reliability, then state what the paper finds for each at short times.",
      expectedOutcome:
        "The mean over trajectories is the short-time mutual information; the variance measures how reliably that information arrives on a single run. At short times, the paper finds a universal thermokinetic decomposition of the fluctuations, which are suppressed by energy dissipation and become stronger with increased dynamical activity, while the average carries no dependence on thermodynamic and kinetic features.",
      hint: "Keep the two summaries apart: one is a property of the ensemble average, the other of how individual runs scatter around it.",
      conceptsExplored: ["adaptive-systems-dissipation-buys-information-reliability"],
    },
    {
      instruction:
        "Set step 3 beside the paper's statement that dissipative control is effective only when instantiated by nonlinear operations. Compare the scalar Gaussian pair, whose fluctuation is pinned by its mean, with the binary channels of steps 1 and 2, whose fluctuations differ at equal mean.",
      expectedOutcome:
        "In the scalar Gaussian pair the variance rho^2 is a function of the mean, so nothing is left over to tune, while the binary channels show that a freer distribution shape lets equal means carry different spreads. These examples show only that much; the claim that dissipative control needs nonlinear operations is the paper's, made for Langevin dynamics.",
      hint: "Ask what could still change if the mean information were held fixed in each example.",
      conceptsExplored: ["adaptive-systems-dissipation-buys-information-reliability"],
    },
    {
      instruction:
        "Place the result beside the thermodynamic lag bound and the paper's oscillator result, and state in two sentences what energy buys in each case.",
      expectedOutcome:
        "The lag bound says accurate tracking of a changing input needs dissipation or long memory, a statement about how good the answer is; this concept says that at short times dissipation does not enhance information but reduces its fluctuations. For stochastic oscillators the paper adds that energy consumption governs short- and long-time precision through structurally different mechanisms that can be independently tuned.",
      hint: "Separate accuracy of an answer from reliability of the information along one run.",
      conceptsExplored: ["adaptive-systems-dissipation-buys-information-reliability","adaptive-systems-thermodynamic-lag-error-bound"],
    },
  ],
};
