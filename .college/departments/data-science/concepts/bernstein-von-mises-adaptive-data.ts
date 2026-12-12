/**
 * Bernstein-von Mises for Adaptive Data -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2511.06639 (2025).
 *
 * @module departments/data-science/concepts/bernstein-von-mises-adaptive-data
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 112 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const bernsteinVonMisesAdaptiveData: RosettaConcept = {
  id: "data-science-bernstein-von-mises-adaptive-data",
  name: "Bernstein-von Mises for Adaptive Data",
  domain: 'data-science',
  description:
    "The Bernstein-von Mises theorem says that in a regular parametric model, with a prior continuous and positive near the true parameter, the posterior becomes approximately normal as the sample grows, centred at the maximum likelihood estimate with covariance equal to the inverse Fisher information over n. The prior washes out, a 95% credible interval nearly coincides with the Wald interval, and for i.i.d. data it inherits asymptotic 95% frequentist coverage. Adaptive collection, as in bandits or adaptive experiments, leaves Bayesian uncertainty quantification as it is for i.i.d. data, because the design's choices do not involve the parameter. Du, Nair and Janson (arXiv 2511.06639, 2025) extend the theorem to adaptively collected data, proving asymptotic equivalence between Bayesian and Wald-type frequentist uncertainty quantification without the standard stability condition. Combined with earlier frequentist results, this implies frequentist validity of Bayesian intervals where stability holds; where it fails, Bayesian uncertainty quantification is not asymptotically frequentist valid, despite the prior washing out. Distinct from the likelihood principle, which explains why Bayesian inference ignores an adaptive sampling or stopping rule, this concept asks whether the posterior interval keeps frequentist coverage: only under a stable design.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, scipy.stats.beta gives the conjugate posterior of a Bernoulli arm, and a NumPy loop over simulated adaptive runs records each run's pull count, successes and both intervals: beta.ppf at 0.025 and 0.975 for the credible interval and p_hat plus or minus 1.96 times sqrt(p_hat*(1-p_hat)/N) for Wald. Averaging the coverage flags at a stable and an unstable design shows the intervals agreeing while coverage moves with them.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, a simulation keeps per-arm success and pull counts in a std::array, draws outcomes with std::bernoulli_distribution from a seeded std::mt19937_64 and picks each next pull from past counts. Boost.Math's beta_distribution with quantile() gives credible bounds and the same counts give Wald bounds; tallying both coverage flags over many runs, with the spread of pull fractions across runs, shows whether the design is stable.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, an adaptive experiment is a pure function from a seed and an allocation policy to a list of (arm, outcome) pairs, with randomness drawn through an ability whose handler takes the seed, so every run is reproducible. Folding the list into per-arm counts yields both the Beta posterior and the Wald interval, and tests over many seeds check that their endpoints converge while a separate coverage tally reports frequentist validity.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-birnbaum-likelihood-principle",
      description: "The likelihood principle explains why the design factor of a bandit or stopping rule drops out of the posterior; Bernstein-von Mises for adaptive data starts from that fact and asks whether the resulting interval still covers.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-post-bandit-sample-mean-bias",
      description: "Both concern inference after bandit-style adaptive sampling: post-bandit bias shows that sample means are biased because sampling depends on past outcomes, while this concept asks when posterior and Wald intervals keep frequentist coverage.",
    },
    {
      type: "dependency",
      targetId: "data-confidence-intervals",
      description: "Frequentist validity here is the confidence-interval guarantee that a stated share of repeated intervals contains the true parameter; the adaptive Bernstein-von Mises result says when a Bayesian credible interval earns that guarantee.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-sequential-testing-by-betting",
      description: "Test martingales give anytime-valid guarantees that hold at data-dependent stopping times by construction, whereas posterior and Wald intervals from adaptively collected data keep asymptotic coverage only when the design is stable.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
