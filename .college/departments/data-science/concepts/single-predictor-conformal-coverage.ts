/**
 * Single Predictor Conformal Coverage -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2512.04566 (2025).
 *
 * @module departments/data-science/concepts/single-predictor-conformal-coverage
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 101 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const singlePredictorConformalCoverage: RosettaConcept = {
  id: "data-science-single-predictor-conformal-coverage",
  name: "Single Predictor Conformal Coverage",
  domain: 'data-science',
  description:
    "Split conformal prediction calibrates a threshold on n held-out scores and guarantees marginal coverage: averaged over the draw of the calibration set and the test point, the prediction set contains the true outcome with probability at least 1 - alpha under exchangeability. Once a calibration set is fixed, the coverage of that one fitted predictor over future test points is itself random; for i.i.d. continuous scores it follows a Beta law whose spread shrinks as n grows, so at small n a single predictor can cover well below nominal while the average stays right. The paper notes that small calibration sets are frequent in surrogate modelling that quantifies error at different regions, and proposes a new statistical guarantee that offers probabilistic information for the coverage of a single conformal predictor (arXiv 2512.04566, 2025). The guarantee converges to the standard conformal solution for large calibration sets, still informs at small sizes, and comes with open-access software for use alongside common conformal prediction libraries. Distinct from data-science-conformal-prediction, which states the marginal bound averaged over calibration sets, this concept treats one predictor's coverage as a distribution and states the guarantee on it.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy sorts n calibration scores and takes the k-th smallest, k = ceil((n + 1)(1 - alpha)), as the threshold. Repeating this over thousands of simulated calibration sets and evaluating each threshold's true coverage through the score CDF gives a histogram to set beside scipy.stats.beta(k, n + 1 - k), and beta.cdf(1 - alpha, k, n + 1 - k) is the chance that one predictor undercovers.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, std::nth_element pulls the k-th order statistic from a std::vector<double> of calibration scores without a full sort, and std::mt19937 with std::normal_distribution simulates fresh calibration sets. boost::math::ibeta(k, n + 1 - k, x) gives the probability that one predictor's coverage falls below x, so a short loop tabulates how that probability and the spread change with n.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the threshold is a pure function from a calibration list to its k-th smallest score, and the coverage law needs no special library: the chance that coverage falls below x equals the chance that at least k of n Uniform(0, 1) draws fall below x, a binomial tail summed by a fold over j from k to n. A seeded randomness handler drives a property test comparing simulation with it.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-conformal-prediction",
      description: "Builds on split conformal prediction with the same calibrated quantile threshold; where that concept states coverage averaged over calibration sets, this one asks how coverage is distributed for the one predictor actually fitted.",
    },
    {
      type: "analogy",
      targetId: "data-confidence-intervals",
      description: "The 95% of a confidence interval describes the procedure over repeated samples, not one realized interval; marginal conformal coverage likewise describes calibration draws, and this concept quantifies how one realized predictor fares.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-transductive-conformal-efficiency-bound",
      description: "Both refine the single-test-point marginal statement of conformal prediction: transductive conformal requires one set to cover several test outcomes jointly, while this concept describes how one calibrated predictor's coverage is distributed.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-calibration-guarantees-not-belief-states",
      description: "Both read conformal coverage as a frequency property of a procedure over repeated calibration; that concept argues it is a confidence device rather than a belief state, and this one measures how a single predictor's coverage scatters.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
