/**
 * Tempered Bayes Filter -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2512.02823 (2025).
 *
 * @module departments/adaptive-systems/concepts/tempered-bayes-filter
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 80 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const temperedBayesFilter: RosettaConcept = {
  id: "adaptive-systems-tempered-bayes-filter",
  name: "Tempered Bayes Filter",
  domain: 'adaptive-systems',
  description:
    "A recursive Bayesian filter tracks a hidden state by alternating prediction through a transition model with a Bayes-rule update on each new observation. On an imperfect model the exact update can misjudge how far to trust data and how confident to be. Tempering raises the likelihood to a power, shifting the balance between prior and data, or raises the whole posterior to a power and renormalizes, sharpening or flattening the belief; large exponents concentrate it on its mode. The tempered Bayes filter (arXiv 2512.02823, 2025) improves estimation through likelihood tempering, full-posterior tempering and one newly introduced modality, with a recursive implementation of computational complexity no higher than that of the original Bayes filter. Full-posterior tempering tunes the level of entropy in the final belief, a region of the tempering space interpolates between the Bayes and MAP filters, analytical results give conditions for improved predictive performance, and the linear Gaussian case yields a tempered Kalman filter; empirically it consistently improves predictive accuracy over the Bayes filter baseline. Distinct from filter stability, which asks whether an exact filter forgets a wrong prior, this concept alters the update itself to cope with a wrong model.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, a grid filter keeps the belief as a numpy array b over discretized states: predict with b = T.T @ b, update with b = b * lik**lam, temper with b = b**alpha, and renormalize in log space with scipy.special.logsumexp. A script sweeps lam and alpha on a deliberately misspecified model and scores each pair by the mean negative log predictive likelihood of the next observation.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen, a textbook tempered Kalman update divides the noise covariance by the likelihood exponent, K = P H^T (H P H^T + R / lambda)^-1 through an LDLT solve, and divides the posterior covariance by the posterior exponent, leaving the mean unchanged. Grid filters keep a std::vector<double> of log-weights, scaled and normalized with log-sum-exp so large exponents do not underflow.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, a belief is an association list of (state . weight) pairs and tempering is a higher-order function: (temper alpha) returns a closure that maps (expt w alpha) over the weights with mapcar and renormalizes. Composing predict, update and temper gives one filter step; alpha = 1 recovers the Bayes filter, and a large alpha piles the weight onto the most probable state, the MAP choice.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-nonlinear-filter-stability-duality",
      description: "Filter stability asks whether the exact predict-update recursion forgets a wrong initial prior; the tempered filter keeps that recursion but changes its likelihood and posterior exponents to cope with a wrong model.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-berk-nash-misspecified-model-equilibrium",
      description: "Berk-Nash equilibrium describes where learners holding a misspecified model come to rest when they act on their beliefs; the tempered filter addresses misspecification inside a recursive estimator by reshaping the belief update itself.",
    },
    {
      type: "analogy",
      targetId: "data-science-robust-bayes-contamination-inference",
      description: "Both keep the recipe of prior times an exponentiated fit term but change the fit: robust generalised Bayes uses a divergence-based loss, while likelihood tempering scales the log-likelihood by a constant at every filter step.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-variational-posterior-target-separation",
      description: "The variational hierarchy writes filtering as minimizing a likelihood-plus-KL objective; the posterior proportional to prior times likelihood to a power minimizes that objective with the likelihood term scaled by the power, so tempering reweights data against prior.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
