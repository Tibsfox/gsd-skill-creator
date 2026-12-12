/**
 * Reinforcement Forgetting Retention Boundary try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/reinforcement-forgetting-retention-boundary
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const reinforcementForgettingRetentionBoundarySession: TrySessionDefinition = {
  id: "adaptive-systems-reinforcement-forgetting-retention-boundary-first-steps",
  title: "Retention Boundary: What Survives Reinforcement Against Forgetting",
  description:
    "Work a decaying memory trace by hand, find the exposure rate at which reinforcement balances forgetting, and see the same balance act as a filter on shared modes. The toy recursion is this session's illustration of the idea, not the paper's formula.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with one trace of strength m = 1 that is never reinforced and loses half its strength each step (forgetting rate lambda = 0.5, so m becomes 0.5*m). Compute m after three steps.",
      expectedOutcome:
        "The trace goes 1, 0.5, 0.25, 0.125, so after three steps m = 0.125. With no reinforcement, persistent forgetting drives every trace toward zero whatever its starting strength.",
      hint: "Multiply by 0.5 three times: 0.5^3.",
      conceptsExplored: ["adaptive-systems-reinforcement-forgetting-retention-boundary","math-exponential-decay"],
    },
    {
      instruction:
        "Now reinforce at every step: m becomes 0.5*m + 1 (lambda = 0.5, gain eta = 1). Start from m = 0, compute four steps, then find the level at which the update leaves m unchanged.",
      expectedOutcome:
        "The trace goes 0, 1, 1.5, 1.75, 1.875 and approaches the fixed point m = eta/lambda = 2, where the gain of 1 per step equals the loss 0.5*2 = 1. Reinforcement and forgetting settle at a balance, not at unbounded growth.",
      hint: "Set m = 0.5*m + 1 and solve for m.",
      conceptsExplored: ["adaptive-systems-reinforcement-forgetting-retention-boundary"],
    },
    {
      instruction:
        "Let a pattern recur only at rate p per step, so the average update is m becomes (1 - lambda)*m + eta*p. With lambda = 0.1 and eta = 1, find the mean steady level for p = 0.5 and for p = 0.1. If a trace counts as retained only above theta = 2, find the exposure rate at the boundary.",
      expectedOutcome:
        "The mean steady level is eta*p/lambda: 5 for p = 0.5 and 1 for p = 0.1. Against theta = 2 the first pattern is retained and the second is lost, and the boundary is p = lambda*theta/eta = 0.2. Raising lambda to 0.2 moves the boundary to p = 0.4, so stronger forgetting keeps fewer patterns.",
      hint: "At steady state the mean satisfies m = (1 - lambda)*m + eta*p.",
      conceptsExplored: ["adaptive-systems-reinforcement-forgetting-retention-boundary"],
    },
    {
      instruction:
        "Hold the exposure count fixed and change only the timing. With m becoming 0.5*m + x and m starting at 0, run four steps for the exposure sequences x = (1,1,0,0), (1,0,1,0) and (0,0,1,1). Then repeat with no forgetting (m becomes m + x).",
      expectedOutcome:
        "With forgetting the final strengths are 0.375, 0.625 and 1.5: two exposures each, three different outcomes. Without forgetting all three end at 2. The effect of reinforcement timing exists only because of forgetting.",
      hint: "For (1,1,0,0) the trace goes 1, 1.5, 0.75, 0.375.",
      conceptsExplored: ["adaptive-systems-reinforcement-forgetting-retention-boundary"],
    },
    {
      instruction:
        "Move to shared parameters. A linear model with weight decay lambda keeps, along a covariance mode with eigenvalue s, the fraction s/(s + lambda) of the weight it would learn without decay (the minimiser of (s/2)(w - a)^2 + (lambda/2)w^2 is w = s*a/(s + lambda)). With lambda = 1, compute the fraction for a strong mode s = 9 and a weak mode s = 0.1.",
      expectedOutcome:
        "The strong mode keeps 9/10 = 0.9 of its weight and the weak mode keeps 0.1/1.1, about 0.091. One forgetting rate acts as a spectral filter: well supported shared directions pass almost unchanged and weakly supported ones are suppressed. The objective is a fit term plus a cost for stored weight, the shape of a fit-versus-storage trade-off.",
      hint: "Differentiate the objective in w and set the derivative to zero: s(w - a) + lambda*w = 0.",
      conceptsExplored: ["adaptive-systems-reinforcement-forgetting-retention-boundary","adaptive-systems-dreaming-data-computation-tradeoff"],
    },
    {
      instruction:
        "Connect your three calculations to the paper (arXiv 2609.38768). Match each of its three layers to a step you did, and state what kind of evidence and which approximations the abstract reports.",
      expectedOutcome:
        "Step 3 is a toy version of the independent-feature layer (an exposure-selective survival law and a support-dependent retention boundary), step 5 of the shared-parameter layer (spectral filtering over covariance modes), and the fit-plus-cost objective of the third layer (MDL-like compression, derived under small-step and norm/coding approximations). The evidence is controlled experiments in scalar memories and a nonlinear shared network, and step 4 mirrors the reported finding that matched exposure counts reveal forgetting-dependent effects of reinforcement timing. The toy formulas are illustrations, so the result is taught as a model, not a tuned rule.",
      hint: "The abstract builds the theory in three successive layers; look for the words independent-feature, shared-parameter and MDL.",
      conceptsExplored: ["adaptive-systems-reinforcement-forgetting-retention-boundary","adaptive-systems-consolidation-granularity"],
    },
  ],
};
