/**
 * Causal Tail Coefficient Ancestry -- data-science concept (November-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2611.18225 (2026).
 *
 * @module departments/data-science/concepts/causal-tail-coefficient-ancestry
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 78 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const causalTailCoefficientAncestry: RosettaConcept = {
  id: "data-science-causal-tail-coefficient-ancestry",
  name: "Causal Tail Coefficient Ancestry",
  domain: 'data-science',
  description:
    "The causal tail coefficient of an ordered pair of variables is the limit, as a threshold rises, of the expected distribution-function value of the second variable given that the first exceeds a high quantile. It measures how far an extreme value of one variable drags the other into its own upper tail, and it is the mean of a conditional tail limit distribution; for independent variables it equals one half. In heavy-tailed linear and recursive max-linear structural equation models the coefficient equals one if and only if the first variable is an ancestor of the second, so the two orders of a pair reveal causal ancestry from extremes. An asymptotic theory for the rank-based estimator with an intermediate threshold establishes joint asymptotic normality for the entire coefficient matrix and consistency of a multiplier bootstrap for simultaneous inference, which leads to confidence graphs for the ancestral graph with asymptotic coverage guarantees (arXiv 2611.18225, 2026). Distinct from extreme-value causal identification, which uses tail behaviour to identify the size of a causal effect under hidden confounding: this concept uses a pairwise tail coefficient to decide which variable is an ancestor of which.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy and scipy.stats.rankdata, compute r1 = rankdata(x1)/n and r2 = rankdata(x2)/n, take the k rows with the largest x1 via np.argsort(x1)[-k:], and average r2 over them to estimate the coefficient for the ordered pair (1, 2); swapping roles gives the reverse order. A loop over all ordered pairs fills a p-by-p matrix, and on simulated Pareto-noise data the entries near one flag candidate ancestor relations.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the sample is an Eigen::MatrixXd with one column per variable. Ranks come from sorting an index vector with std::sort, and std::nth_element finds the k largest values of the conditioning column without a full sort. The estimate for an ordered pair is the mean normalised rank of the second column over those k rows, written into a p-by-p Eigen matrix by a double loop over ordered pairs.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a sample is a List of (Float, Float) pairs. A pure function ranks each coordinate by sorting, keeps the k pairs with the largest first coordinate using List.sortBy and List.take, and averages the normalised ranks of their second coordinates. The reverse coefficient is the same function applied after swapping every pair, so the ancestry check compares two calls on the same immutable data.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-extreme-value-causal-identification",
      description: "Both exploit the fact that a sum of independent heavy-tailed variables is extreme mainly through one term; that concept identifies an effect size under hidden confounding, while this one decides causal ancestry between two variables.",
    },
    {
      type: "analogy",
      targetId: "data-science-causal-graph-confidence-regions",
      description: "Both report uncertainty about learned causal structure as a set-valued statement with asymptotic coverage: that concept gives a confidence region of CPDAGs, this one a confidence graph for the ancestral graph built from tail coefficients.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-markov-boundary-causal-discovery",
      description: "Markov boundary discovery learns a graph's Markov equivalence class through each variable's Markov boundary, a notion defined by conditional independence; the causal tail coefficient instead reads ancestry from an asymmetry in the joint upper tail, using no conditional-independence relation.",
    },
    {
      type: "dependency",
      targetId: "stat-multiple-testing",
      description: "A confidence graph makes one claim about every ordered pair of variables at once, so it needs simultaneous inference over the whole coefficient matrix, because the error rates of separate pairwise tests compound.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
