/**
 * Predictively Oriented Posterior -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2510.01915 (2025).
 *
 * @module departments/data-science/concepts/predictively-oriented-posterior
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 120 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const predictivelyOrientedPosterior: RosettaConcept = {
  id: "data-science-predictively-oriented-posterior",
  name: "Predictively Oriented Posterior",
  domain: 'data-science',
  description:
    "A predictively oriented posterior judges a distribution over a model's parameters by its predictions: the posterior predictive, the model's densities averaged over that distribution, should forecast new data well. Assumed is a parametric model class that may be misspecified; estimated is the distribution over parameters, whose spread expresses uncertainty as a consequence of predictive ability. When every model in the class is wrong, an ordinary posterior still concentrates, under standard regularity conditions, on the member closest in Kullback-Leibler divergence, so its predictive is one wrong model however much data arrive. McLatchie, Cherief-Abdellatif, Frazier and Knoblauch (arXiv 2510.01915, 2025) show that predictively oriented (PrO) posteriors converge to the predictively optimal model average and predictively dominate both classical and generalised Bayes posterior predictive distributions. They concentrate around the true model if the model can recover the data-generating distribution, but under non-trivial misspecification stabilise towards a non-degenerate predictively optimal posterior representing irreducible uncertainty due to model misspecification; the authors put forward a sampling algorithm based on mean field Langevin dynamics. Distinct from robust generalised Bayes, which bounds outlier influence while its posterior still concentrates on one parameter, this concept keeps the posterior spread under misspecification, as irreducible uncertainty that the misspecification causes.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a short NumPy and SciPy script contrasts posteriors on a bimodal toy: a posterior is an array of parameter values with weights, and the predictive density is the weighted average of scipy.stats.norm.pdf(x, theta, 1) over that array. Averaging np.log of the predictive over a large sample drawn from the true mixture scores a point mass at 0 against equal mass at -1 and +1, and the spread version wins.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a posterior is a std::vector of particles, each a parameter value with a weight, and the predictive density at x is a std::accumulate over the particles of weight times the Gaussian model density. A loop draws test points from the true mixture with std::normal_distribution and std::bernoulli_distribution and averages the log predictive, so a single fitted parameter and a spread-out particle cloud can be scored on one sample.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a posterior can be a List of (Float, Float) pairs, parameter and weight, and the predictive density a pure function that folds over the list with List.foldLeft, summing weight times a Gaussian density written with Float.exp. A test> watch compares the mean log predictive of a one-point list with that of the two-point list at -1 and +1 on a fixed list of test values, and content hashes pin the exact model that was scored.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-robust-bayes-contamination-inference",
      description: "Robust generalised Bayes swaps the log-likelihood for a divergence loss so outliers have bounded influence, yet its posterior still concentrates on one parameter; a predictively oriented posterior instead stays non-degenerate under misspecification.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-epistemic-aleatoric-uncertainty",
      description: "The law of total variance splits predictive variance into aleatoric and epistemic terms; under misspecification a predictively oriented posterior keeps a between-parameter term that more data do not remove, an irreducible misspecification component.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-berk-nash-misspecified-model-equilibrium",
      description: "A Berk-Nash equilibrium is where learners with a wrong model come to rest on the closest wrong model; a predictively oriented posterior is built so that inference under misspecification does not collapse onto any single wrong model.",
    },
    {
      type: "dependency",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "The paper's sampling algorithm for predictively oriented posteriors is based on mean field Langevin dynamics, the interacting-particle flow that minimizes an entropy-regularized objective over probability measures.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
