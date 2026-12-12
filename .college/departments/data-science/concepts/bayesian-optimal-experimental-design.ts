/**
 * Bayesian Optimal Experimental Design -- data-science concept (September-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2609.32282 (2026).
 *
 * @module departments/data-science/concepts/bayesian-optimal-experimental-design
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 54 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const bayesianOptimalExperimentalDesign: RosettaConcept = {
  id: "data-science-bayesian-optimal-experimental-design",
  name: "Bayesian Optimal Experimental Design",
  domain: 'data-science',
  description:
    "Bayesian optimal experimental design chooses, before any data are collected, the experiment expected to teach the most about a parameter. Assume a prior and, for each candidate design, a likelihood; the quantity to maximize is the Expected Information Gain (EIG), the average over possible data of the Kullback-Leibler divergence of the posterior from the prior, equal to the mutual information between parameter and data. For a linear model with Gaussian prior and noise the EIG is a log-determinant of covariance matrices; for nonlinear models it is usually estimated by nested Monte Carlo, with an inner loop for each marginal likelihood. The cited paper derives upper and lower bounds on the EIG from dimensional logarithmic Sobolev inequalities, expressed as signal-to-noise ratios that depend solely on covariance matrices and Fisher information matrices; the bounds recover the exact EIG in the linear-Gaussian setting and their tightness is controlled by the nonlinearity of the forward model (arXiv 2609.32282, 2026). Distinct from decision-induced uncertainty measures, which derives mutual information as the log-loss measure of dependence: this concept is the design problem itself, choosing the experiment and bounding the criterion without nested sampling.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "For a linear-Gaussian design numpy gives the EIG in one line: 0.5 * np.linalg.slogdet(np.eye(k) + G @ S @ G.T / s2)[1], with G the design matrix, S the prior covariance and s2 the noise variance, so candidate designs are ranked in a loop. For a nonlinear forward model the nested Monte Carlo estimate averages the log-likelihood minus scipy.special.logsumexp over M inner prior draws, plus np.log(M), costing about N*M model runs per design.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds the prior covariance and each candidate design in Eigen::MatrixXd and gets the linear-Gaussian EIG from a Cholesky factor: with Eigen::LLT of I + G S G^T / s2, the log-determinant is twice the sum of the logs of the factor's diagonal, so no determinant is formed. Greedy sensor selection scores each remaining row by its marginal gain, and the nested estimator is a std::transform_reduce over outer samples.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a design criterion is a function eig from a Design to a Float, and choosing the experiment is a fold over candidate designs that keeps the best score. The forward model and the random draws are requested through abilities named in its type, so the same criterion runs under a nested Monte Carlo handler or under one that evaluates covariance-based bounds. Definitions are identified by content hash, so a stored score can cite the exact criterion that produced it.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-decision-induced-uncertainty-measures",
      description: "Expected information gain is the mutual information that the log-loss decision problem induces between parameter and data; experimental design takes that measure as its objective and maximizes it over candidate experiments.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-epistemic-aleatoric-uncertainty",
      description: "Expected information gain equals the entropy of the predicted data minus the expected entropy of the data given the parameter, so an optimal design seeks data whose spread reflects parameter uncertainty, the epistemic part, not noise.",
    },
    {
      type: "cross-reference",
      targetId: "math-information-geometry",
      description: "Information geometry uses the Fisher information as a metric on a family of distributions; here the same matrix measures how sharply a design's data respond to the parameter and enters the signal-to-noise bounds.",
    },
    {
      type: "analogy",
      targetId: "data-science-data-assimilation-4dvar",
      description: "Variational assimilation combines a background covariance with an observation-error covariance to analyse observations already taken; linear-Gaussian design uses the same two covariances to decide which observations are worth taking.",
    },
    {
      type: "analogy",
      targetId: "data-science-epistemic-potency-experiment-selection",
      description: "Bayesian optimal experimental design bounds expected information gain from covariance and Fisher information matrices so the criterion needs no nested sampling, much as epistemic potency selection prunes candidate experiments using only the causal graph and query, without solving a polynomial program.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
