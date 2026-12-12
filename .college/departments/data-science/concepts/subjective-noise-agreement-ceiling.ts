/**
 * Subjective Noise Agreement Ceiling -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2603.13204 (2026).
 *
 * @module departments/data-science/concepts/subjective-noise-agreement-ceiling
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 129 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const subjectiveNoiseAgreementCeiling: RosettaConcept = {
  id: "data-science-subjective-noise-agreement-ceiling",
  name: "Subjective Noise Agreement Ceiling",
  domain: 'data-science',
  description:
    "A mean opinion score (MOS) averages finitely many human votes, so it carries sampling noise whose variance is the vote variance divided by the number of votes. If an estimator's errors are independent of that noise, even one that knows each file's true quality has expected mean-squared error against MOS no lower than the average MOS noise variance, and population Pearson correlation no higher than the square root of the signal share of MOS variance. Agreement is judged against these values, not 1.0 and 0.0. Pieper and Voran (arXiv 2603.13204, 2026) derive bounds on Pearson correlation and mean-squared error from only basic assumptions, as functions of subjective vote variance. The bounds are fully data-driven when a test reports vote variance; otherwise variance comes from other tests or from a binomial-based vote model, BinoVotes, whose MOS model BinoMOS reproduces the discrete nature of MOS values. Across 18 subjective tests, the modelled bounds agree very well with those found from the data directly. Distinct from generalizability theory for benchmark reliability, which estimates how much of a score's variance is signal, this concept turns rating noise into a correlation ceiling and an error floor for any predictor scored against mean ratings.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a pandas DataFrame of votes, one row per file and listener, is grouped by file to get each MOS, the sample vote variance (ddof=1) and the vote count. numpy then gives the MSE floor as the mean of variance over count and the correlation ceiling as the square root of the signal share, and scipy.stats.pearsonr scores an estimator against MOS so its r is reported beside that ceiling.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the votes stream into a std::vector of per-file structs holding a count, a running mean and a sum of squared deviations, so one Welford pass yields each file's MOS and vote variance. A second loop accumulates the mean MOS noise variance and the variance of MOS across files, and the program prints the correlation ceiling and MSE floor next to the estimator's observed Pearson r and MSE.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a file's votes are a List Nat and a pure function returns its MOS, sample variance and vote count as a record. Mapping it over a Map Text (List Nat) and folding gives the mean noise variance and the variance of MOS, from which the ceiling and floor follow, and a test with seeded simulated votes checks that a perfect predictor's average MSE lands near the floor.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-generalizability-theory-benchmark-reliability",
      description: "The correlation ceiling is the square root of the signal share of mean-rating variance, the kind of reliability ratio that generalizability theory estimates by splitting score variance into components.",
    },
    {
      type: "dependency",
      targetId: "data-correlation",
      description: "The ceiling is a statement about Pearson r: noise uncorrelated with a predictor and with the true value scales the predictor's correlation with that true value by the square root of the signal share, which gives its correlation with the noisy variable.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-judge-agreement-measurement-protocol",
      description: "The measurement protocol fixes what a judge-human agreement number estimates; the noise ceiling then says how high that number can get, so an LLM judge's agreement is read against both.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-debiased-inference-multiple-measurements",
      description: "Both treat error-prone ratings or labels as noisy measurements of a hidden true value; that concept combines several error-prone AI measurements of a latent label to make downstream inference valid, while this one uses the spread of human votes to bound attainable agreement.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
