/**
 * Variational Tangent Space Functional Bias -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2603.08925 (2026).
 *
 * @module departments/data-science/concepts/variational-tangent-space-functional-bias
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 114 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const variationalTangentSpaceFunctionalBias: RosettaConcept = {
  id: "data-science-variational-tangent-space-functional-bias",
  name: "Variational Tangent Space Functional Bias",
  domain: 'data-science',
  description:
    "Variational inference replaces a posterior with the closest member of a tractable family; the question is which summaries survive. Treat a summary such as a mean, a variance or a tail probability as a posterior functional, built from posterior expectations of functions of the parameter. Estimated is that functional under the variational fit; how far it is off depends on geometry, on how the summary splits between the tangent space of the family, the directions in which its members can move, and the orthogonal remainder. Sean Plummer develops this framework (arXiv 2603.08925, 2026): the leading-order bias of a posterior functional is determined by its component orthogonal to the variational tangent space, and functionals aligned with this space incur only second-order bias. For structured mean-field families the tangent space consists of block-additive functions of the parameter blocks, and under standard local asymptotic normality conditions the paper derives explicit asymptotic expansions for the bias and shows that omitted interaction directions produce first-order distortion of cross-block dependence measures. Distinct from the Bregman-projection view, which casts variational inference as a divergence projection onto a family, this concept says which summaries that projection gets wrong at first order and which only at second order.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy builds a 2 by 2 posterior covariance Sigma with correlation rho, np.linalg.inv gives the precision, and the mean-field Gaussian fit has variances 1/np.diag(precision). Drawing from both with numpy.random.default_rng and averaging theta1**2 and theta1*theta2 shows the variance error shrinking like rho squared and the covariance error like rho. NumPyro AutoNormal versus NUTS repeats the comparison on a real model.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, tabulate a posterior summary f on a tensor grid of parameter values as an Eigen::MatrixXd and double-centre it: subtract row means and column means with rowwise() and colwise() and add back the grand mean. What remains is the interaction table, the part a mean-field fit cannot track; its weighted norm, computed in one pass, flags summaries such as cross-block covariance whose error is first order.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a posterior summary is an ordinary function from a parameter pair to Float, and a mean-field fit is a record holding two independent Gaussians. A pure function double-centres a list-of-lists grid of the summary with folds to split off its block-additive part and return the interaction table, and test watches pin the toy values for several rho, cached by content hash so each check reruns only when a definition changes.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-bregman-projection",
      description: "The Bregman projection frames variational inference as projecting the posterior onto a family by a divergence; this concept takes that projected fit and asks which posterior functionals it gets wrong at first order.",
    },
    {
      type: "dependency",
      targetId: "math-information-geometry",
      description: "Information geometry supplies the picture of a model family as a manifold with tangent directions; the functional-bias result uses the tangent space of the variational family to split each summary into trusted and distorted parts.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-variational-posterior-target-separation",
      description: "That concept places filtering, smoothing and Kalman methods in one variational hierarchy built on a likelihood-plus-KL objective; this one asks, summary by summary, how far a restricted-family minimiser of such an objective misreports the posterior.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-relative-entropy-sampler-iteration-length",
      description: "Using the variational fit as the proposal of an independence Metropolis-Hastings sampler, which corrects draws toward the posterior through importance weights, is one way to remove functional bias, at an iteration length governed by the relative entropy between posterior and fit.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
