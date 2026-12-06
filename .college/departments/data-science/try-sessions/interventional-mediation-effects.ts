/**
 * Interventional Mediation Effects try-session (November-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/interventional-mediation-effects
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const interventionalMediationEffectsSession: TrySessionDefinition = {
  id: "data-science-interventional-mediation-effects-first-steps",
  title: "Interventional Mediation Effects: Splitting an Effect Without Cross-World Assumptions",
  description:
    "A pencil-and-paper pass from the simplest treatment-mediator-outcome chain, through a treatment-induced confounder that breaks natural effects, to interventional direct and indirect effects and their individual and spillover split inside a cluster.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the smallest case: a randomized binary treatment A, a binary mediator M and an outcome Y with E[Y | A=a, M=m] = a + 2m, where P(M=1 | A=0) = 0.2 and P(M=1 | A=1) = 0.6. Compute the total effect E[Y | A=1] - E[Y | A=0]. Then split it into the change that remains when the mediator's distribution is held at its control-arm law (direct) and the change due to shifting that law to the treated-arm law (indirect).",
      expectedOutcome:
        "E[Y | A=1] = 1 + 2(0.6) = 2.2 and E[Y | A=0] = 2(0.2) = 0.4, so the total effect is 1.8. With the mediator law held at the control arm, treatment moves the mean from 0.4 to 1.4: the direct effect is 1. Shifting the mediator law from 0.2 to 0.6 under treatment moves the mean from 1.4 to 2.2: the indirect effect is 0.8, and 1 + 0.8 = 1.8.",
      hint: "The indirect effect is the outcome's slope in m, which is 2, times the change in P(M=1), which is 0.4.",
      conceptsExplored: ["data-science-interventional-mediation-effects"],
    },
    {
      instruction:
        "Add a binary variable L that treatment changes and that affects both M and Y: P(L=1 | A=0) = 0.2, P(L=1 | A=1) = 0.5, and P(M=1 | A=a, L=l) = 0.1 + 0.2a + 0.6l. A natural indirect effect needs the outcome under treatment with each unit's mediator set to the value it would have had under control. Say which version of L feeds the outcome and which version feeds that control-arm mediator, and why no trial observes both for one unit. Then compute the mediator's marginal law in each arm, q(a) = P(M=1 | A=a), by averaging over L.",
      expectedOutcome:
        "The outcome uses L as it is under treatment, while the control-arm mediator is generated from L as it is under control: two versions of L for one unit, from two worlds that never occur together. Data do not reveal their joint law, so the natural effects are not identified without further assumptions about that joint law. The marginal mediator laws are q(0) = 0.8(0.1) + 0.2(0.7) = 0.22 and q(1) = 0.5(0.3) + 0.5(0.9) = 0.60.",
      hint: "P(M=1 | A=0, L=0) = 0.1, P(M=1 | A=0, L=1) = 0.7, P(M=1 | A=1, L=0) = 0.3 and P(M=1 | A=1, L=1) = 0.9.",
      conceptsExplored: ["data-science-interventional-mediation-effects","data-science-support-restriction-joint-outcome-identification"],
    },
    {
      instruction:
        "Define the interventional mean mu(a, a*) as the expected outcome when treatment is set to a, L follows its law under a, and the mediator is drawn at random, independently of L, from the marginal law q(a*). Take E[Y | A=a, L=l, M=m] = a + l + 2m. Compute mu(1,1), mu(1,0) and mu(0,0), then the interventional direct effect mu(1,0) - mu(0,0) and the interventional indirect effect mu(1,1) - mu(1,0).",
      expectedOutcome:
        "Here mu(a, a*) = a + P(L=1 | A=a) + 2 q(a*), so mu(1,1) = 1 + 0.5 + 1.2 = 2.70, mu(1,0) = 1 + 0.5 + 0.44 = 1.94 and mu(0,0) = 0 + 0.2 + 0.44 = 0.64. The interventional direct effect is 1.30 and the interventional indirect effect is 0.76; they sum to 2.06, which equals the total effect E[Y | A=1] - E[Y | A=0] in this additive model. Every ingredient is a conditional law of observed variables within one arm, so no cross-world quantity was needed.",
      hint: "With an additive outcome mean, take the expectation of each term separately.",
      conceptsExplored: ["data-science-interventional-mediation-effects","data-science-target-trial-estimand-specification"],
    },
    {
      instruction:
        "Read the two numbers as paths. Break the direct effect 1.30 into the part from A acting on Y itself and the part from A changing L, which then acts on Y. Break the mediator shift q(1) - q(0) into the part from A acting on M itself and the part from A changing L, which then acts on M. In which effect does each path through L end up?",
      expectedOutcome:
        "Direct: 1 from A itself plus 1 x (0.5 - 0.2) = 0.3 through L, total 1.30. Mediator shift: 0.2 from A itself plus 0.6 x 0.3 = 0.18 through L, total 0.38, and 2 x 0.38 = 0.76. The path from treatment through L to the outcome that bypasses M is counted as direct; the path through L and then M is counted as indirect, because the split is defined by what changes the mediator's distribution.",
      hint: "The coefficient of l is 1 in the outcome mean and 0.6 in the mediator probability; treatment raises P(L=1) by 0.3.",
      conceptsExplored: ["data-science-interventional-mediation-effects"],
    },
    {
      instruction:
        "Now let L and M interact in the outcome: E[Y | A=a, L=l, M=m] = a + l + 2m + 2lm. Recompute mu(1,1), mu(1,0), mu(0,0) and the two interventional effects, remembering that the drawn mediator is independent of L. Then compute the ordinary total effect E[Y | A=1] - E[Y | A=0], in which L and M are dependent within an arm, and compare it with the sum of the two interventional effects.",
      expectedOutcome:
        "mu(1,1) = 2.70 + 2(0.5)(0.60) = 3.30, mu(1,0) = 1.94 + 2(0.5)(0.22) = 2.16 and mu(0,0) = 0.64 + 2(0.2)(0.22) = 0.728. The interventional direct effect is 1.432 and the indirect effect is 1.14, summing to 2.572. The total effect uses E[LM | A=1] = 0.5(0.9) = 0.45 and E[LM | A=0] = 0.2(0.7) = 0.14, giving E[Y | A=1] = 3.60, E[Y | A=0] = 0.92 and a total of 2.68. The gap of 0.108 arises because drawing the mediator independently of L discards their within-arm covariance: the contrasts answer a question about an intervention on the mediator distribution.",
      hint: "The gap equals 2 x [(0.45 - 0.30) - (0.14 - 0.044)]: the interaction coefficient times the change in the covariance of L and M between arms.",
      conceptsExplored: ["data-science-interventional-mediation-effects"],
    },
    {
      instruction:
        "Move to a cluster of two people who share one randomized treatment. As an additive illustration (not the paper's formula), let person 1's outcome mean be a + 2 m1 + m2, where m1 is their own mediator and m2 their partner's, and let each mediator have P(M=1) = 0.2 under control and 0.6 under treatment. Keeping treatment on, shift only person 1's own mediator law from control to treated, then only the partner's, and record each change in person 1's mean outcome.",
      expectedOutcome:
        "Shifting the own-mediator law changes the mean by 2 x 0.4 = 0.8, an individual component. Shifting the partner's mediator law changes it by 1 x 0.4 = 0.4, a spillover component. Together the indirect effect is 1.2, so one third of it travels through the other cluster member's mediator. This illustrates the kind of split the paper identifies, an indirect effect decomposed into individual and spillover components (arXiv 2611.11903, 2026).",
      hint: "Within-cluster interference means one member's mediator can change another member's outcome.",
      conceptsExplored: ["data-science-interventional-mediation-effects","data-science-interference-exposure-mapping-estimands"],
    },
    {
      instruction:
        "Connect to estimation. The paper builds estimators from efficient influence functions using cluster-level cross-fitting. Suppose a trial has 12 clusters and you use 4 folds of equal size. How many clusters are held out in each fold, how many are used to fit the nuisance models, and why should a fold contain whole clusters and not a random subset of individuals?",
      expectedOutcome:
        "Each fold holds out 3 clusters and fits the nuisance models on the other 9. Members of a cluster share a treatment and can affect each other's mediators and outcomes, so splitting a cluster across folds would evaluate a model on people who are dependent on its training data; whole-cluster folds keep fitting and evaluation separate. Beyond the estimands, the paper (arXiv 2611.11903, 2026) characterizes the estimators' multiple-robustness properties, establishes conditions for asymptotic normality and semiparametric efficiency, and develops a lower-dimensional reparameterization that reduces the need for multivariate density estimation and integration.",
      hint: "In a cluster-randomized trial the clusters, not the individuals, are the independently randomized units.",
      conceptsExplored: ["data-science-interventional-mediation-effects"],
    },
  ],
};
