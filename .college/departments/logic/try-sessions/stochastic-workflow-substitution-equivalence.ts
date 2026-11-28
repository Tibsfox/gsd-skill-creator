/**
 * Stochastic Workflow Substitution Equivalence try-session (August-2026 arXiv scan).
 *
 * @module departments/logic/try-sessions/stochastic-workflow-substitution-equivalence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const stochasticWorkflowSubstitutionEquivalenceSession: TrySessionDefinition = {
  id: "logic-stochastic-workflow-substitution-equivalence-first-steps",
  title: "Swapping a Stage Without Changing the Odds",
  description:
    "A pencil-and-paper pass through a two-stage stochastic pipeline written as two small probability tables: check compatibility with an observer's equivalence, build the quotient, compose, and bound the effect of an approximate replacement.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write a generator stage as a table K with one row per prompt and one column per program. Prompts are a, b, c and programs are g1, g2, g3. Rows: a = (0.5, 0.3, 0.2), b = (0.2, 0.6, 0.2), c = (0.4, 0.3, 0.3). Check that each row sums to 1 and read off the probability that prompt a yields g2.",
      expectedOutcome:
        "Each row sums to 1.0, so K is a Markov kernel on finite sets, that is, a row-stochastic matrix, and K(a, g2) = 0.3. You note that rows a and b are different distributions over programs.",
      hint: "A kernel on finite sets is one probability distribution per input, stacked as the rows of a table.",
      conceptsExplored: ["logic-stochastic-workflow-substitution-equivalence","stat-conditional-probability"],
    },
    {
      instruction:
        "Introduce an observer who cannot tell g1 from g2 (say both pass every test) but can tell g3 apart, so the program classes are {g1, g2} and {g3}. For each prompt add up the probability of each class. Which prompts can this observer not distinguish?",
      expectedOutcome:
        "Prompt a gives (0.8, 0.2), b gives (0.8, 0.2) and c gives (0.7, 0.3). Prompts a and b are equivalent relative to this observer although their rows differ; c is not. With prompt classes {a, b} and {c}, K is compatible and descends to a quotient kernel with rows [a, b] = (0.8, 0.2) and [c] = (0.7, 0.3).",
      hint: "An equivalence-closed event is a union of classes. Here the only nontrivial ones are {g1, g2} and {g3}, so compatibility means equivalent prompts agree on those two totals.",
      conceptsExplored: ["logic-stochastic-workflow-substitution-equivalence"],
    },
    {
      instruction:
        "Add a validator stage L from programs to verdicts (commit, reject) with rows g1 = (0.9, 0.1), g2 = (0.9, 0.1), g3 = (0.1, 0.9). Compute the commit probability of each prompt through the full pipeline K then L, and again using only the quotient kernels.",
      expectedOutcome:
        "Full pipeline: a gives 0.5*0.9 + 0.3*0.9 + 0.2*0.1 = 0.74, b gives 0.2*0.9 + 0.6*0.9 + 0.2*0.1 = 0.74, c gives 0.4*0.9 + 0.3*0.9 + 0.3*0.1 = 0.66. Quotient pipeline: [a, b] gives 0.8*0.9 + 0.2*0.1 = 0.74 and [c] gives 0.7*0.9 + 0.3*0.1 = 0.66. The two routes agree, so quotienting commutes with composition, and the equivalent prompts a and b receive the same commit probability.",
      hint: "L is compatible because g1 and g2 have identical rows. Its quotient has rows {g1, g2} = (0.9, 0.1) and {g3} = (0.1, 0.9).",
      conceptsExplored: ["logic-stochastic-workflow-substitution-equivalence","stat-conditional-probability"],
    },
    {
      instruction:
        "Break compatibility. Replace the g2 row of L by (0.5, 0.5), a validator that treats g1 and g2 differently, and recompute the commit probabilities of a and b.",
      expectedOutcome:
        "Prompt a gives 0.5*0.9 + 0.3*0.5 + 0.2*0.1 = 0.62 and b gives 0.2*0.9 + 0.6*0.5 + 0.2*0.1 = 0.50. The prompts that were equivalent now differ by 0.12 downstream. You conclude that the guarantee needs every layer to respect the interface equivalence, and that an observer fine enough to separate g1 from g2 would not have called a and b equivalent in the first place.",
      hint: "Equivalence is always relative to an observer. Changing what the next stage can see changes which upstream components count as interchangeable.",
      conceptsExplored: ["logic-stochastic-workflow-substitution-equivalence"],
    },
    {
      instruction:
        "Measure distance. The total variation between two distributions on a finite set is half the sum of the absolute differences. Compute it between rows a and c of K, then between the verdict distributions of a and c under the original L of step 3.",
      expectedOutcome:
        "On programs, TV(a, c) = 0.5 * (0.1 + 0 + 0.1) = 0.10. The verdict distributions are (0.74, 0.26) and (0.66, 0.34), so their total variation is 0.08. The distance did not grow: pushing two distributions through the same kernel never increases total variation, which is non-expansiveness.",
      hint: "On a two-outcome space the total variation is the absolute difference of either coordinate.",
      conceptsExplored: ["logic-stochastic-workflow-substitution-equivalence"],
    },
    {
      instruction:
        "Replace both layers by approximations. Swap prompt a for a2 with row (0.45, 0.30, 0.25), and change the g1 row of the original L to (0.85, 0.15). Compute each layer's own error as a total variation, then the end-to-end change in commit probability.",
      expectedOutcome:
        "Layer 1 error: TV(a, a2) = 0.5 * (0.05 + 0 + 0.05) = 0.05. Layer 2 error: 0.05, since only the g1 row moved. New commit probability: 0.45*0.85 + 0.30*0.9 + 0.25*0.1 = 0.6775, against 0.74 before, a change of 0.0625, inside the additive bound 0.05 + 0.05 = 0.10. Split by layer: swapping only the prompt gives 0.70 (a change of 0.04), and swapping the validator then moves it a further 0.0225.",
      hint: "Change one layer at a time and add the two changes. Non-expansiveness from step 5 is what stops the first layer's error from growing as it passes through the second.",
      conceptsExplored: ["logic-stochastic-workflow-substitution-equivalence"],
    },
    {
      instruction:
        "Connect to the paper. Read the abstract of GenOS (arXiv 2608.03588) and match steps 3, 5 and 6 to statements in it. Then sketch a randomized check: draw random finite kernels that are compatible by construction and test the three laws on each draw.",
      expectedOutcome:
        "You match step 3 to the claim that equivalent prompts induce equal probabilities for all downstream equivalence-closed events, including verified commit; step 5 to total-variation non-expansiveness; and step 6 to the additive robustness bound that attributes approximation error to individual pipeline layers. You note that the paper's evidence is an insertion-sort audit with natural-language paraphrases, a formal contract, six programs, two observers and exhaustive execution on 121 inputs, plus 20,000 randomized finite-kernel trials in which no exact or approximate law is violated, and that for a real model compatibility is a measurable property to test, not an assumption.",
      hint: "To build a compatible kernel, draw the quotient kernel first, then split each class probability among the members of that class in any way you like, differently for each row.",
      conceptsExplored: ["logic-stochastic-workflow-substitution-equivalence"],
    },
  ],
};
