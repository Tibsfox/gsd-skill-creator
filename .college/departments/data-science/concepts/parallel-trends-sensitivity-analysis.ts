/**
 * Parallel Trends Sensitivity Analysis -- data-science concept (September-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2609.19386, arXiv:2609.19081 (2026).
 *
 * @module departments/data-science/concepts/parallel-trends-sensitivity-analysis
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 51 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const parallelTrendsSensitivityAnalysis: RosettaConcept = {
  id: "data-science-parallel-trends-sensitivity-analysis",
  name: "Parallel Trends Sensitivity Analysis",
  domain: 'data-science',
  description:
    "Difference-in-differences estimates the average treatment effect on the treated (ATT) as the treated group's change over time minus a control group's change. It is valid under parallel trends: without treatment, the treated group's mean outcome would have changed by as much as the control group's. That counterfactual change is unobserved, so the assumption cannot be tested; sensitivity analysis makes the gap between the two untreated changes a free parameter, bounds the ATT for every gap up to a stated size, and reports how large a gap would overturn the conclusion. The primary paper characterizes the omitted variable bias of the ATT when unobserved confounding breaks parallel trends, shows that this bias is mainly governed by the strength of confounding in the treatment assignment mechanism, and offers sensitivity statistics describing the minimum strength of confounding required to overturn the conclusions of a DiD study (arXiv 2609.19386, 2026). A second paper proposes a discordance-based sensitivity model in which parallel pretrends are necessary but not sufficient for low sensitivity (arXiv 2609.19081, 2026). Distinct from probabilities-of-causation bounds, which bound a counterfactual quantity that data cannot point-identify, this concept adds the difference-in-differences design and statistics for the violation needed to overturn its estimate.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In pandas, m = df.groupby(['treated', 'post'])['y'].mean().unstack() gives four cell means and did = (m.loc[1, 1] - m.loc[1, 0]) - (m.loc[0, 1] - m.loc[0, 0]). A sensitivity sweep is one vectorized line, att = did - np.linspace(-d, d, 41), and the breakdown value is the smallest violation at which att reaches zero. A statsmodels OLS of y on treated, post and their product returns the same did as the product's coefficient.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ needs four running means: a struct Cell holding a sum and a count, stored in a std::array of four cells indexed by 2 * treated + post, accumulates in one pass over the records, and the estimate is the double difference of the cell means. The sensitivity curve is a std::vector of att = did - delta over an ascending grid of violations, and std::find_if locates the first delta at which att reaches zero, the breakdown value.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the four cell means live in a Map keyed by a (treated, post) pair, built with List.foldLeft over immutable records; did is a pure function of that map, and the sensitivity curve is List.map applied to a grid of Float violations, each subtracted from did. A test watch expression can pin a worked example, and because definitions are pure and content-addressed its result is cached until an input changes.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "data-science-probabilities-of-causation-bounds",
      description: "Both replace a point claim about an unobservable counterfactual with an interval: causation bounds cover a quantity that data cannot point-identify, and sensitivity bounds widen with the parallel-trends violation one is willing to allow.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-dynamic-treatment-regime-sharp-bounds",
      description: "Sharp bounds give the range of effects consistent with the observed distribution under unmeasured confounding; sensitivity analysis indexes a family of such ranges by confounding strength and reports where the conclusion flips.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-proximal-causal-inference-bridge-functions",
      description: "Two responses to unmeasured confounding: proximal inference restores a point estimate by adding proxy variables and completeness conditions, while sensitivity analysis keeps the design and states how much confounding its conclusion can tolerate.",
    },
    {
      type: "dependency",
      targetId: "stat-regression",
      description: "Omitted variable bias starts in regression, where leaving out a variable shifts a coefficient by its effect on the outcome times its association with the included regressor; here the omitted variable confounds trends.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
