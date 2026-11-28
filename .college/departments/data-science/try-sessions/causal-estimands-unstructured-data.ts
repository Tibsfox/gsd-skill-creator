/**
 * Causal Estimands for Unstructured Data try-session (August-2026 arXiv scan).
 *
 * @module departments/data-science/try-sessions/causal-estimands-unstructured-data
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const causalEstimandsUnstructuredDataSession: TrySessionDefinition = {
  id: "data-science-causal-estimands-unstructured-data-first-steps",
  title: "Causal Estimands for Unstructured Data: What to Compare When You Cannot Subtract",
  description:
    "Work from a scalar average treatment effect to a study whose outcomes are free-text notes, and see why the estimand has to be defined through a scored feature chosen for contrast, with guards against scale, selection and thin support.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A randomized study records a scalar outcome. Treated units score 3, 5, 7, 9 and control units score 2, 4, 4, 6. Compute the difference of group means. Then replace each number with a paragraph of free text written by that unit and try to compute the same difference.",
      expectedOutcome:
        "The treated mean is 6 and the control mean is 4, so the estimated average treatment effect is 2. With paragraphs in place of numbers there is no mean and no subtraction: the estimator is not hard to compute, it is undefined, so the estimand has to be restated before any estimation can start.",
      hint: "Randomization still makes each group a fair sample of the corresponding potential outcomes. What fails is the arithmetic on the outcome itself.",
      conceptsExplored: ["data-science-causal-estimands-unstructured-data","data-measures-of-center"],
    },
    {
      instruction:
        "Now score the notes. Ten treated and ten control notes are checked for three yes-or-no features. A, mentions a follow-up plan: 8 treated, 3 control. B, longer than 100 words: 6 treated, 5 control. C, written in English: 10 treated, 10 control. For each feature compute the treated rate minus the control rate and rank the features.",
      expectedOutcome:
        "A gives 0.8 - 0.3 = 0.5, B gives 0.6 - 0.5 = 0.1 and C gives 1.0 - 1.0 = 0. Each feature turns a note into 0 or 1, so each defines an ordinary average treatment effect; the features differ in how much of the change they expose, and A exposes the most. Choosing the feature is part of defining the causal question.",
      hint: "A feature here is just a function from a note to a number. Once that function is fixed, everything from the scalar case applies unchanged.",
      conceptsExplored: ["data-science-causal-estimands-unstructured-data"],
    },
    {
      instruction:
        "Let the score be any real-valued function. Notes fall into three types a, b, c with treated probabilities 0.5, 0.3, 0.2 and control probabilities 0.2, 0.3, 0.5. Compute the contrast for the score s = (1, 0, 0) on (a, b, c), then for 10 times that score. Finally find the largest contrast that any score with values between 0 and 1 can reach.",
      expectedOutcome:
        "The score s gives 0.5 - 0.2 = 0.3 and 10s gives 3, so without a constraint the largest contrast is unbounded and means nothing. Among scores in [0, 1] the best puts 1 where the treated probability is higher and 0 where it is lower, giving 0.3. That is the total variation distance between the two outcome distributions, (0.3 + 0 + 0.3) / 2 = 0.3.",
      hint: "Type b has the same probability in both arms, so its score value cannot change the contrast. A maximization over features only makes sense once the class of scoring functions is restricted.",
      conceptsExplored: ["data-science-causal-estimands-unstructured-data","data-probability-basics"],
    },
    {
      instruction:
        "Check what choosing the feature from the data costs. Four units, two of them treated at random; a yes-or-no feature is present in units 1 and 2, and the treatment has no effect on it. List the six possible treated pairs and the treated-minus-control rate for each. Then suppose the analyst may report the feature or its opposite, whichever shows the larger gap.",
      expectedOutcome:
        "Treating {1,2} gives +1, treating {3,4} gives -1, and the other four pairs give 0, so the honest gap averages 0. Choosing the sign after seeing the data reports the absolute gap, which averages (1 + 1 + 0 + 0 + 0 + 0) / 6 = 1/3 although the true effect is 0. A feature selected for maximal contrast has to be evaluated on data that did not select it.",
      hint: "Split the sample: learn the scoring function on one part and estimate its contrast on the other, as with any model chosen by search.",
      conceptsExplored: ["data-science-causal-estimands-unstructured-data","data-hypothesis-testing","stat-multiple-testing"],
    },
    {
      instruction:
        "Turn to an unstructured treatment. Six courses each have a unique description; suppose the descriptions were assigned at random. Feature P, mentions a project, is on for courses with enrollment 30, 40, 50 and off for 20, 30, 40. Feature Q, contains one particular phrase, is on only for the course with enrollment 50. Compute both on-minus-off gaps and say which one you would trust.",
      expectedOutcome:
        "No exact description recurs, so each exact-value group holds one course and no exact-value effect can be estimated. P gives 40 - 30 = 10 with three courses on each side. Q gives 50 - 32 = 18, which is larger, but its on group is a single course. Requiring each value of the feature to hold at least two courses rules Q out and leaves P.",
      hint: "For Q the off group is 20, 30, 30, 40, 40, which sums to 160 over five courses. A support constraint stops the maximization from chasing features that almost no unit displays.",
      conceptsExplored: ["data-science-causal-estimands-unstructured-data"],
    },
    {
      instruction:
        "Connect the exercise to the two cited papers. From their abstracts, state what the causal query is for unstructured outcomes, what it is for unstructured treatments, and which of your earlier steps each design choice answers.",
      expectedOutcome:
        "For outcomes, arXiv 2608.03085 proposes the maximally contrasting feature: a feature-scoring function that maps each outcome to a scalar and exposes the sharpest contrast between treated and control potential outcomes, with identification conditions, estimation algorithms and covariate-dependent scoring for heterogeneous effects (steps 2 and 3). For treatments, arXiv 2608.00657 proposes the maximally influential feature: a binary feature constrained so both of its values stay well populated and chosen to maximize the causal effect it induces (step 5), with a nudging algorithm that revises a treatment along that feature into an outcome-improving version.",
      hint: "Neither abstract reports a numerical result. The contribution is the definition of the query, its identification conditions and its estimation algorithms.",
      conceptsExplored: ["data-science-causal-estimands-unstructured-data"],
    },
  ],
};
