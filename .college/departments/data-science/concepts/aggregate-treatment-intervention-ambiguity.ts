/**
 * Aggregate Treatment Intervention Ambiguity -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2601.12120 (2026).
 *
 * @module departments/data-science/concepts/aggregate-treatment-intervention-ambiguity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 123 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const aggregateTreatmentInterventionAmbiguity: RosettaConcept = {
  id: "data-science-aggregate-treatment-intervention-ambiguity",
  name: "Aggregate Treatment Intervention Ambiguity",
  domain: 'data-science',
  description:
    "An instrumental variable Z identifies a causal effect in a linear model when it shifts the treatment X, is independent of unmeasured confounders and reaches the outcome Y only through X; the IV estimand Cov(Z,Y)/Cov(Z,X) is then read as the effect of a one-unit change in X, as if that change were one intervention. When X aggregates finer components with different effects on Y, a unit rise can happen in many ways, and the linear estimand becomes a combination of component effects weighted by how strongly Z moves each. Tsao, Muandet, Eberhardt and Perković (arXiv 2601.12120, 2026) show that the effect of an aggregate treatment (education, GDP, caloric intake) is generally ambiguous, as it depends on how the intervention is instantiated at the component level, formalize this with the aggregate-constrained component intervention distribution (ACID), and identify two key conditions under which standard IV estimators identify the aggregate effect, whose contrived nature implies major limitations on interpreting such estimates. Distinct from bipartite graphical causal models, where feedback lets different interventions fix one value with different effects, this concept places the ambiguity in a coarse treatment and asks for broader justification of the exclusion restriction.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "A short numpy simulation shows the ambiguity: draw Z, a confounder U, components X1 = a1*Z + U + noise and X2 = a2*Z + noise, outcome Y = b1*X1 + b2*X2 + U and aggregate X = X1 + X2, then compute the IV ratio np.cov(Z, Y)[0, 1] / np.cov(Z, X)[0, 1]. It lands near (a1*b1 + a2*b2)/(a1 + a2), so changing the loadings with b1 and b2 fixed moves the estimate although no component-level assumption was broken.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a Monte Carlo loop draws from std::normal_distribution with a seeded std::mt19937 and accumulates running sums for Cov(Z, Y) and Cov(Z, X). Holding components in a std::vector of structs {double a, b;} lets the aggregate have any number of parts, and the program prints the IV ratio beside sum(a_k*b_k)/sum(a_k), showing they agree and that the ratio equals one component effect only in special cases, such as equal b_k.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a component can be a record holding its instrument loading and its outcome effect, and the aggregate a List of them; a pure function computes the IV estimand with List.foldLeft as the sum of loading times effect divided by the summed loadings. A test asserts that two lists with the same aggregate shift but different loadings give different estimands, and it is stored beside the definition under its hash.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "data-science-bipartite-graphical-causal-models",
      description: "Both show that fixing a variable's value does not pin down an intervention: there feedback lets different equations be overridden, here many component-level changes reach the same aggregate value with different effects.",
    },
    {
      type: "dependency",
      targetId: "data-science-invalid-instrument-plurality-identification",
      description: "Builds on linear instrumental-variable identification; with an aggregate treatment, instruments that respect exclusion at the component level can still give different ratio estimates, which a plurality rule would read as invalidity.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-target-trial-estimand-specification",
      description: "Target-trial specification asks for treatment strategies precise enough that two analysts estimate the same number; an aggregate treatment fails that test because raising X by one unit leaves the component-level strategy unspecified.",
    },
    {
      type: "analogy",
      targetId: "data-science-interference-exposure-mapping-estimands",
      description: "An exposure mapping summarises a whole treatment vector by a coarse exposure, as an aggregate summarises its components; either coarse effect is one number without further specification only when outcomes depend on the fine treatment solely through the summary.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
