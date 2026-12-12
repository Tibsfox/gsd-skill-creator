/**
 * Fuzzy Prediction Sets as E-Values -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2509.13130 (2025).
 *
 * @module departments/data-science/concepts/fuzzy-prediction-sets-e-values
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 110 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const fuzzyPredictionSetsEValues: RosettaConcept = {
  id: "data-science-fuzzy-prediction-sets-e-values",
  name: "Fuzzy Prediction Sets as E-Values",
  domain: 'data-science',
  description:
    "An e-value is a non-negative statistic whose expectation is at most 1 when its hypothesis holds, so by Markov's inequality it reaches 1/alpha with probability at most alpha. A fuzzy prediction set applies this to every candidate outcome at once: instead of including or excluding each candidate at one fixed level, it gives each candidate its own data-driven exclusion level, and thresholding at a pre-chosen alpha recovers an ordinary set that misses the true outcome with probability at most alpha. Koning and van Meer (arXiv 2509.13130, 2025) make the key observation that a fuzzy prediction set is an e-value, capturing precisely what e-values bring to predictive inference: fuzzy prediction sets inherit the merging properties of their e-value and offer richer guarantees to decision-makers, and they show in what sense optimal e-values give rise to optimal fuzzy prediction sets. Applied to conformal prediction, this yields optimal fuzzy conformal prediction sets and characterizes in what sense classical conformal prediction is optimal. Distinct from conformal prediction, which returns one binary set at a fixed miscoverage level, this concept grades each candidate by the level at which it is excluded and, through the e-value identity, makes such sets mergeable.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python with numpy, compute calibration nonconformity scores, then give each candidate label its soft-rank conformal e-value (n+1)*s/(scores.sum()+s); the fuzzy set is the array of e-values over candidates, and np.flatnonzero(e < 1/alpha) recovers an ordinary set at any level. A loop over random resplits checks that the mean e-value at the true label stays near 1, and np.mean over two models' arrays merges them.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, keep calibration scores in a std::vector<double> with their sum cached, so each candidate's soft-rank e-value is one division, and store the fuzzy set as a std::map from candidate label to e-value. Thresholding at 1/alpha with std::copy_if yields a crisp set, and merging two models is an element-wise average over the two maps, which stays a valid e-value under any dependence.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, a fuzzy prediction set can be a pure function from candidate label to Float, built from a calibration score list whose sum comes from List.foldLeft; thresholding at 1/alpha with List.filter gives a crisp set at any level, and averaging two such functions merges models. Test watch expressions can pin hand-computed values, such as e-value 2.5 for score 10 against calibration scores 1, 2, 3 and 4.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-conformal-prediction",
      description: "Builds on split conformal prediction: the exchangeable calibration scores that give one binary set at miscoverage alpha are turned into a conformal e-value per candidate, whose thresholds give a set at every level.",
    },
    {
      type: "dependency",
      targetId: "data-science-e-closure-principle",
      description: "Uses the e-value property behind the e-closure principle, expectation at most 1 under the null so Markov's inequality bounds rejection at 1/alpha, applied here to the hypothesis that a candidate is the true outcome.",
    },
    {
      type: "analogy",
      targetId: "data-science-confidence-distribution-likelihood-combination",
      description: "A confidence distribution packs confidence intervals at every level into one function of the parameter; a fuzzy prediction set packs prediction sets at every level into one function of the candidate outcome.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-sequential-testing-by-betting",
      description: "Testing by betting builds e-values as the wealth of a test martingale; fuzzy prediction sets bring the same objects into predictive inference, so e-value tools such as averaging carry over to prediction sets.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
