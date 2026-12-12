/**
 * Partial Regression Coefficient Causal Criterion -- data-science concept (arXiv 18-month scan 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2511.04060 (2025).
 *
 * @module departments/data-science/concepts/partial-regression-coefficient-causal-criterion
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 90 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const partialRegressionCoefficientCausalCriterion: RosettaConcept = {
  id: "data-science-partial-regression-coefficient-causal-criterion",
  name: "Partial Regression Coefficient Causal Criterion",
  domain: 'data-science',
  description:
    "In a linear structural equation model each variable is a linear function of its direct causes plus an error term, and the causal structure is drawn as a graph. A partial regression coefficient of X in a regression of Y on X and other regressors is a property of the covariance matrix; whether it equals a causal effect depends on which paths between X and Y the other regressors block or open. The back-door criterion says when it is the total effect, the single-door criterion when it is a direct effect, and both are stated through d-separation. A graph-based characterization (arXiv 2511.04060, 2025) derives a generalized graphical criterion that unifies the d-separation, single-door and back-door criteria and is a generically necessary and sufficient condition under which a partial regression coefficient coincides with a linear causal effect that is not mediated by other explanatory variables. It also gives a quantitative characterization of post-treatment bias, derived from algebraic properties of acyclic directed mixed graphs without relying on any specific probability distribution. Distinct from d-separation, which reads conditional independences off a directed acyclic graph; this adds the condition under which a fitted regression coefficient is a causal effect.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, simulate a linear SEM by drawing independent errors with rng.standard_normal and building each variable from its parents, for example X = 0.5*Z + eX and Y = 0.3*X + 0.4*Z + eY. np.linalg.lstsq on the column stack of regressors returns the partial coefficients; comparing the coefficient of X with and without Z, or with a post-treatment variable added, shows when it matches the structural 0.3.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen, store the path coefficients in a strictly triangular Eigen::MatrixXd B and the error variances in a diagonal matrix D, and compute the implied covariance as (I - B).inverse() * D * (I - B).inverse().transpose(). The partial regression coefficients of Y on a regressor set are Sxx.ldlt().solve(Sxy) on the matching sub-blocks, so no data need be simulated.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a linear SEM is a Map from each variable name to a list of (parent, coefficient) pairs, and a covariance is computed by a pure recursive function that expands each variable into its parents and error term. A two-regressor coefficient is then the closed-form ratio of covariances, so a program returns the coefficient of X for each regressor set as plain Float values to compare with the structural effect.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "D-separation decides which paths a conditioning set blocks and so which conditional independences hold; the regression criterion uses that path-blocking test to decide when a partial regression coefficient equals a linear causal effect.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-interventional-mediation-effects",
      description: "Mediation analysis splits a treatment effect into direct and indirect parts; the regression criterion identifies when a coefficient is the effect not mediated by the other regressors, the linear counterpart of a direct effect.",
    },
    {
      type: "dependency",
      targetId: "stat-regression",
      description: "Regression fits coefficients by minimizing squared residuals and reports them as associations; the graphical criterion states the structural condition under which one of those fitted coefficients can be read as a causal effect.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-identification-multiplicity-triangulation",
      description: "Identification multiplicity notes that one causal question can have several valid adjustment sets; the regression criterion characterizes, for a linear model, which sets of regressors make the coefficient equal the causal effect.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-text-confounder-treatment-leakage",
      description: "The partial regression criterion quantifies post-treatment bias from acyclic directed mixed graphs; text confounder treatment leakage shows that bias arising when text standing in for an unobserved confounder also carries signals predictive of treatment status.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
