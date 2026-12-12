/**
 * Subjective Noise Agreement Ceiling try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/subjective-noise-agreement-ceiling
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const subjectiveNoiseAgreementCeilingSession: TrySessionDefinition = {
  id: "data-science-subjective-noise-agreement-ceiling-first-steps",
  title: "Subjective Noise Agreement Ceiling: How Good Can Agreement Get?",
  description:
    "Work from one file's votes to the correlation ceiling and MSE floor that vote noise imposes on any estimator scored against mean ratings, then see how a vote model fills in missing variance.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "One file is rated by four listeners on a 1-5 scale with votes 3, 4, 4, 5. Compute its MOS, the sample vote variance (divide by n - 1) and the estimated variance of the MOS (vote variance divided by the 4 votes).",
      expectedOutcome:
        "MOS = 4, sample vote variance = 2/3 (about 0.667), estimated MOS variance = 1/6 (about 0.167), so its standard error is about 0.41. An estimator that knew this file's true quality would still be expected to miss the MOS by about 0.41 in root-mean-square terms.",
      hint: "The MOS is itself an estimate of the file's expected vote; its sampling variance shrinks as 1 over the number of votes.",
      conceptsExplored: ["data-science-subjective-noise-agreement-ceiling","data-measures-of-spread"],
    },
    {
      instruction:
        "Add two more files, each with four votes: B = 1, 2, 2, 3 and C = 4, 5, 5, 5. Compute each file's estimated MOS noise variance and average the three. This average estimates the lowest expected MSE any estimator can reach against these MOS values.",
      expectedOutcome:
        "B has MOS 2 and vote variance 2/3, so MOS variance about 0.167; C has MOS 4.75 and vote variance 0.25, so MOS variance 0.0625. The average with file A is about 0.132, an estimated MSE floor: even a perfect estimator would average about 0.13 squared error against these scores.",
      hint: "Expand E[(f - MOS)^2] with MOS = true quality + noise; the cross term vanishes when the estimator's errors are independent of the vote noise.",
      conceptsExplored: ["data-science-subjective-noise-agreement-ceiling"],
    },
    {
      instruction:
        "Now take a population view. True quality varies across files with variance 1.0, each vote adds independent noise with standard deviation 1, and every file gets N = 4 votes. Write MOS = T + E and compute corr(T, MOS) and the MSE floor; then repeat for N = 16.",
      expectedOutcome:
        "With N = 4 the MOS noise variance is 0.25, so the ceiling is sqrt(1/1.25), about 0.894, and the MSE floor is 0.25. With N = 16 the noise variance is 0.0625, the ceiling rises to sqrt(1/1.0625), about 0.970, and the floor drops to 0.0625. More votes per file raise the attainable agreement.",
      hint: "Any predictor uncorrelated with E has cov(f, MOS) = cov(f, T), so corr(f, MOS) = corr(f, T) times sd(T)/sd(MOS), and by Cauchy-Schwarz corr(f, T) is at most 1.",
      conceptsExplored: ["data-science-subjective-noise-agreement-ceiling","data-correlation","data-science-generalizability-theory-benchmark-reliability"],
    },
    {
      instruction:
        "Simulate the N = 4 setting many times: 100 files with T drawn from a standard normal, four noisy votes each, and a perfect predictor equal to T. Record its sample correlation with MOS and its MSE in every run.",
      expectedOutcome:
        "The correlations average close to 0.89 and the MSEs close to 0.25, but single runs scatter by a few hundredths in r; roughly half the runs give r above 0.894, and roughly half give MSE below 0.25. The ceiling and floor are expected values, not hard caps on one test.",
      hint: "A single test of 100 files has its own sampling noise, so compare an estimator with the ceiling using an interval, not a single point.",
      conceptsExplored: ["data-science-subjective-noise-agreement-ceiling","data-confidence-intervals"],
    },
    {
      instruction:
        "An estimator scores r = 0.85 and MSE = 0.40 against MOS in the N = 4 setting. Divide its r by the ceiling and subtract the floor from its MSE. What do these say about its agreement with true quality?",
      expectedOutcome:
        "0.85 / 0.894 is about 0.95, its implied correlation with true quality, and 0.40 - 0.25 = 0.15 is its implied MSE against true quality. Read against the ceiling, r = 0.85 is close to the best attainable, not 0.15 short of perfect; both readings assume its errors are independent of the vote noise.",
      hint: "Dividing an observed correlation by the square root of a reliability is the classical correction for attenuation.",
      conceptsExplored: ["data-science-subjective-noise-agreement-ceiling","data-correlation","data-science-judge-agreement-measurement-protocol"],
    },
    {
      instruction:
        "Suppose a test reports only MOS, not vote variance. As an illustration (not the paper's exact model), let each vote be 1 + Binomial(4, p) for a file quality p. Compute the vote mean and variance for p = 0.5, 0.75 and 0.9, and list the values a MOS from 4 such votes can take.",
      expectedOutcome:
        "p = 0.5 gives mean 3 and variance 1.0; p = 0.75 gives mean 4 and variance 0.75; p = 0.9 gives mean 4.6 and variance 0.36. With 4 votes the MOS moves in steps of 0.25 from 1 to 5 (17 values). A vote model supplies the missing variance from the MOS itself, with variance shrinking near the ends of the scale.",
      hint: "A Binomial(m, p) count has variance m p (1 - p), largest at p = 0.5.",
      conceptsExplored: ["data-science-subjective-noise-agreement-ceiling","data-distributions"],
    },
    {
      instruction:
        "Connect to Pieper and Voran (arXiv 2603.13204, 2026). Using the abstract, say what their bounds depend on, the two fallbacks when vote variance is missing, and what the comparison across subjective tests showed.",
      expectedOutcome:
        "Their bounds on Pearson correlation (PCC) and MSE follow from basic assumptions and are functions of subjective vote variance, fully data-driven when vote variance is reported. Otherwise variance comes from other tests or from the binomial-based BinoVotes model, whose BinoMOS reproduces the discrete nature of MOS values and its dependence on the number of votes per file. Across 18 subjective tests, the modelled bounds agree very well with those found from the data directly.",
      hint: "The same ceiling applies when an LLM judge or any metric is scored against averaged human ratings.",
      conceptsExplored: ["data-science-subjective-noise-agreement-ceiling","data-science-judge-agreement-measurement-protocol"],
    },
  ],
};
