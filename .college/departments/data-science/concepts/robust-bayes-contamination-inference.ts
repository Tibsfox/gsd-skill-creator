/**
 * Robust Bayes Contamination Inference -- data-science concept (July-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2607.25665 (2026).
 *
 * @module departments/data-science/concepts/robust-bayes-contamination-inference
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 37 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const robustBayesContaminationInference: RosettaConcept = {
  id: "data-science-robust-bayes-contamination-inference",
  name: "Robust Bayes Contamination Inference",
  domain: 'data-science',
  description:
    "Robust generalised Bayes keeps the Bayesian recipe -- prior times an exponentiated fit term -- but replaces the log-likelihood with a divergence-based loss, so observations the model finds implausible are downweighted instead of dominating. What is assumed is that most data come from the model while an unknown fraction comes from some other source; what is estimated is a posterior for the model parameters whose sensitivity to any single observation, its influence function, stays bounded. Fujisawa, Adachi and Matsubara propose Hölder-Bayes, which applies the Hölder divergence to a scaled model to build a joint generalised posterior over model parameters and the contamination proportion without specifying an outlier distribution; each posterior draw flags a corresponding number of least-compatible observations, and averaging the selections gives outlier-detection scores (arXiv 2607.25665, 2026). Under fixed, non-negligible contamination they establish uniform boundedness of the posterior influence function, a finite-sample n^{-1/2} bound on posterior-averaged excess risk, and a Bernstein-von Mises theorem. Distinct from probability basics, which treats belief updating only through the likelihood-based Bayes-theorem rule; this swaps the likelihood for a robust loss and also infers how much of the data is contaminated.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy and scipy a generalised posterior on a grid of theta values is prior * np.exp(-eta * loss.sum(axis=1)), normalised to sum to one, where loss has one column per observation. Using -norm.logpdf(x, theta, 1) gives the standard posterior; the robust column -norm.pdf(x, theta, 1)**beta / beta gives a density power divergence posterior. Plotting both for data with one outlier shows the first chase it and the second stay put.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the loss is a callable loss(theta, eps, x) passed to a random-walk Metropolis sampler whose log target is log prior minus eta times the loss summed over a std::vector<double> of data, with std::normal_distribution proposals. Each kept draw stores theta and eps; std::partial_sort on absolute residuals picks the observations least compatible with it, and flag counts divided by the number of draws give outlier scores.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a loss is a function from parameter and observation to a Float, and the generalised log posterior is a pure fold over a List Float: log prior minus temperature times summed loss. Definitions are content-addressed, so the log-likelihood posterior and the divergence-based one are two hashes sharing one sampler. Flagging is List.sortBy on negated residual size then List.take k, and scores are flag counts averaged over draws.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-probability-basics",
      description: "The Bayes-theorem update there multiplies a prior by a likelihood; a generalised posterior keeps the prior and the multiplication but swaps the log-likelihood for a divergence-based loss, making that update the base case.",
    },
    {
      type: "cross-reference",
      targetId: "data-measures-of-center",
      description: "The mean-versus-median lesson there is the one-number version of this idea: a Normal-likelihood posterior follows the mean and inherits its outlier sensitivity, while a bounded-influence loss restores the resistance the median has.",
    },
    {
      type: "cross-reference",
      targetId: "math-bregman-projection",
      description: "Both fit a model by minimising a divergence: Bregman projection studies the geometry of that minimisation, while robust Bayes chooses a divergence that discounts contaminating points and exponentiates the resulting loss into a posterior.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-martingale-posterior-predictive-resampling",
      description: "Two departures from the prior-times-likelihood update: the martingale posterior replaces it with a predictive recursion, while robust generalised Bayes keeps the prior and replaces the likelihood with a loss chosen for bounded influence.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-learner-confidence-axioms",
      description: "Robust generalised Bayes downweights implausible observations by swapping the log-likelihood for a divergence-based loss; the learner confidence axioms instead treat trust in an incoming observation as its own quantity, with Bayes Rule as one special case.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-coherent-information-deletion",
      description: "Robust generalised Bayes downweights observations the model finds implausible and flags the least compatible ones as outliers; coherent information deletion instead removes withdrawn records outright, asking that removal from such loss-based posteriors stay coherent when contributions are deleted one after another.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-predictively-oriented-posterior",
      description: "Robust generalised Bayes bounds each observation's influence while assuming most data come from the model; a predictively oriented posterior handles a class in which every model is wrong, converging to the predictively optimal model average and predictively dominating generalised Bayes posterior predictives.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
