/**
 * Causal Variance Decomposition -- data-science concept (August-2026 arXiv scan, Statistical Inference wing).
 *
 * Source: arXiv:2608.27140 (2026).
 *
 * @module departments/data-science/concepts/causal-variance-decomposition
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 45 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const causalVarianceDecomposition: RosettaConcept = {
  id: "data-science-causal-variance-decomposition",
  name: "Causal Variance Decomposition",
  domain: 'data-science',
  description:
    "The law of total variance, Var(Y) = Var(E[Y|X]) + E[Var(Y|X)], applied recursively along an ordered list of explanatory variables, splits the marginal variance of an outcome into one component per variable plus a residual. Nothing is assumed beyond finite variance, so the components always sum to the total, but they change with the conditioning order and describe association only. A causal reading needs a causal graph: each ordered component is given a causal counterpart, and the graph decides whether that counterpart is identified from observed data. The cited paper develops this graph-based framework: under topological orderings, identification can be assessed component by component against the full causal graph, without requiring the included variables to form a causally sufficient system, and selected departures from topological order condition on intermediate variables to obtain controlled-effect interpretations, motivated by disparities in healthcare delivery (arXiv 2608.27140, 2026). It also proposes model-based plug-in estimators with an approximate Bayesian procedure for uncertainty quantification. Distinct from epistemic-aleatoric uncertainty, which uses the same law to split predictive variance into noise and ignorance; this concept adds the conditions under which variance explained means causation.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy idiom, simulate the structural equations and estimate each ordered component as a variance of fitted conditional means: np.var of sklearn LinearRegression predictions from X1, then the gain from adding X2, then the residual. networkx.topological_sort on the causal DiGraph supplies an admissible conditioning order, and a short program prints the components for two orders to show the same total split differently.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds the simulated columns in an Eigen::MatrixXd and gets each conditional mean from a least-squares solve with colPivHouseholderQr on nested design matrices. The ordered components are differences of fitted-value variances collected in a std::vector<double>, whose sum is asserted equal to the outcome variance; boost::topological_sort over a Boost.Graph adjacency_list emits reverse topological order, so its output read backwards gives the conditioning order.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes the decomposition as a pure fold over an ordered list of variable names: each step takes the variance explained so far and returns the increment from conditioning on one more variable. The ordering is a value, so two orderings are two inputs to the same content-addressed function, and a type pairing each component with an Identified or NotIdentified tag keeps the causal claim separate from the arithmetic.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-epistemic-aleatoric-uncertainty",
      description: "Both apply the law of total variance: the uncertainty split conditions on model parameters to separate noise from ignorance, while the causal decomposition conditions on explanatory variables in a graph-justified order to attribute outcome variance.",
    },
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "Whether an ordered variance component has an identified causal counterpart is assessed against the causal graph, and d-separation is the criterion that reads the required conditional independences off that graph.",
    },
    {
      type: "cross-reference",
      targetId: "stat-regression",
      description: "Regression reports R-squared as the share of outcome variance explained by the predictors; the causal decomposition asks under which graph conditions an ordered share of that variance describes what interventions would do.",
    },
    {
      type: "analogy",
      targetId: "agent-intra-skill-shapley-valuation",
      description: "Shapley valuation handles order dependence by averaging marginal contributions over orderings that respect dependencies; causal variance decomposition instead fixes an ordering justified by the causal graph and interprets each ordered component.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-interventional-mediation-effects",
      description: "In causal variance decomposition a causal graph decides whether each ordered component's causal counterpart is identified, whereas interventional mediation effects draw the mediator at random from its distribution under a chosen arm and stay identified when a treatment-induced confounder is measured.",
    },
    {
      type: "analogy",
      targetId: "data-science-generalizability-theory-benchmark-reliability",
      description: "Causal variance decomposition splits an outcome's variance into ordered components, one per explanatory variable, and asks when each reads causally; Generalizability Theory splits a benchmark score's variance among models, tasks, runs and judges, asking what share is model signal.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
