/**
 * Asymptotic Unimodality Local Consistency -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2601.04198 (2026).
 *
 * @module departments/adaptive-systems/concepts/asymptotic-unimodality-local-consistency
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 99 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const asymptoticUnimodalityLocalConsistency: RosettaConcept = {
  id: "adaptive-systems-asymptotic-unimodality-local-consistency",
  name: "Asymptotic Unimodality Local Consistency",
  domain: 'adaptive-systems',
  description:
    "Prediction-error and maximum-likelihood identification fit a linear dynamical system, including the Kalman filter used for state estimation, by minimizing a criterion that is generally non-convex, so a local search can stop at a local minimizer instead of the true parameter. Asymptotic unimodality says when that is harmless: if, as the data record grows, the criterion converges to a limit whose single local minimizer is the true value, then under suitable regularity every local minimizer found on a long record lies near that value. Léo Simpson and Moritz Diehl analyze the case where only the Kalman gain is estimated (arXiv 2601.04198, 2026) and prove that local solutions are statistically consistent estimates of the true Kalman gain: as the dataset grows, the objective function converges to a limit with a unique local (and therefore global) minimizer. Their practical takeaway is that difficulties caused by local minimizers in system identification are, at least, not attributable to the tuning of the Kalman gain. Distinct from functional identifiability, which asks whether ideal data single out the dynamics at all, this concept asks whether every local minimizer a search can return is a consistent estimate.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy simulates the scalar model and scipy.signal.lfilter with numerator [1, -a] and denominator [1, -(a-K)] turns outputs y into prediction errors e for a gain K. Averaging e**2 over a grid of K gives the empirical criterion; counting interior grid points lower than both neighbours finds local minima, and repeating at N = 100, 1000, 10000 shows the minimizer settling near the Riccati gain.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, the record sits in a std::vector<double> and a function V(K) runs the predictor loop, e = y - xhat then xhat = (a-K)*xhat + K*y, accumulating e*e and returning the mean. Testing V[i] < V[i-1] && V[i] < V[i+1] over a grid counts local minima. For a vector state, Eigen holds the gain matrix and the criterion becomes, for example, the trace of the sample innovation covariance.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, the predictor is a reduce over the observation list that carries the pair (xhat . sum-of-squares), and a (lambda (k) ...) closing over the data makes the criterion a first-class function of the gain. Mapping it over a list of gains and scanning consecutive triples with loop finds local minima; calling it on longer records shows the minimizer settling toward the steady-state Kalman gain.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-functional-identifiability",
      description: "A unique minimizer of the large-data criterion presupposes that the data determine the parameter; functional identifiability settles that recoverability question, and asymptotic unimodality then asks whether local search reaches the recovered value.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-excitation-gramian-as-information-curvature",
      description: "The excitation Gramian measures the curvature that explored regressor directions give a linearly parameterized estimator; asymptotic unimodality is a global statement that the large-data criterion has no second basin where search could stop.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-self-tuning-regulator",
      description: "A self-tuning regulator re-estimates plant coefficients by least squares, a convex problem; a Kalman gain enters the predictor recursively, so its prediction-error fit is not of that form, and asymptotic unimodality explains why local search still suffices.",
    },
    {
      type: "cross-reference",
      targetId: "math-quantitative-gamma-convergence",
      description: "Gamma-convergence of functionals is built so that minimisers pass to the limit; asymptotic unimodality asks the same of local minimizers, which a value limit alone does not control, and gets it when the large-data limit has only one and the criterion converges in a suitably regular sense, slopes included.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
