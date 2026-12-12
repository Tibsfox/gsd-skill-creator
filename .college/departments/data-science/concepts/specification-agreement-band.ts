/**
 * Specification Agreement Band -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2611.40373 (2026).
 *
 * @module departments/data-science/concepts/specification-agreement-band
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 130 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const specificationAgreementBand: RosettaConcept = {
  id: "data-science-specification-agreement-band",
  name: "Specification Agreement Band",
  domain: 'data-science',
  description:
    "When several specifications of one analysis, such as alternative outcome definitions, use the same data, each targets its own population effect, and estimates differ through sampling noise as well as real disagreement. The agreement band makes the real part an estimand: weight each specification and take the width of the smallest interval containing a prescribed weight of the population effects; weight one gives the full range, weight one half asks how tightly specifications carrying half the weight agree. Confidence bounds on the width keep noise from passing as disagreement. Chatterjee (arXiv 2611.40373, 2026) constructs simultaneous confidence bounds for this width: the lower endpoint is determined by shortest paths and a weighted maximum-flow problem, while the sharp upper endpoint, characterized via linear programs, must account for competing subsets. The bands require neither a reference analysis nor a unique optimal subset. In experimental earnings data, the nominal band supports agreement on at least half of the outcome definitions within 1,000 dollars, although the estimated full range is 1,395 dollars. Distinct from identification multiplicity and triangulation, which asks what agreement among identification strategies shows about their assumptions, this concept gives the population-level spread of a collection of specifications an estimand and simultaneous bounds.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the K specification estimates and their weights are numpy arrays, and a bootstrap over units re-runs every specification on each resample to give their joint sampling distribution. A short function sorts the effects and slides a window to find the shortest span whose weight reaches gamma, and the bootstrap quantile of the largest standardized deviation sets simultaneous intervals for the band.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the effects sit in a std::vector of (value, weight) pairs; std::sort plus a two-pointer sweep finds the shortest window whose weight reaches gamma in O(K log K). A resampling loop over an Eigen matrix of bootstrap estimates computes the max-|t| critical value, and for a handful of specifications a bitmask loop over subsets checks the smallest width compatible with the simultaneous intervals.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the specifications are a List of records with a name, estimate and weight; a pure function sorts them and folds a sliding window to return the shortest span reaching weight gamma. A second function maps it over bootstrap resamples held as a List (List Float), and tests pin small hand-worked cases, such as four equal-weight effects whose half-weight width is known.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-identification-multiplicity-triangulation",
      description: "Triangulation asks what agreement among identification strategies can show about their assumptions; the agreement band supplies an estimand and confidence bounds for how much such analyses actually disagree in the population.",
    },
    {
      type: "dependency",
      targetId: "data-confidence-intervals",
      description: "The band extends a confidence interval from one parameter to a functional of many: bounds on the width of the shortest interval holding a prescribed weight of specification effects.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-multiverse-decision-importance",
      description: "Both start from an analysis repeated across plausible choices; multiverse decision importance scores which judgment call moves the result, while the agreement band bounds how widely the resulting population effects spread.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-selective-inference-pvalue-fission",
      description: "Ordinary intervals placed on the specifications that look most extreme after seeing the estimates are selected inferences that undercover; the agreement band sidesteps this by using bounds that hold simultaneously.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
