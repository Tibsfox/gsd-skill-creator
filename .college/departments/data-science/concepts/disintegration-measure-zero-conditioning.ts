/**
 * Disintegration Measure-Zero Conditioning -- data-science concept (October-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2610.10792 (2026).
 *
 * @module departments/data-science/concepts/disintegration-measure-zero-conditioning
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 58 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const disintegrationMeasureZeroConditioning: RosettaConcept = {
  id: "data-science-disintegration-measure-zero-conditioning",
  name: "Disintegration Measure-Zero Conditioning",
  domain: 'data-science',
  description:
    "Conditioning on an observation of probability zero is defined by a disintegration, not by the ratio P(A and B)/P(B). Assume a joint probability measure and a measurable observation map. A disintegration is a family of probability measures, one per observed value and concentrated on that value's level set, whose mixture under the law of the observation reproduces the joint measure. It is determined only up to a null set of observed values and belongs to the map, not the event, so two descriptions of one null event can give different conditionals. Feras A. Saad shows that techniques based on soft conditioning and neighborhood limits exhibit semantic issues from the perspective of measure theory and produce inference results that disagree with sound statistical reasoning, then constructs a disintegration-based semantics for probabilistic program traces that delivers an explicit Bayes rule for the conditional distribution, compatible with inference algorithms that require unnormalized posterior densities (arXiv 2610.10792, 2026). Distinct from basic probability, which states Bayes' theorem as P(B|A)P(A)/P(B) and so needs P(B) to be positive; this adds what conditioning means for a probability-zero observation and why limit shortcuts can disagree with it.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy a learner checks the paradox by simulation: draw x and y with rng.random(n), keep the pairs where abs(y - x) is below eps, then the pairs where abs(y / x - 1) is below eps, and compare x.mean() over each, near 1/2 and near 2/3. scipy.integrate.quad confirms that the two disintegration densities, 1 and 2x on the unit interval, integrate to one: the answer belongs to the observation map, not to the event.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ can carry the base measure with each weight: a trace weight is a struct holding a log value and the count of continuous dimensions it is a density over, and operator+ only adds weights with equal counts, so a probability mass is never added to a density value. A short program with std::mt19937 and std::uniform_real_distribution averages x inside the band and inside the wedge and prints both limits, near 0.5 and 0.667.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the observation map is an ordinary pure function passed as an argument, so conditioning on y - x and conditioning on y / x are visibly two different calls with two different content hashes, even though both name the diagonal. A Random ability supplies the draws, one handler replays the same seed through the band and the wedge estimator, and a fold returns the pair of means near (0.5, 0.667).",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-probability-basics",
      description: "Basic probability introduces the conditional P(A|B) and states Bayes' theorem as a ratio with the probability of the conditioning event in the denominator; disintegration is the definition that still works when that probability is zero.",
    },
    {
      type: "dependency",
      targetId: "stat-conditional-probability",
      description: "Bayes' theorem in ratio form updates on events of positive probability; with densities the same prior-times-likelihood rule covers observations of probability zero, provided each density is taken against a stated base measure.",
    },
    {
      type: "analogy",
      targetId: "data-science-improper-prior-proper-approximation",
      description: "Both test a target posterior against a limit of well-defined ones: there, whether posteriors from proper priors approximating an improper prior converge to its posterior; here, whether the limit of posteriors given shrinking neighbourhoods of a probability-zero observation agrees with the disintegration.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-causal-density-ratio",
      description: "A causal density ratio compares two probability laws on the same variables through a density of one against the other; a disintegration factors one joint law into a marginal and a family of conditionals.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
