/**
 * Variational Posterior Target Separation -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2604.12158 (2026).
 *
 * @module departments/data-science/concepts/variational-posterior-target-separation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 124 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const variationalPosteriorTargetSeparation: RosettaConcept = {
  id: "data-science-variational-posterior-target-separation",
  name: "Variational Posterior Target Separation",
  domain: 'data-science',
  description:
    "Given a prior p(x) on a hidden state and a likelihood p(y|x), every candidate law q satisfies E_q[-log p(y|X)] + KL(q||p) = KL(q||p(x|y)) - log p(y). Since a KL divergence is non-negative and zero only between equal laws, this likelihood-plus-KL objective never falls below minus the log evidence and reaches it only at the posterior. Hammoud (arXiv 2604.12158, 2026) proves this identity at each step of a discrete-time hidden Markov model, J_t(q_t) = KL(q_t||p_t^a) - log p(y_t|y_{0:t-1}), and for whole paths, placing Bayesian filtering and smoothing, variational data assimilation, KL-regularized control and Kalman-type methods in one hierarchy: the analysis and smoothing posteriors are the unique minimizers whenever admissible. Strong- and weak-constraint 4D-Var are MAP estimators under the stated Gaussian assumptions; KL-regularized control recovers the posterior only when passive dynamics, likelihood cost, temperature and a restrictive policy-class representability condition all match; the linear-Gaussian case yields the Kalman analysis exactly, the ensemble Kalman filter only in the infinite-ensemble limit; and RMSE-based RL rewards may define effective estimators or pseudo-posteriors, not exact posterior recovery, unless they realize the likelihood-plus-KL objective. Distinct from 4D-Var data assimilation, which presents the variational cost and the ensemble filter as operational methods, this concept names the target each objective estimates.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy or scipy a scalar linear-Gaussian step checks the identity: with prior N(m, P) and y = x + noise of variance R, write J(mu, s2) for a Gaussian candidate in closed form (expected Gaussian negative log-likelihood plus Gaussian KL), minimize it with scipy.optimize.minimize, and confirm the minimizer is the Kalman mean m + K(y - m) with variance (1 - K)P, K = P/(P + R), and the minimum is -log N(y; m, P + R).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen the multivariate check is a function returning J(mu, S) from the Gaussian expected log-likelihood and the closed-form Gaussian KL, using LLT Cholesky solves and log-determinants. A test compares its minimizer with the Kalman update mu = m + K(y - Hm), K = PH^T(HPH^T + R)^-1, and its minimum with minus the log evidence; a MAP routine matches the mean in this linear case but returns no covariance.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the objectives can be values of one type, with constructors for likelihood plus KL, a MAP cost and an RMSE reward, and a pure evaluator over candidates encoded as records of probabilities on a finite state space. Tests assert that only the likelihood-plus-KL objective has the exact posterior as its unique minimizer, and the hash of each objective's definition records which target a reported estimate came from.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-data-assimilation-4dvar",
      description: "Builds on the 4D-Var cost function and the ensemble Kalman filter, reading the variational cost as a MAP objective under Gaussian assumptions and the ensemble filter as an approximation to the forecast-to-analysis map.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-variational-tangent-space-functional-bias",
      description: "When the posterior lies outside the admissible family, minimizing likelihood plus KL returns the closest member instead, and the tangent-space result says which posterior summaries that substitute still gets right to leading order.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-amortized-inference-learned-bayes-rules",
      description: "Both show that the training objective fixes the target: minimizing expected loss learns a Bayes decision rule, while minimizing likelihood plus KL over distributions recovers the posterior law itself.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-tempered-bayes-filter",
      description: "Weighting the likelihood term by a temperature makes the minimizer a tempered posterior proportional to prior times likelihood to that power, a deliberate change of target that the tempered filter uses under model error.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
