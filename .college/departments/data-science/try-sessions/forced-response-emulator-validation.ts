/**
 * Forced Response Emulator Validation try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/forced-response-emulator-validation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const forcedResponseEmulatorValidationSession: TrySessionDefinition = {
  id: "data-science-forced-response-emulator-validation-first-steps",
  title: "Forced Response: Two Models With One Distribution and Two Answers",
  description:
    "Build two simple stochastic models that share a stationary distribution, push both with the same forcing, and see that only a response test separates them. Then connect the result to coarse-graining and to the cited paper.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take model A: x[t+1] = 0.5*x[t] + noise with noise variance 0.75, and model B: x[t+1] = 0.8*x[t] + noise with noise variance 0.36, both with Gaussian noise. Compute the stationary mean and variance of each, using variance = noise variance / (1 - phi^2).",
      expectedOutcome:
        "Both have stationary mean 0. Model A has variance 0.75/(1 - 0.25) = 1 and model B has variance 0.36/(1 - 0.64) = 1. Both stationary distributions are Gaussian with mean 0 and variance 1, so a histogram of a long run cannot tell the two models apart.",
      hint: "Take the variance of both sides of the update and set the variance at t+1 equal to the variance at t.",
      conceptsExplored: ["data-science-forced-response-emulator-validation","data-normal-distribution"],
    },
    {
      instruction:
        "Add a constant forcing f = 0.1 to each update: x[t+1] = phi*x[t] + f + noise. Find the new stationary mean of each model by setting the mean at t+1 equal to the mean at t.",
      expectedOutcome:
        "The forced mean is f/(1 - phi). Model A shifts to 0.1/0.5 = 0.2 and model B shifts to 0.1/0.2 = 0.5. The two models have the same unforced distribution and forced responses that differ by a factor of 2.5.",
      hint: "Solve m = phi*m + f for m.",
      conceptsExplored: ["data-science-forced-response-emulator-validation"],
    },
    {
      instruction:
        "Compute the response function of each model: the effect at lag k of a unit kick at time 0, which for this model is phi^k. Sum it over lags 0 to 3 for both models, then state the sum over all lags.",
      expectedOutcome:
        "Model A: 1 + 0.5 + 0.25 + 0.125 = 1.875, with the full sum 1/(1 - 0.5) = 2. Model B: 1 + 0.8 + 0.64 + 0.512 = 2.952, with the full sum 1/(1 - 0.8) = 5. The response to a constant forcing is the forcing times the summed response function, which reproduces 0.2 and 0.5 for f = 0.1.",
      hint: "A constant forcing is a kick of size f at every step; add up the surviving effects of all past kicks.",
      conceptsExplored: ["data-science-forced-response-emulator-validation"],
    },
    {
      instruction:
        "Starting both models at mean 0, apply f = 0.1 for three steps and compute the mean after step 3 with f*(1 - phi^3)/(1 - phi). Ask which unforced statistic, beyond the histogram, would have warned you that the models differ.",
      expectedOutcome:
        "Model A reaches 0.1*0.875/0.5 = 0.175 and model B reaches 0.1*0.488/0.2 = 0.244. The lag-1 autocorrelation differs (0.5 against 0.8); for these linear Gaussian models the time-lagged statistics carry the response information that the stationary distribution alone does not.",
      hint: "The autocorrelation of an AR(1) model at lag k is phi^k, the same expression as its response function.",
      conceptsExplored: ["data-science-forced-response-emulator-validation","data-correlation"],
    },
    {
      instruction:
        "Now a two-scale system: x[t+1] = 0.5*x[t] + y[t] + f, where the unresolved variable is y[t] = 0.3*x[t] + eta with eta of variance 0.36. Emulator 1 replaces y by white noise of variance 0.75, chosen so that its stationary variance matches. Emulator 2 parameterizes y as 0.3*x plus noise of variance 0.36. Compute each emulator's stationary variance and its mean shift for f = 0.1.",
      expectedOutcome:
        "The true system reduces to x[t+1] = 0.8*x[t] + f + eta: variance 1, shift 0.5. Emulator 1 is model A: variance 1 but shift 0.2, less than half the true response. Emulator 2 is model B: variance 1 and shift 0.5. Both match the stationary distribution; only the one that parameterizes the feedback of the unresolved variable on the resolved one reproduces the forced response.",
      hint: "Substitute the expression for y[t] into the update for x and collect the terms in x[t].",
      conceptsExplored: ["data-science-forced-response-emulator-validation","data-science-causal-density-ratio"],
    },
    {
      instruction:
        "Read the claim of arXiv 2506.22552 against your result. Which of its two stated conditions did step 5 illustrate, and what does the paper propose in place of a general-purpose emulator?",
      expectedOutcome:
        "Step 5 is a toy illustration (ours, not the paper's) of condition (ii), careful parameterizations of unresolved processes; condition (i) is the choice of an appropriate coarse-grained representation. The abstract says current neural climate emulators often struggle to reproduce forced responses, highlights reduced-order models tailored to specific goals, processes, and scales as valuable alternatives, and reports a neural model that infers a multiplicative noise process directly from data, largely reproduces the system's probability distribution, and enables causal studies through forced responses.",
      hint: "The abstract describes response theory as a principled framework to guide model design and enhance causal understanding.",
      conceptsExplored: ["data-science-forced-response-emulator-validation","data-science-ai-weather-pipeline"],
    },
  ],
};
