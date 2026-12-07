/**
 * Conformal Set-Size Information try-session (Q4-2026 arXiv picks scan).
 *
 * @module departments/data-science/try-sessions/conformal-set-size-information
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const conformalSetSizeInformationSession: TrySessionDefinition = {
  id: "data-science-conformal-set-size-information-first-steps",
  title: "Conformal Set Size as Information: Counting Labels to Measure What a Feature Is Worth",
  description:
    "Use small label distributions to see when shrinking a prediction set matches mutual information, when it depends on the coverage level, and how the two can rank features differently.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A label Y is uniform over four classes A, B, C, D and the model has no features. Find the smallest set of labels whose probability of containing Y is at least 0.5, at least 0.75 and at least 0.9. Why is the size of such a set a natural measure of uncertainty?",
      expectedOutcome:
        "Each label has probability 0.25, so the smallest sets have 2 labels for 0.5, 3 labels for 0.75 and 4 labels for 0.9 (3 labels reach only 0.75). A larger set is needed exactly when the label is harder to pin down, so set size at a fixed coverage measures uncertainty.",
      hint: "Fill the set with the most probable labels first; with ties, any choice works.",
      conceptsExplored: ["data-science-conformal-set-size-information","data-science-conformal-prediction"],
    },
    {
      instruction:
        "Add a binary feature F2 that says whether Y is in {A, B} or in {C, D}, each with probability 0.5. Calibrating separately within each feature value, find the set size at coverage 0.9. Compute the entropy H(Y), the conditional entropy H(Y|F2), the mutual information I(F2;Y), and log2 of the ratio of set sizes.",
      expectedOutcome:
        "Given F2, Y is uniform over 2 labels, so the 0.9 set has 2 labels and the size falls from 4 to 2. H(Y) = 2 bits, H(Y|F2) = 1 bit, I(F2;Y) = 1 bit, and log2(4/2) = 1 bit, so here the log size ratio equals the mutual information.",
      hint: "For a uniform distribution over k labels the entropy is log2 k bits, which is why the two numbers agree in this case.",
      conceptsExplored: ["data-science-conformal-set-size-information"],
    },
    {
      instruction:
        "Repeat the F2 calculation at coverage 0.75. What is log2 of the set-size ratio now, and what does this say about using set-size reduction as a single information number?",
      expectedOutcome:
        "Without F2 the 0.75 set has 3 labels; with F2 it has 2. log2(3/2) is about 0.585 bits, not 1 bit. The reduction depends on the coverage level, so set size defines a family of measures indexed by coverage rather than one number.",
      hint: "Mutual information did not change, only the coverage level did.",
      conceptsExplored: ["data-science-conformal-set-size-information"],
    },
    {
      instruction:
        "Compare F2 with a feature F1 that reveals Y exactly with probability 0.6 and otherwise shows \"?\" carrying no information. Compute I(F1;Y) and the average set size at coverage 0.9, calibrating within each feature value. Which feature does each criterion prefer?",
      expectedOutcome:
        "H(Y|F1) = 0.6*0 + 0.4*2 = 0.8 bits, so I(F1;Y) = 1.2 bits, more than the 1 bit of F2. At coverage 0.9 the set has 1 label when Y is revealed and 4 labels after \"?\", averaging 0.6*1 + 0.4*4 = 2.2 labels, against 2 for F2. Mutual information prefers F1 while set-size reduction (1.8 versus 2 labels) prefers F2.",
      hint: "After \"?\" the label is still uniform over four classes, so reaching 0.9 needs all four.",
      conceptsExplored: ["data-science-conformal-set-size-information","data-science-bayesian-optimal-experimental-design"],
    },
    {
      instruction:
        "Process F2 further: let G equal F2 with probability 0.5 and \"?\" otherwise, independently of everything else. Compute I(G;Y) and the average set size at coverage 0.9 given G. In this example, does the processed feature shrink the sets more or less than F2 does?",
      expectedOutcome:
        "H(Y|G) = 0.5*1 + 0.5*2 = 1.5 bits, so I(G;Y) = 0.5 bits, below 1 bit for F2, as the data processing inequality for mutual information requires. The average 0.9 set has 0.5*2 + 0.5*4 = 3 labels, a reduction of 1 label against 2 for F2, so here processing also shrinks the sets less, the direction a data processing inequality for set-size reduction asserts. One example does not prove such an inequality. (An aside by this session's author, not from the paper, whose abstract does not say how its inequality treats this case: with exact per-value calibration and deterministic whole-label sets at a fixed level, pooling feature values can sometimes give smaller average sets; two labels, two equally likely values with P(A) = 1.0 and 0.8, coverage 0.9: sizes 1 and 2 average 1.5, while the pooled P(A) = 0.9 needs only 1 label.)",
      hint: "G is computed from F2 and independent noise, so Y, F2, G form a Markov chain.",
      conceptsExplored: ["data-science-conformal-set-size-information"],
    },
    {
      instruction:
        "Replace the oracle sets with conformal sets from n calibration points, then connect what you found to the cited paper (arXiv 2610.08785, 2026).",
      expectedOutcome:
        "Conformal sets reach coverage at least 1 - alpha, and with distinct scores at most 1 - alpha + 1/(n+1), and a model's probabilities are only approximations, so the oracle calculations hold up to calibration and model error. The paper builds a family of generalized information measures from set size and coverage, gives Shannon mutual information an exact integral representation in them, shows that in standard classification settings set-size reduction is sandwiched between calibration-dependent members and obeys a data processing inequality, both up to finite-sample calibration and model error terms, validates the theory across 11 classification settings, and shows that set-size reduction and Shannon mutual information can rank features differently in a greedy feature selection experiment.",
      hint: "Your coverage-indexed reductions in steps 2 and 3 are the kind of size-and-coverage quantity the paper's family is built from; do not expect them to equal its exact definitions.",
      conceptsExplored: ["data-science-conformal-set-size-information","data-science-conformal-prediction","data-science-decision-induced-uncertainty-measures"],
    },
  ],
};
