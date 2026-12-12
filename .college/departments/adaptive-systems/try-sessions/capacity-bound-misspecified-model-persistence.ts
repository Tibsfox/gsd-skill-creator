/**
 * Capacity-Bound Misspecified Model Persistence try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/capacity-bound-misspecified-model-persistence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const capacityBoundMisspecifiedModelPersistenceSession: TrySessionDefinition = {
  id: "adaptive-systems-capacity-bound-misspecified-model-persistence-first-steps",
  title: "Capacity-Bound Model Persistence: When Data Cannot Retire a Simple Model",
  description:
    "Work a two-model toy in which a cap on processed complexity limits the weight a better but more complex model can receive, and watch evidence, weights and behaviour come apart. The toy's mechanism is this session's own illustration; the claims compared at the end are the paper's (arXiv 2611.25368, 2026).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Set up this session's toy: a simple model S with complexity 1 and a complex model C with complexity 3, weights w_S + w_C = 1, and a capacity budget w_S x 1 + w_C x 3 <= K with K = 2. Find the largest weight the complex model can receive, and repeat for K = 3.",
      expectedOutcome:
        "Substituting w_S = 1 - w_C gives 1 + 2 w_C <= 2, so w_C <= 0.5 and the simple model always keeps at least half the weight. With K = 3 the budget allows w_C up to 1, so the cap disappears.",
      hint: "The budget is a weighted average of complexities; it can only exceed the simple model's complexity by as much as the complex model's share allows.",
      conceptsExplored: ["adaptive-systems-capacity-bound-misspecified-model-persistence"],
    },
    {
      instruction:
        "Feed passive data, observed whatever the agent does, in which each observation is twice as likely under C as under S. Starting from equal weights, compute the unconstrained posterior weight on C after 10 observations, then the capped weight min(posterior, 0.5).",
      expectedOutcome:
        "The posterior odds are 2^10 = 1024, so the unconstrained weight on C is 1024/1025, about 0.999, while the capped weight is 0.5 from the first observation on. The evidence keeps growing, but the simpler, inferior model never falls below half the weight.",
      hint: "Posterior odds equal prior odds times the product of likelihood ratios.",
      conceptsExplored: ["adaptive-systems-capacity-bound-misspecified-model-persistence"],
    },
    {
      instruction:
        "Compare two histories, one with 3 observations favoring C and one with 10; both leave the capped weight at 0.5. Now feed observations that favor S, each half as likely under C as under S, and count how many are needed in each history before the weight on C falls below 0.5.",
      expectedOutcome:
        "After n favoring and m contrary observations the log-odds for C are (n - m) ln 2, so the posterior drops below 0.5 only when m exceeds n: after 4 contrary observations in the first history and 11 in the second. Identical current behaviour hides different stored evidence; the abstract states that when the constraint binds, evidence that favors models in proportion to their complexity can leave current behavior unchanged while still affecting later responses to data.",
      hint: "The cap hides the posterior from behaviour but does not erase it.",
      conceptsExplored: ["adaptive-systems-capacity-bound-misspecified-model-persistence"],
    },
    {
      instruction:
        "Add a choice. A safe action pays 1 for sure; a risky action has expected payoff 0.2 under S and 1.6 under C. Score the risky action with the capped weights and with the unconstrained posterior from step 2.",
      expectedOutcome:
        "Capped: 0.5 x 0.2 + 0.5 x 1.6 = 0.9, below 1, so the agent plays safe. Unconstrained: (1/1025) x 0.2 + (1024/1025) x 1.6, about 1.599, so it plays risky. The same data lead to opposite behaviour because the cap, not the evidence, sets the weights.",
      hint: "The risky value is 0.2 + 1.4 w_C, linear in the weight on C.",
      conceptsExplored: ["adaptive-systems-capacity-bound-misspecified-model-persistence"],
    },
    {
      instruction:
        "Find the threshold capacity K above which the capped agent would switch to the risky action, using the cap w_C <= (K - 1)/2 from step 1 and the risky value 0.2 + 1.4 w_C.",
      expectedOutcome:
        "Risky beats safe when 0.2 + 1.4 w_C > 1, that is w_C > 4/7, about 0.571, which the cap allows when (K - 1)/2 > 4/7, so the threshold is K = 15/7, about 2.14, and any capacity above it makes the agent play risky.",
      hint: "Solve the payoff inequality for w_C first, then the cap for K.",
      conceptsExplored: ["adaptive-systems-capacity-bound-misspecified-model-persistence"],
    },
    {
      instruction:
        "Make the data active: suppose the truth is C, only risky play produces observations that separate S from C, and safe play reveals nothing. Give the agent prior weight 0.6 on C, decide its first action with and without the cap at K = 2, and say what each agent goes on to learn.",
      expectedOutcome:
        "Without the cap the risky value is 0.4 x 0.2 + 0.6 x 1.6 = 1.04, above 1, so it plays risky, collects evidence and its weight on C grows. With the cap, w_C is clipped to 0.5, the value is 0.9, and the agent plays safe forever and never sees the evidence against S: the cap sustains the inferior model by suppressing the choice that would reveal its error.",
      hint: "A dual controller would credit the risky action with the information it yields; the capped agent cannot.",
      conceptsExplored: ["adaptive-systems-capacity-bound-misspecified-model-persistence","adaptive-systems-dual-control-hyperstate-belief-propagation"],
    },
    {
      instruction:
        "Compare the toy with a Berk-Nash equilibrium, then list the further claims the paper's abstract makes about relaxing or keeping the constraint.",
      expectedOutcome:
        "A Berk-Nash learner's family may lack the truth, and it settles on the member closest in Kullback-Leibler divergence; in the toy the true model C is available and favored by the data, yet the cap keeps S influential. The paper adds that the constraint eliminates cycles between risky and safe actions when simple models favor safety, and that relaxing it can make risky play more attractive initially yet less frequent in the long run.",
      hint: "Ask whether the better model is missing from the family or present but down-weighted.",
      conceptsExplored: ["adaptive-systems-capacity-bound-misspecified-model-persistence","adaptive-systems-berk-nash-misspecified-model-equilibrium"],
    },
  ],
};
