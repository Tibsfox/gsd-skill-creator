/**
 * Partial Regression Coefficient Causal Criterion try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/partial-regression-coefficient-causal-criterion
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const partialRegressionCoefficientCausalCriterionSession: TrySessionDefinition = {
  id: "data-science-partial-regression-coefficient-causal-criterion-first-steps",
  title: "When Is a Regression Coefficient a Causal Effect?",
  description:
    "Compute regression coefficients by hand from three small linear structural equation models and see confounding, mediation and post-treatment bias each change what the coefficient of X means.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Confounder model: Z has variance 1; X = 0.5 Z + eX with Var(eX) = 1; Y = 0.3 X + 0.4 Z + eY; all errors independent. The causal effect of X on Y is 0.3. Compute Var(X), Cov(X, Y) and the slope of the simple regression of Y on X.",
      expectedOutcome:
        "Var(X) = 0.25 + 1 = 1.25. Cov(X, Y) = 0.3*1.25 + 0.4*Cov(X, Z) = 0.375 + 0.4*0.5 = 0.575. The slope is 0.575/1.25 = 0.46, not 0.3: the open back-door path X <- Z -> Y adds 0.16.",
      hint: "Cov(X, Z) = 0.5 because X = 0.5 Z + eX and Var(Z) = 1.",
      conceptsExplored: ["data-science-partial-regression-coefficient-causal-criterion","data-correlation","stat-regression"],
    },
    {
      instruction:
        "Still in the confounder model, regress Y on X and Z together. Read the coefficient of X directly from the structural equation for Y, and check the back-door criterion for the set {Z}.",
      expectedOutcome:
        "Given X and Z the remaining term eY is independent of both, so the regression recovers Y = 0.3 X + 0.4 Z and the coefficient of X is 0.3, the causal effect. The back-door criterion holds: Z is not a descendant of X and it blocks the only back-door path X <- Z -> Y.",
      hint: "A back-door path is a path from X to Y that starts with an arrow into X.",
      conceptsExplored: ["data-science-partial-regression-coefficient-causal-criterion","data-science-d-separation"],
    },
    {
      instruction:
        "Mediator model: X has variance 1; M = 0.5 X + eM; Y = 0.3 X + 0.4 M + eY; errors independent. Compute the total effect of X on Y, the slope of Y on X alone, and the coefficient of X when Y is regressed on X and M.",
      expectedOutcome:
        "The total effect is 0.3 + 0.5*0.4 = 0.5, and with no confounding the simple regression slope is 0.5. Regressing on X and M recovers the structural equation, so the coefficient of X is 0.3: the effect of X not mediated by the other regressor M.",
      hint: "Substitute M into the equation for Y to get the total effect.",
      conceptsExplored: ["data-science-partial-regression-coefficient-causal-criterion","data-science-interventional-mediation-effects"],
    },
    {
      instruction:
        "In the mediator model, check the two classical criteria for the regressor set {M}. Back-door: may the set contain a descendant of X? Single-door: delete the edge X -> Y, then ask whether M d-separates X from Y and whether M is a descendant of Y.",
      expectedOutcome:
        "The back-door criterion fails because M is a descendant of X, and correspondingly the coefficient 0.3 is not the total effect 0.5. The single-door criterion holds: with X -> Y deleted the only path is X -> M -> Y, which M blocks, and M is not a descendant of Y. So the coefficient equals the direct effect 0.3. Two separate criteria were needed to interpret one regression.",
      hint: "A chain X -> M -> Y is blocked by conditioning on its middle node.",
      conceptsExplored: ["data-science-partial-regression-coefficient-causal-criterion","data-science-d-separation"],
    },
    {
      instruction:
        "Post-treatment model with an unobserved U: X and U are independent with variance 1; M = X + U + eM with Var(eM) = 1; Y = 0.3 X + U + eY. M does not cause Y. First find the slope of Y on X alone. Then regress Y on X and M: use the fact that the best linear predictor of U from X and M is (M - X)/2 to find both coefficients.",
      expectedOutcome:
        "U is independent of X, so the slope of Y on X alone is 0.3, the causal effect. Given X, M - X = U + eM has variance 2 and covariance 1 with U, so the best linear predictor of U is (M - X)/2 and the fitted regression is 0.3 X + (M - X)/2 = -0.2 X + 0.5 M. The coefficient of X is -0.2: adjusting for the post-treatment variable M creates a bias of -0.5 and flips the sign.",
      hint: "Conditioning on the collider M opens the path X -> M <- U -> Y.",
      conceptsExplored: ["data-science-partial-regression-coefficient-causal-criterion","data-science-d-separation"],
    },
    {
      instruction:
        "Apply the single-door test to the post-treatment model with regressor set {M}: delete X -> Y and ask whether M d-separates X from Y. Then say what 'generically' should mean in a statement that a graphical condition is necessary for a coefficient to equal a causal effect.",
      expectedOutcome:
        "With X -> Y deleted the remaining path is X -> M <- U -> Y; M is a collider on it, so conditioning on M opens the path and X and Y are not d-separated. The criterion fails, matching the biased coefficient -0.2. 'Generically' allows for exceptional coefficient values at which the contributions of open paths happen to cancel, so the coefficient equals the effect by numerical coincidence although the graph condition fails.",
      hint: "A collider blocks a path until it, or a descendant of it, is conditioned on.",
      conceptsExplored: ["data-science-partial-regression-coefficient-causal-criterion","data-science-d-separation"],
    },
    {
      instruction:
        "Connect the three models to the cited paper (arXiv 2511.04060). State what its abstract says the generalized criterion unifies and guarantees, and what it adds about the bias you computed in step 5.",
      expectedOutcome:
        "The paper derives a generalized graphical criterion that unifies the d-separation, single-door and back-door criteria and is a generically necessary and sufficient condition for a partial regression coefficient to coincide with a linear causal effect not mediated by other explanatory variables. It also clarifies the mechanism of post-treatment bias and characterizes it quantitatively, in one framework for graph structures previously studied case by case, using algebraic properties of acyclic directed mixed graphs and no specific probability distribution. The numbers in this session are its own worked examples, not the paper's.",
      hint: "Steps 2 and 4 needed two different criteria, and step 5 was one case of post-treatment bias; the paper treats them under one condition.",
      conceptsExplored: ["data-science-partial-regression-coefficient-causal-criterion","data-science-d-separation","data-science-identification-multiplicity-triangulation"],
    },
  ],
};
