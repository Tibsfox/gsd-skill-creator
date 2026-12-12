/**
 * Variational Tangent Space Functional Bias try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/variational-tangent-space-functional-bias
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const variationalTangentSpaceFunctionalBiasSession: TrySessionDefinition = {
  id: "data-science-variational-tangent-space-functional-bias-first-steps",
  title: "Which Summaries a Mean-Field Fit Gets Wrong",
  description:
    "Work through a correlated Gaussian posterior and its mean-field approximation by hand, sort posterior summaries into block-additive and interaction parts, and see why the interaction part carries the first-order error.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a posterior that is bivariate normal with means 0, variances 1 and correlation rho = 0.6. Write the precision matrix (the inverse covariance). The mean-field Gaussian that minimises KL(q || p), the divergence variational inference uses, keeps each true mean and gives coordinate j the variance 1 divided by the j-th diagonal entry of the precision. Compute that variance.",
      expectedOutcome:
        "The precision is (1/0.64) times [[1, -0.6], [-0.6, 1]], with diagonal entries 1.5625 and off-diagonal entries -0.9375. The mean-field variance of each coordinate is 1/1.5625 = 0.64, the means stay at 0, and the two coordinates are independent under the fit.",
      hint: "The inverse of [[1, r], [r, 1]] is [[1, -r], [-r, 1]] divided by 1 - r squared; this textbook mean-field result for a Gaussian target is this concept's illustration, not the paper's.",
      conceptsExplored: ["data-science-variational-tangent-space-functional-bias","math-bregman-projection"],
    },
    {
      instruction:
        "Compare three posterior summaries under the true posterior p and the fit q: the mean of theta1, the second moment E[theta1 squared], and the cross moment E[theta1 times theta2]. Record each error as the q value minus the p value.",
      expectedOutcome:
        "Mean of theta1: 0 under both, error 0. E[theta1 squared]: 1 under p and 0.64 under q, error -0.36, which is minus rho squared. E[theta1 theta2]: 0.6 under p and 0 under q, error -0.6, which is minus rho.",
      hint: "Under q the coordinates are independent with mean zero, so E[theta1 theta2] factorises into a product of two zero means.",
      conceptsExplored: ["data-science-variational-tangent-space-functional-bias"],
    },
    {
      instruction:
        "Shrink the correlation to rho = 0.2 and then rho = 0.1 and recompute the two nonzero errors. When rho halves, by what factor does each error shrink?",
      expectedOutcome:
        "At rho = 0.2 the second-moment error is -0.04 and the cross-moment error is -0.2; at rho = 0.1 they are -0.01 and -0.1. Halving rho quarters the variance error but only halves the covariance error: in this toy the single-coordinate summary errs at second order in rho and the cross-coordinate summary at first order.",
      hint: "Here rho plays the role of the small quantity; it is a teaching device and not the expansion the paper uses.",
      conceptsExplored: ["data-science-variational-tangent-space-functional-bias"],
    },
    {
      instruction:
        "Split the summary f(theta) = theta1 squared + 3 theta1 theta2 + theta2 into a block-additive part (a function of theta1 plus a function of theta2) and an interaction part, using the fact that under any product of zero-mean coordinates the interaction is f minus E[f given theta1] minus E[f given theta2] plus E[f]. Then compute E_p[f] and E_q[f] at rho = 0.1 and split the error.",
      expectedOutcome:
        "The interaction part is 3 theta1 theta2 and the block-additive part is theta1 squared + theta2. At rho = 0.1, E_p[f] = 1 + 0.3 = 1.3 and E_q[f] = 0.99, an error of -0.31: -0.30 comes from the interaction part and only -0.01 from the block-additive part.",
      hint: "This is the ANOVA, or Hoeffding, decomposition; the block-additive functions are exactly the directions a mean-field family can move in.",
      conceptsExplored: ["data-science-variational-tangent-space-functional-bias","math-information-geometry"],
    },
    {
      instruction:
        "Now refit with a family that puts theta1 and theta2 in one block, the full-covariance Gaussians. Is theta1 theta2 still an interaction between blocks, and what happens to the cross-moment error from step 2?",
      expectedOutcome:
        "With a single block, theta1 theta2 is a function of one block and no longer a cross-block interaction. For a Gaussian target the full-covariance Gaussian minimising KL(q || p) is the posterior itself, so E[theta1 theta2] = 0.6 is recovered and the error is 0.",
      hint: "Grouping parameters into blocks decides which interactions the family can see; dependence between blocks is what stays outside.",
      conceptsExplored: ["data-science-variational-tangent-space-functional-bias","math-bregman-projection"],
    },
    {
      instruction:
        "Connect the toy to the paper (arXiv 2603.08925, 2026). State its result for structured mean-field families in your own words, and write a rule for deciding which summaries of a mean-field fit to report.",
      expectedOutcome:
        "The paper shows that the leading-order bias of a posterior functional is determined by its component orthogonal to the variational tangent space, that functionals aligned with it incur only second-order bias, that for structured mean-field families the tangent space consists of block-additive functions, and that under local asymptotic normality omitted interaction directions produce first-order distortion of cross-block dependence measures. Rule: decompose the summary; trust its block-additive part and distrust any cross-block covariance or correlation the fit reports.",
      hint: "The abstract presents this as a geometric explanation of the systematic distortion of cross-block dependencies under mean-field variational inference.",
      conceptsExplored: ["data-science-variational-tangent-space-functional-bias","data-science-relative-entropy-sampler-iteration-length"],
    },
  ],
};
