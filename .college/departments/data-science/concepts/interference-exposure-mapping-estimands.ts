/**
 * Interference Exposure Mapping Estimands -- data-science concept (November-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2611.12690 (2026).
 *
 * @module departments/data-science/concepts/interference-exposure-mapping-estimands
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 69 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const interferenceExposureMappingEstimands: RosettaConcept = {
  id: "data-science-interference-exposure-mapping-estimands",
  name: "Interference Exposure Mapping Estimands",
  domain: 'data-science',
  description:
    "Under interference one unit's treatment can change another's outcome, so with n units and binary treatment each unit has 2^n potential outcomes, one per treatment vector. An interference neighborhood says whose treatments can matter for a unit, and an exposure mapping reduces them to a summary, such as the number of treated neighbors. Estimation is design-based over a finite population: a Horvitz-Thompson estimator weights each outcome by the inverse probability of its treatment-exposure condition. The cited paper separates the assumptions into three layers (interference neighborhoods, exposure mappings, outcome models), decomposes potential outcomes nonparametrically into direct, spillover and treatment-spillover interaction components, and separates average causal effects (ACEs) under fixed treatment-exposure conditions from expected causal effects (ECEs) under a specified allocation policy (arXiv 2611.12690, 2026). Its headline: under graph-unaware designs, nonparametric design-unbiased estimation of ACEs can require sample sizes growing exponentially in the interference degree, whereas polynomial growth can suffice for design-aligned ECEs. Under neighborhood interference, it constructs graph-aware independent-set designs with variance bounds polynomial in the maximum degree for direct and total treatment effects on every graph. Distinct from causal estimands for unstructured data, which defines an effect for text or image outcomes through a feature score, this concept defines effects when treatment spills over.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With networkx, G.neighbors(i) gives a unit's interference neighborhood and a numpy 0/1 vector z holds the assignment. The exposure mapping returns (z[i], number of treated neighbors); under a Bernoulli(p) design each condition's probability combines p with scipy.stats.binom.pmf over the unit's degree. The Horvitz-Thompson estimate of a condition's mean sums y[i] over that probability for units in the condition, then divides by n.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the graph is a std::vector of std::vector of int adjacency lists and the assignment a std::vector of char. One pass counts treated neighbors per unit for its exposure, and the probability of each treatment-exposure condition under a Bernoulli design is built from std::lgamma binomial terms. Accumulating y[i] divided by that probability gives the Horvitz-Thompson total; repeating over std::mt19937 draws shows its variance.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the graph is an immutable Map from unit to neighbor list, and an exposure mapping is a pure function from an assignment and a unit to the pair (own treatment, treated-neighbor count). An allocation policy is expressed through a randomness ability, so an expected causal effect is a handler that averages the outcome function over draws, while an average causal effect evaluates the same function at one fixed condition.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-causal-estimands-unstructured-data",
      description: "Both define an estimand where the usual average treatment effect is ill-posed: there because outcomes are text or images, here because one unit's treatment reaches the outcomes of other units.",
    },
    {
      type: "dependency",
      targetId: "data-science-target-trial-estimand-specification",
      description: "Target trial specification fixes one estimand through a protocol; under interference that protocol must also state which neighbor exposures are held fixed or which allocation policy is averaged over.",
    },
    {
      type: "dependency",
      targetId: "data-sampling-methods",
      description: "The Horvitz-Thompson estimator comes from survey sampling, where each sampled unit is weighted by its inverse inclusion probability; here the probability is that of a unit's treatment-exposure condition under the design.",
    },
    {
      type: "analogy",
      targetId: "data-science-interventional-mediation-effects",
      description: "Mediation analysis splits a treatment effect into direct and indirect parts along a mediator, while exposure mappings split it into direct, spillover and interaction parts across the units of a network.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
