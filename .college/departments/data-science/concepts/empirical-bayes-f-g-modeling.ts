/**
 * Empirical Bayes F-G Modeling -- data-science concept (September-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2609.17158, arXiv:2609.11136 (2026).
 *
 * @module departments/data-science/concepts/empirical-bayes-f-g-modeling
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 53 * 2 * Math.PI / 61;
const radius = 0.85;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const empiricalBayesFGModeling: RosettaConcept = {
  id: "data-science-empirical-bayes-f-g-modeling",
  name: "Empirical Bayes F-G Modeling",
  domain: 'data-science',
  description:
    "Empirical Bayes treats many parallel estimation problems as draws from one unknown prior and learns that prior from the data. Assume each unknown mean theta_i is drawn from a common prior G and observed with normal noise; the target is each posterior mean, and the guarantee sought is small regret, risk close to that of the Bayes rule that knows G. g-modeling estimates G by maximizing the marginal likelihood, then applies Bayes' rule; f-modeling estimates the marginal density f of the observations and applies Tweedie's formula, z + sigma^2 d/dz log f(z). The cited paper shows that g-modeling stays a valid empirical Bayes procedure for adaptive experiments even when it incorrectly assumes exogenous data collection, and extends regret guarantees to adaptively generated data, whereas naively applying Tweedie's formula to the marginal density of the observed data can produce biased rules under adaptive sampling (arXiv 2609.17158, 2026). A second paper handles covariates by estimating the conditional marginal score directly, which determines the posterior mean and the posterior moment-generating function (arXiv 2609.11136, 2026). Distinct from martingale posterior predictive resampling, which builds a posterior for one dataset from a predictive rule without a prior: this concept estimates the prior from many parallel problems.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy and scipy, g-modeling is a few lines: put atoms on a grid, build L[i,j] = norm.pdf(z[i], grid[j], s[i]), and run EM on the weights, w = w * (L / (L @ w)[:, None]).mean(axis=0), which climbs the marginal likelihood; posterior means are (L * grid) @ w / (L @ w). f-modeling instead fits the marginal density of z, for example with gaussian_kde, and applies Tweedie's formula using np.gradient of its log.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the nonparametric prior is an Eigen::VectorXd of weights over a fixed grid and the likelihood an n-by-m Eigen::MatrixXd L. One EM sweep is two matrix-vector products, r = L * w then w = w.cwiseProduct(L.transpose() * r.cwiseInverse()) / n, and the loop stops when the log marginal likelihood r.array().log().sum() stalls. Posterior means reuse r, so shrinking a million problems costs one more pass over L.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a prior is an immutable list of (atom, weight) pairs and the empirical Bayes rule is a pure function posteriorMean : [(Float, Float)] -> Float -> Float -> Float that folds the normal likelihood over the list. The EM update is a pure step from prior to prior, iterated to a fixed point, and its definition is identified by the hash of its content. The sampling rule lives in a separate ability, so the estimator's code never mentions how sample sizes were chosen.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-martingale-posterior-predictive-resampling",
      description: "A martingale posterior builds uncertainty for one dataset from a predictive rule with no prior, whereas empirical Bayes keeps the prior and estimates it from many parallel problems observed together.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-local-false-discovery-rate",
      description: "The local false discovery rate is an empirical Bayes posterior probability in a two-groups model, computed from the same marginal density of the test statistics that f-modeling estimates and differentiates.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-birnbaum-likelihood-principle",
      description: "A sampling rule that depends only on past data contributes a parameter-free factor, so the marginal likelihood g-modeling maximizes is the same function under adaptive collection, an instance of the likelihood principle's stopping-rule irrelevance.",
    },
    {
      type: "dependency",
      targetId: "stat-conditional-probability",
      description: "The shrinkage estimate is Bayes' theorem applied to each problem with the prior replaced by an estimate learned from all problems, so conditional probability is the computation underneath every empirical Bayes rule.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-amortized-inference-learned-bayes-rules",
      description: "Empirical Bayes f-g modeling seeks small regret, risk close to that of the Bayes rule that knows the prior G; amortized inference trains a network on simulated tasks from a fixed prior, an objective whose population minimizer is the Bayes rule.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
