/**
 * Proximal Causal Inference Bridge Functions -- data-science concept (September-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2609.38175, arXiv:2609.22383 (2026).
 *
 * @module departments/data-science/concepts/proximal-causal-inference-bridge-functions
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 50 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const proximalCausalInferenceBridgeFunctions: RosettaConcept = {
  id: "data-science-proximal-causal-inference-bridge-functions",
  name: "Proximal Causal Inference Bridge Functions",
  domain: 'data-science',
  description:
    "Proximal causal inference identifies a treatment effect despite an unmeasured confounder from two sets of proxies: treatment confounding proxies, which have no direct effect on the outcome, and outcome confounding proxies, which the treatment does not affect. It works through bridge functions, solutions of integral equations in observed variables. A treatment bridge is a function of the treatment proxies whose conditional mean given the outcome proxies, within one arm, equals the inverse of that arm's probability given the same outcome proxies; under completeness conditions, weighting that arm's outcomes by it recovers the mean potential outcome. An outcome bridge is the outcome-regression counterpart. The primary paper shows that the treatment bridge equation is already a balance condition in cross-proxy form: weights that are functions of the treatment proxies and covariates balance the outcome proxies and covariates, so estimating that bridge is a type of balancing weight estimation (arXiv 2609.38175, 2026). A second paper builds a proximal instrumental variable framework in which the average treatment effect is identified through either an outcome bridge or a compliance bridge (arXiv 2609.22383, 2026). Distinct from invalid-instrument plurality identification, which identifies a confounded effect through instruments, this concept adds identification from two proxy sets through bridge functions.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, discrete proxies turn the treatment bridge into a linear solve: M holds one arm's joint counts of the outcome proxy W (rows) by the treatment proxy Z (columns), the right-hand side holds the population counts of W, and q = np.linalg.solve(M, target) returns one weight per level of Z. A short script checks that M @ q reproduces the target and that np.sum(q[Z] * Y * (A == 1)) / n gives the mean potential outcome.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "With Eigen, one arm's proxy contingency table is an Eigen::MatrixXd M with rows indexed by the outcome proxy and columns by the treatment proxy, and the bridge weights come from M.colPivHouseholderQr().solve(target), where target holds the population counts of the outcome proxy. Checking M.fullPivLu().rank() first exposes a failed completeness condition: a rank-deficient table means no unique bridge solution exists.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the balance check is a pure function over immutable data: a record type holds each unit's treatment, two proxies and outcome, List.foldLeft accumulates weighted counts of the outcome proxy in one arm, and a predicate compares them with population counts. Definitions are content-addressed and pure, so a test watch expression asserting that a weight list balances a small table stays cached until a dependency changes.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "data-science-invalid-instrument-plurality-identification",
      description: "Both identify a causal effect despite unmeasured confounding by adding auxiliary variables: instruments must shift treatment without a direct path to the outcome, whereas proxies must carry information about the hidden confounder itself.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-causal-density-ratio",
      description: "The causal density ratio reweights observational samples toward the interventional law; a treatment bridge is also a reweighting, but its weights are functions of proxies because the confounder itself is unobserved.",
    },
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "The proxy conditions are conditional-independence statements, such as the outcome proxy being independent of treatment given the hidden confounder, and d-separation is how they are read off a causal graph.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-dynamic-treatment-regime-sharp-bounds",
      description: "Sharp bounds accept that unmeasured confounding leaves only an interval for the effect; proximal inference adds two proxy sets and completeness conditions to restore a single identified value.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-extreme-value-causal-identification",
      description: "Proximal causal inference handles an unmeasured confounder with two proxy sets and bridge functions that solve integral equations in observed variables; extreme-value causal identification handles one by selecting extreme treatment observations whose safeguards stay non-extreme, which makes confounding asymptotically negligible.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
