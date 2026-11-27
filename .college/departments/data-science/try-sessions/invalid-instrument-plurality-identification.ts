/**
 * Invalid Instrument Plurality Identification try-session (July-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/invalid-instrument-plurality-identification
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const invalidInstrumentPluralityIdentificationSession: TrySessionDefinition = {
  id: "data-science-invalid-instrument-plurality-identification-first-steps",
  title: "Invalid Instruments: Finding the Effect When Some Instruments Mislead",
  description:
    "Work from one instrument and one ratio, through majority and plurality voting among instruments, to the hyperplane picture for two treatments and the coverage cost of selecting a wrong instrument.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with one treatment and one instrument. Suppose the true effect is beta = 2, the instrument moves the treatment with slope gamma = 1.5, and it may also have a direct effect pi on the outcome, so its outcome slope is Gamma = beta*gamma + pi. Compute the candidate effect Gamma/gamma for a valid instrument (pi = 0) and then for an invalid one with pi = 0.6.",
      expectedOutcome:
        "Valid: Gamma = 3.0 and Gamma/gamma = 2.0, the true effect. Invalid: Gamma = 3.6 and Gamma/gamma = 2.4, off by pi/gamma = 0.4. Each relevant instrument proposes one candidate effect, beta + pi/gamma, and a single instrument gives no way to tell whether its own candidate is shifted.",
      hint: "Divide Gamma = beta*gamma + pi through by gamma. Any single ratio is consistent with many pairs (beta, pi), so validity cannot be checked with one instrument.",
      conceptsExplored: ["data-science-invalid-instrument-plurality-identification","stat-regression"],
    },
    {
      instruction:
        "Majority rule. Five instruments have treatment slopes gamma = (1, 2, 1, 2, 1) and outcome slopes Gamma = (2, 4, 2, 5, 0.5). Compute the five candidate effects, sort them and take the median. If you are told only that more than half of the instruments are valid, what is the effect?",
      expectedOutcome:
        "The candidates are 2, 2, 2, 2.5 and 0.5; sorted they are 0.5, 2, 2, 2, 2.5 and the median is 2. More than half of the instruments are valid and every valid one proposes the true effect, so the middle value must be a valid candidate: the effect is 2, found without knowing in advance which instruments are invalid.",
      hint: "With 5 instruments and at least 3 valid, at least 3 candidates equal the truth, and any 3 equal values among 5 sorted values must occupy the middle position.",
      conceptsExplored: ["data-science-invalid-instrument-plurality-identification"],
    },
    {
      instruction:
        "Plurality rule. Seven instruments give candidate effects 2, 2, 2, 3, 3, 4 and 5. You are not told which are valid, only that the valid instruments form the largest group agreeing on one value. Compute the median and the mode. Which one recovers the effect, and how many instruments are valid?",
      expectedOutcome:
        "The median is 3 (the fourth of seven sorted values) and the mode is 2 (three votes, against two for 3 and one each for 4 and 5). Under the plurality assumption the effect is 2 and only 3 of 7 instruments are valid. The majority rule does not hold, so the median is wrong, but the invalid instruments disagree among themselves and no wrong value collects as many votes as the truth.",
      hint: "Plurality is weaker than majority: the valid instruments must outnumber each group of invalid instruments sharing one wrong value, not all invalid instruments together.",
      conceptsExplored: ["data-science-invalid-instrument-plurality-identification"],
    },
    {
      instruction:
        "Two treatments. Each instrument j now supplies one equation gamma_j1*b1 + gamma_j2*b2 = Gamma_j, a line in the (b1, b2) plane. Take four instruments: A with gamma = (1, 0) and Gamma = 1; B with gamma = (0, 1) and Gamma = 2; C with gamma = (1, 1) and Gamma = 3; D with gamma = (1, -1) and Gamma = 1. Find all six pairwise intersections of the four lines.",
      expectedOutcome:
        "A and B meet at (1, 2), and C passes through the same point since 1 + 2 = 3. D meets A at (1, 0), B at (3, 2) and C at (2, 1). Three of the six intersections coincide at (1, 2) and the other three are scattered. Assuming, as in step 3, that the largest group of concurrent lines is the valid one, the effect vector is (1, 2) and D is the invalid instrument, with direct effect 1 - (1 - 2) = 2. Any two of these lines meet somewhere, so a pair alone is no evidence; agreement starts with three lines through one point.",
      hint: "In p dimensions, p hyperplanes in general position always meet in a point, so a candidate needs at least p + 1 instruments through it before it counts as agreement. Voting is more delicate with several treatments.",
      conceptsExplored: ["data-science-invalid-instrument-plurality-identification"],
    },
    {
      instruction:
        "Selection error. Return to one treatment with true effect 2. Four instruments give independent candidate estimates, each with standard error 0.2. Three are valid; the fourth is invalid with true candidate value 2.4, only two standard errors from the truth, so a data-driven selection step can fail to exclude it. If all four are averaged with equal weight, compute the mean of the estimator, its standard error, and the actual coverage of the nominal 95% interval (estimate plus or minus 1.96 standard errors).",
      expectedOutcome:
        "The mean is (2 + 2 + 2 + 2.4)/4 = 2.1, a bias of 0.1. The standard error is 0.2/sqrt(4) = 0.1, so the bias equals one standard error. Coverage is P(-1.96 < Z + 1 < 1.96) = Phi(0.96) - Phi(-2.96) = 0.8315 - 0.0015, about 83% instead of 95%. One wrongly selected instrument that looked valid has cost about twelve points of coverage.",
      hint: "The interval is centred on an estimator whose mean is off by one standard error, so shift the standard normal by 1 before asking how often it lands within plus or minus 1.96.",
      conceptsExplored: ["data-science-invalid-instrument-plurality-identification","data-confidence-intervals"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2607.21481). Using steps 2 to 5, state in two or three sentences what becomes harder with multiple treatments and with data-driven instrument selection, and what the paper proposes for each.",
      expectedOutcome:
        "You state something like: with several endogenous treatments a single instrument no longer identifies a single candidate effect but defines a hyperplane in effect space, so the paper introduces generalized plurality and majority rules that require a sufficiently large number of valid instruments. Because selection may fail to separate certain invalid instruments from valid ones and so cause undercoverage, it proposes a sampling confidence interval for each treatment effect that is robust to selection errors, with asymptotic coverage and parametric-rate length under regularity conditions, illustrated in Monte Carlo simulations and a Mendelian randomization application.",
      hint: "Parametric-rate length means the interval length shrinks in proportion to one over the square root of the sample size. In Mendelian randomization the instruments are genetic variants, some of which may affect the outcome directly.",
      conceptsExplored: ["data-science-invalid-instrument-plurality-identification","data-confidence-intervals"],
    },
  ],
};
