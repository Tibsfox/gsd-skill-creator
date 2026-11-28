/**
 * Causal Variance Decomposition try-session (August-2026 arXiv scan).
 *
 * @module departments/data-science/try-sessions/causal-variance-decomposition
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const causalVarianceDecompositionSession: TrySessionDefinition = {
  id: "data-science-causal-variance-decomposition-first-steps",
  title: "Causal Variance Decomposition: When Variance Explained Means Causation",
  description:
    "Decompose an outcome's variance by hand in a three-variable linear model, watch the components change with the conditioning order, and use the causal graph to decide which components describe what interventions would do.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with one binary explanatory variable X, equally likely 0 or 1. Given X = 0 the outcome Y has mean 2 and variance 1; given X = 1 it has mean 6 and variance 3. Compute the variance of the conditional mean, the mean of the conditional variance, their sum, and the share of variance explained by X.",
      expectedOutcome:
        "The overall mean is 4, so the variance of the conditional mean is 0.5 x (2 - 4)^2 + 0.5 x (6 - 4)^2 = 4, and the mean conditional variance is (1 + 3)/2 = 2. The law of total variance gives Var(Y) = 4 + 2 = 6, with 4/6 = 0.667 explained by X. The identity holds for any joint distribution with finite variance and makes no causal claim.",
      hint: "Var(Y) = Var(E[Y|X]) + E[Var(Y|X)]: between-group spread plus average within-group spread.",
      conceptsExplored: ["data-science-causal-variance-decomposition","data-measures-of-spread","data-science-epistemic-aleatoric-uncertainty"],
    },
    {
      instruction:
        "Take the linear model X1 ~ N(0,1), X2 = X1 + e, Y = X1 + X2 + u, with e and u independent N(0,1) noises. Write Y in terms of X1, e and u and find Var(Y). Then decompose in the order X1 then X2: the variance of E[Y|X1], the average variance of E[Y|X1,X2] given X1, and the residual.",
      expectedOutcome:
        "Y = 2 X1 + e + u, so Var(Y) = 4 + 1 + 1 = 6. E[Y|X1] = 2 X1 has variance 4. Given X1, E[Y|X1,X2] = X1 + X2 varies only through e, with variance 1. The residual is Var(u) = 1. The ordered components are 4, 1, 1: X1 is credited with 66.7% of the variance and X2 with 16.7%.",
      hint: "Applying the law of total variance again to the within-group term peels off one variable at a time.",
      conceptsExplored: ["data-science-causal-variance-decomposition","stat-regression"],
    },
    {
      instruction:
        "Reverse the order: condition on X2 first, then X1. You need Var(X2), Cov(X1, X2), E[X1|X2] and Var(X1|X2) for jointly normal variables. Compute the three components and compare the shares with step 2.",
      expectedOutcome:
        "Var(X2) = 2 and Cov(X1, X2) = 1, so E[X1|X2] = X2/2 and Var(X1|X2) = 0.5. Then E[Y|X2] = 1.5 X2 has variance 2.25 x 2 = 4.5, the X1 increment is 0.5, and the residual is 1: components 4.5, 0.5, 1, again summing to 6. Now X2 is credited with 75% and X1 with 8.3%. The same data give two different variance-explained tables.",
      hint: "For jointly normal variables E[X1|X2] = Cov(X1,X2)/Var(X2) times X2, and Var(X1|X2) = Var(X1) - Cov(X1,X2)^2/Var(X2).",
      conceptsExplored: ["data-science-causal-variance-decomposition","data-correlation"],
    },
    {
      instruction:
        "Read the model as a causal graph: X1 -> X2, X1 -> Y, X2 -> Y. Compute the mean of Y when X2 is forced to a value x, and the variance of that mean as x ranges over X2's own distribution. Do the same for forcing X1. Compare with the first components in steps 2 and 3.",
      expectedOutcome:
        "Forcing X2 = x cuts the arrow from X1, so the mean of Y is 0 + x and its variance over X2's distribution is Var(X2) = 2, not the 4.5 obtained by conditioning: the extra 2.5 is X1 acting as a common cause. Forcing X1 = x gives mean 2x with variance 4, equal to the conditioning component. The order X1, X2 is the graph's topological order, and there the first component matches the intervention.",
      hint: "Conditioning on X2 also tells you about X1; forcing X2 does not. A topological order lists every variable after its causes.",
      conceptsExplored: ["data-science-causal-variance-decomposition","data-science-d-separation","math-correlation-causation"],
    },
    {
      instruction:
        "Add an unmeasured common cause. Let U ~ N(0,1) be unobserved, X2 = X1 + U, and Y = X1 + X2 + U + u. Find Var(Y) and the observed components in the order X1, X2. Then work out how much variance in Y the variation of X2 not caused by X1 actually transmits through the arrow X2 -> Y.",
      expectedOutcome:
        "Y = 2 X1 + 2U + u, so Var(Y) = 4 + 4 + 1 = 9. The X1 component is still 4 and still matches forcing X1. Because U = X2 - X1 can be recovered from the observed pair, E[Y|X1,X2] = 2 X2, so the observed X2 component is 4 Var(U) = 4 and the residual is 1. But forcing X2 moves Y one for one, so that variation transmits only 1. One component is causal and the other is not, in the same table.",
      hint: "Whether a component can be read causally is a question about that component and the full graph, including variables left out of the decomposition.",
      conceptsExplored: ["data-science-causal-variance-decomposition","data-science-d-separation","data-science-invalid-instrument-plurality-identification"],
    },
    {
      instruction:
        "Return to the model of step 2 and look again at the reversed order, where X2 is an intermediate variable between X1 and Y. Interpret the X1 increment of 0.5 using the direct coefficient of X1 on Y. Then state, from the abstract, what the cited paper adds to this picture.",
      expectedOutcome:
        "With X2 held fixed, a unit change in X1 moves Y by its direct coefficient 1, and X1 keeps variance 0.5 within a level of X2, so the increment is 1^2 x 0.5 = 0.5: a controlled, direct-path reading in place of the total-effect 4. The paper (arXiv 2608.27140) develops a graph-based framework for defining causal counterparts of ordered variance components and establishing their identification; under topological orderings identification can be assessed component by component without a causally sufficient variable set, and departures that condition on selected intermediate variables give controlled-effect interpretations, motivated by disparities in healthcare delivery.",
      hint: "The abstract also proposes model-based plug-in estimators with an approximate Bayesian procedure for uncertainty quantification and a simulation study of finite-sample performance; it reports no headline number.",
      conceptsExplored: ["data-science-causal-variance-decomposition"],
    },
  ],
};
