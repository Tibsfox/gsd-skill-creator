/**
 * Normalized Kernel Non-Associativity try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/normalized-kernel-non-associativity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const normalizedKernelNonAssociativitySession: TrySessionDefinition = {
  id: "logic-normalized-kernel-non-associativity-first-steps",
  title: "Normalized Kernels: When Grouping Changes the Answer",
  description:
    "Compose three small stochastic stages, one of which can fail, and compute exactly how renormalizing inside a branch and renormalizing at the end give different distributions, then find when the difference disappears and what the cited paper builds on it.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A first stage f picks a branch L or R with probability 1/2 each. A second stage g sends L to p for certain and sends R to q or r with probability 1/2 each. Compose them by averaging and compute the distribution of the output of g after f. Then write f and g as row-stochastic matrices and say why composing three such stages cannot depend on how they are grouped.",
      expectedOutcome:
        "f;g gives p 1/2, q 1/4, r 1/4, which sums to 1. Composing kernels is multiplying row-stochastic matrices, and matrix multiplication is associative, so (f;g);h equals f;(g;h) for any third kernel h that never fails.",
      hint: "The probability of an output is the sum, over intermediate values, of the chance of reaching that value times the chance of going on from it.",
      conceptsExplored: ["logic-normalized-kernel-non-associativity","logic-stochastic-workflow-substitution-equivalence"],
    },
    {
      instruction:
        "Add a third stage h that can reject: h sends p to a, sends q to b and fails on r, writing FAIL for the failure outcome. Without normalizing anything, compute the result in both groupings: first f;g and then h, and f followed by the composite g;h.",
      expectedOutcome:
        "Both groupings give a 1/2, b 1/4, FAIL 1/4. In the second, g;h sends L to a with probability 1 and sends R to b or FAIL with probability 1/2 each, and averaging over f gives the same numbers. Keeping FAIL as an absorbing outcome makes every stage a stochastic matrix again, so the products are still associative.",
      hint: "Treat FAIL as an ordinary outcome that every later stage passes on unchanged.",
      conceptsExplored: ["logic-normalized-kernel-non-associativity"],
    },
    {
      instruction:
        "Define normalization: from a distribution over outcomes plus FAIL, drop FAIL and divide the remaining probabilities by their total, the success mass; if the success mass is 0, return definite failure. Normalize the step-2 result, check it against Bayes' rule for the probability that f chose L given that h did not fail, and say why the output type needs a separate failure value.",
      expectedOutcome:
        "The success mass is 3/4, so normalization gives a 2/3 and b 1/3. Bayes' rule agrees: P(L | success) = (1/2 × 1)/(3/4) = 2/3, and a occurs exactly when f chose L. A distribution that is all FAIL has success mass 0 and cannot be divided, so normalization returns definite failure instead, which is why its type is D(X + 1) → D(X) + 1.",
      hint: "Normalizing is conditioning on the event that no stage failed.",
      conceptsExplored: ["logic-normalized-kernel-non-associativity","stat-conditional-probability","data-science-disintegration-measure-zero-conditioning"],
    },
    {
      instruction:
        "Now let every composite normalize its own output. Compute (f;g);h, normalizing f;g and then the composite with h, and f;(g;h), normalizing g;h separately for each branch before averaging over f.",
      expectedOutcome:
        "(f;g);h: f;g has no failure, so normalizing leaves it unchanged, and composing with h and normalizing gives a 2/3, b 1/3. f;(g;h): g;h on L is a with probability 1, and on R it is b 1/2, FAIL 1/2, which normalizes to b with probability 1; averaging over f gives a 1/2, b 1/2. The groupings disagree, so composition of normalized kernels is not associative.",
      hint: "Normalizing inside the R branch divides by that branch's success mass, 1/2; normalizing at the end divides by the overall success mass, 3/4.",
      conceptsExplored: ["logic-normalized-kernel-non-associativity"],
    },
    {
      instruction:
        "Interpret the two answers. In which grouping does the failure on r change the weight of the first stage's choice, and in which does it stay inside its branch?",
      expectedOutcome:
        "The (f;g);h grouping treats the failure as evidence: conditioning on the success of the whole pipeline raises the weight of L from 1/2 to 2/3, which is ordinary Bayesian conditioning. The f;(g;h) grouping absorbs the failure inside the R branch, so L and R keep their weights of 1/2 each. Both are well-defined updates; they differ in whether a later failure carries information back to an earlier choice.",
      hint: "Ask what each grouping divides by: one number for the whole pipeline, or a separate number for each branch.",
      conceptsExplored: ["logic-normalized-kernel-non-associativity","stat-conditional-probability"],
    },
    {
      instruction:
        "Find when grouping does not matter. Change g so that it sends L to p or s with probability 1/2 each, where h also fails on s, and keep everything else. Compute the unnormalized result and both normalized groupings again.",
      expectedOutcome:
        "Unnormalized, the result is a 1/4, b 1/4, FAIL 1/2. Both normalized groupings now give a 1/2, b 1/2, because each branch succeeds with probability 1/2, so dividing inside each branch and dividing once at the end divide by the same number. In this pipeline, grouping matters only when the chance of failure depends on the earlier choice.",
      hint: "When every branch has the same success mass c, the overall success mass is also c.",
      conceptsExplored: ["logic-normalized-kernel-non-associativity"],
    },
    {
      instruction:
        "Connect to the cited paper. Explain why an associative semantics for normalized kernels could not report both answers of step 4, then read the abstract's result about normalization and what the authors build on it.",
      expectedOutcome:
        "In an associative semantics the two groupings are equal, so only one of (2/3, 1/3) and (1/2, 1/2) could be meant. Elena Di Lavore, Mario Román and Márk Széles (arXiv 2510.01131, 2025) show that normalization, D(X + 1) → D(X) + 1, fails to form a distributive law, forcing the composition of normalized stochastic kernels to be non-associative. They introduce the magmad, a non-associative monad of normalized distributions that expresses both observations and interventions and both Pearl's and Jeffrey's updates, and within it derive Pearl's front-door and back-door criteria.",
      hint: "A distributive law between two monads is what makes their composite a monad, and composition in a monad's Kleisli category is always associative, so a non-associative composite cannot come from such a law.",
      conceptsExplored: ["logic-normalized-kernel-non-associativity","data-science-d-separation"],
    },
  ],
};
