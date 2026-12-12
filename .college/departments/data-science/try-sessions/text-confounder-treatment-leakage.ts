/**
 * Text Confounder Treatment Leakage try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/text-confounder-treatment-leakage
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const textConfounderTreatmentLeakageSession: TrySessionDefinition = {
  id: "data-science-text-confounder-treatment-leakage-first-steps",
  title: "When the Confounder Proxy Knows the Treatment",
  description:
    "Build a linear world with a confounder, a treatment and a leaky text proxy, watch adjustment for the proxy bias the effect estimate, and see why removing too much treatment signal brings confounding back.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Draw a graph with an unobserved confounder U, a treatment T and an outcome Y, where U causes T and Y and T causes Y. Add a document W that is written by people who know the background U and also anticipate the treatment decision, so U and T both feed W. List the paths from T to Y and say which one conditioning on W opens.",
      expectedOutcome:
        "Besides the causal path T to Y there is the back-door path T, U, Y. W creates a third path T, W, U, Y, on which W is a collider because both arrows point into it, so conditioning on W opens that path, even as conditioning on W also adjusts, at least partly, for U.",
      hint: "A variable caused by two others is a collider; conditioning on it makes its causes dependent.",
      conceptsExplored: ["data-science-text-confounder-treatment-leakage","data-science-d-separation"],
    },
    {
      instruction:
        "Make it linear: U, eT and eY are independent standard normals, T = U + eT and Y = T + 2U + eY, so the true effect of T is 1. Compute the population slope of Y on T alone, Cov(Y, T)/Var(T), and the coefficient on T when you also adjust for U.",
      expectedOutcome:
        "Var(T) = 2 and Cov(Y, T) = Var(T) + 2 Cov(U, T) = 2 + 2 = 4, so the unadjusted slope is 2. Adjusting for U gives the true effect, 1.",
      hint: "This linear toy is this concept's illustration, not the paper's simulation.",
      conceptsExplored: ["data-science-text-confounder-treatment-leakage","data-science-partial-regression-coefficient-causal-criterion"],
    },
    {
      instruction:
        "Now the proxy leaks: W = U + 0.25 T. Regress Y on T and W. Substitute U = W - 0.25 T into the outcome equation to read off the coefficient on T.",
      expectedOutcome:
        "Y = T + 2(W - 0.25 T) + eY = 0.5 T + 2 W + eY, so the coefficient on T is 0.5: adjusting for the leaky proxy removes the confounding but cuts the estimated effect to half its true value.",
      hint: "The proxy is a perfect copy of U apart from the leaked treatment term, and the leak alone causes the error.",
      conceptsExplored: ["data-science-text-confounder-treatment-leakage"],
    },
    {
      instruction:
        "Distil the proxy by subtracting lambda T from it, W_lambda = W - lambda T, and recompute the coefficient on T for lambda = 0.1, 0.25 and 0.5. Write the coefficient as a formula in lambda.",
      expectedOutcome:
        "W_lambda = U + (0.25 - lambda) T, so Y = (0.5 + 2 lambda) T + 2 W_lambda + eY. The coefficient is 0.7 at lambda = 0.1, exactly 1 at lambda = 0.25, and 1.5 at lambda = 0.5: removing the leaked amount recovers the effect and removing more overshoots.",
      hint: "In real text you do not know the leaked amount, so the strength of distillation is a choice to be checked, not read off.",
      conceptsExplored: ["data-science-text-confounder-treatment-leakage"],
    },
    {
      instruction:
        "Push distillation to the stringent limit: remove everything in W that linearly predicts T, keeping the residual R = W - (Cov(W, T)/Var(T)) T. Compute Cov(W, T), R and the coefficient on T when adjusting for R.",
      expectedOutcome:
        "Cov(W, T) = 1 + 0.25 times 2 = 1.5, so R = W - 0.75 T = U - 0.5 T, which is uncorrelated with T. Adjusting for a covariate uncorrelated with T leaves the slope at the unadjusted value 2: in this toy, stripping all treatment-predictive content also strips the confounder, because U itself predicts T.",
      hint: "A confounder is by definition predictive of treatment, so any rule that deletes all treatment-predictive content deletes it too.",
      conceptsExplored: ["data-science-text-confounder-treatment-leakage","data-science-partial-regression-coefficient-causal-criterion"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2601.02400, 2026). Name its four distillation methods, note why a document written before assignment can still leak, and state its finding about how much to distil.",
      expectedOutcome:
        "The four methods are similarity-based passage removal, distant supervision classification, salient feature removal and iterative nullspace projection. Documents that precede treatment can leak because authors may employ future-referencing language that anticipates subsequent interventions. In simulations with synthetic text and an application to International Monetary Fund structural adjustment programs and child mortality, moderate distillation optimally balances bias reduction against confounder retention, whereas overly stringent approaches degrade estimate precision.",
      hint: "The toy showed the bias side of the trade-off; the paper reports the precision cost of over-distilling.",
      conceptsExplored: ["data-science-text-confounder-treatment-leakage","data-science-target-trial-estimand-specification"],
    },
  ],
};
