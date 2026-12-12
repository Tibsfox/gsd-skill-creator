/**
 * Repeated Judgment Intraclass Correlation -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2510.23874 (2025).
 *
 * @module departments/data-science/concepts/repeated-judgment-intraclass-correlation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 127 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const repeatedJudgmentIntraclassCorrelation: RosettaConcept = {
  id: "data-science-repeated-judgment-intraclass-correlation",
  name: "Repeated Judgment Intraclass Correlation",
  domain: 'data-science',
  description:
    "When one language model rates the same item several times, the ratings share whatever makes that item easy or hard, so they are correlated. The intraclass correlation rho measures that dependence, and by the standard design-effect argument the mean of n ratings has the variance of n/(1+(n-1)rho) independent ratings, never more than 1/rho. A latent class model treating repeats as conditionally independent given the true label therefore overstates its certainty. Zhang and Martinez test this on 52,500 judgments from seven open-weight models (arXiv 2510.23874, 2025): on the balanced split, intraclass correlations lie between 0.50 and 0.93, so ten ratings carry the information of between 1.07 and 1.81 independent ratings, and a binomial latent class model's nominal 95% intervals for the false acceptance rate contained the human-label value in none of 42 settings, while it underestimated the total error rate in all 42. Their beta-binomial latent class model, with a single correlation parameter, raises coverage of nominal 95% intervals for prevalence and false acceptance rate to 0.90 on that split, and Youden's J predicts recovery almost monotonically (Spearman correlation 0.96). Distinct from debiased inference with multiple measurements, which assumes conditionally independent measurements, this concept prices their dependence with a beta-binomial likelihood.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, pingouin.intraclass_corr estimates the ICC from a long table of (item, sample, rating). For binary ratings, scipy.stats.betabinom gives the overdispersed likelihood; fitting it with scipy.optimize.minimize to per-item accept counts out of n = 10 recovers rho = 1/(a+b+1). A simulation drawing each item's acceptance probability from a Beta shows naive binomial intervals too narrow by sqrt(1+(n-1)rho).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores ratings as a std::vector<std::array<uint8_t,10>>, one row per item, and computes the one-way ANOVA ICC in one pass: the between-item and within-item mean squares give rho = (MSB - MSW)/(MSB + (n-1)MSW). The beta-binomial log-likelihood uses std::lgamma for the Beta-function terms, and simulation draws an item's acceptance probability as X/(X+Y) from two std::gamma_distribution draws with shapes a and b.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a judgment run is an immutable Map from item id to a List Boolean of samples, so repeats of one item stay grouped. A fold over the map yields between- and within-item mean squares and the ICC, and the beta-binomial log-likelihood is a pure function of the counts, the mean and rho. Content-addressed definitions tie each estimate to the exact ratings and prompt condition, and test> watches check n_eff = n/(1+(n-1)rho).",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-debiased-inference-multiple-measurements",
      description: "That concept identifies a hidden label's error rates from measurements assumed conditionally independent given the label; this one keeps the latent class model but adds a within-item correlation parameter for repeated draws from one model.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-generalizability-theory-benchmark-reliability",
      description: "Generalizability theory splits score variance into components such as tasks and runs; the intraclass correlation is the item component's share of rating variance, and it sets how much each extra run of an item adds.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-prediction-powered-inference",
      description: "Prediction-powered inference pairs many machine predictions with a few gold labels; this concept's partially labeled extension finds that, when the acceptance-rate gap is small, a labeled subset improves prevalence estimates but not item classification.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-judge-agreement-measurement-protocol",
      description: "That concept shows that an agreement number estimates whatever the measurement protocol fixes, such as the judgment scale, which cases are retained and how abstentions are handled; how many samples are drawn per item and how they are pooled is a further protocol choice, since on the balanced split of one public benchmark ten pooled samples from one model carried the information of between 1.07 and 1.81 independent ratings.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
