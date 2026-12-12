/**
 * Maximum Caliber Trajectory Inference try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/maximum-caliber-trajectory-inference
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const maximumCaliberTrajectoryInferenceSession: TrySessionDefinition = {
  id: "data-science-maximum-caliber-trajectory-inference-first-steps",
  title: "Maximum Caliber: From Counting Switches to Fitting Dynamics",
  description:
    "Start with maximum entropy for one binary variable, move the same argument to paths of a two-state system, and see the fit turn into a logistic regression. Then measure irreversibility on a three-state cycle and connect to the cited paper.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Maximum entropy on states first. A variable takes values 0 or 1 and you know only that its mean is 0.75. Write the maximum-entropy distribution as p(x) proportional to exp(h*x) and solve for h.",
      expectedOutcome:
        "p(1) = 0.75 and p(0) = 0.25, so exp(h) = 0.75/0.25 = 3 and h = ln 3, about 1.099. The constraint fixes the distribution and the Lagrange multiplier h is the log-odds.",
      hint: "p(1)/p(0) = exp(h).",
      conceptsExplored: ["data-science-maximum-caliber-trajectory-inference","data-probability-basics"],
    },
    {
      instruction:
        "Now paths. A two-state system starts in a given state and takes 3 steps, each step either staying or switching, so there are 8 paths. Constrain the mean number of switches per step to 0.25. The maximum-entropy path distribution is proportional to exp(-g * number of switches). Find g and the probability of a path with 0, 1, 2 and 3 switches.",
      expectedOutcome:
        "Each step switches independently with probability s = exp(-g)/(1 + exp(-g)) = 0.25, so g = ln 3, about 1.099. Path probabilities: 0 switches 0.75^3 = 0.421875; 1 switch 0.140625 (3 such paths); 2 switches 0.046875 (3 such paths); 3 switches 0.015625. Total: 0.421875 + 0.421875 + 0.140625 + 0.015625 = 1.",
      hint: "The normalizing sum over the 8 paths factorizes as (1 + exp(-g))^3, one factor per step.",
      conceptsExplored: ["data-science-maximum-caliber-trajectory-inference"],
    },
    {
      instruction:
        "Turn it into inference. You observe one long trajectory with 100 transitions, 25 of which are switches. Estimate g, and say what regression model you have just fitted.",
      expectedOutcome:
        "The switch fraction is 25/100 = 0.25, so g = ln(0.75/0.25) = ln 3, about 1.099. This is a logistic regression with only an intercept: the log-odds of a switch is -g, about -1.099. Matching the constraint to the observed average is the same as maximizing the likelihood of the trajectory.",
      hint: "The log-odds of probability 0.25 is ln(0.25/0.75).",
      conceptsExplored: ["data-science-maximum-caliber-trajectory-inference","stat-regression"],
    },
    {
      instruction:
        "Add a covariate. An empty patch is colonized at the next step in 10 of 100 cases when its neighbour patch is empty and in 50 of 100 cases when its neighbour is occupied. Fit log-odds(colonized) = a + b * (neighbour occupied).",
      expectedOutcome:
        "a = ln(0.1/0.9) = -2.197 and a + b = ln(0.5/0.5) = 0, so b = 2.197. The coefficient b is the multiplier on the constraint that couples a patch to its neighbour, a toy stand-in for a migration parameter read off a logistic fit.",
      hint: "With one binary covariate the logistic fit reproduces the two observed fractions exactly.",
      conceptsExplored: ["data-science-maximum-caliber-trajectory-inference","stat-regression"],
    },
    {
      instruction:
        "Measure irreversibility. Three states sit on a cycle; each step moves clockwise with probability 0.75 and counter-clockwise with probability 0.25. The stationary distribution is uniform. Compute entropy production per step as the sum over i, j of pi_i * P_ij * ln(P_ij / P_ji). Repeat with 0.5 and 0.5.",
      expectedOutcome:
        "Each state contributes (1/3) * [0.75 * ln(0.75/0.25) + 0.25 * ln(0.25/0.75)], and summing the three states gives (0.75 - 0.25) * ln 3 = 0.549 nats per step. With 0.5 and 0.5 every log-ratio is ln 1 = 0, so entropy production is 0: the chain looks the same run backwards.",
      hint: "A two-state stationary chain is always reversible, which is why this step needs three states.",
      conceptsExplored: ["data-science-maximum-caliber-trajectory-inference","adaptive-systems-thermodynamic-lag-error-bound"],
    },
    {
      instruction:
        "Score predictability for the fit in step 4 with McFadden's pseudo-R^2 = 1 - (log-likelihood of the model)/(log-likelihood of an intercept-only model), one common textbook definition. The pooled colonization rate is 60/200 = 0.3.",
      expectedOutcome:
        "Model log-likelihood: 100*(0.1*ln 0.1 + 0.9*ln 0.9) + 100*ln 0.5 = -32.51 - 69.31 = -101.82. Intercept-only: 200*(0.3*ln 0.3 + 0.7*ln 0.7) = -122.17. Pseudo-R^2 = 1 - 101.82/122.17, about 0.167: knowing the neighbour's state removes about a sixth of the log-loss.",
      hint: "The abstract uses a pseudo-R^2 to characterize predictability of future states but does not say which definition; McFadden's is used here only as an example.",
      conceptsExplored: ["data-science-maximum-caliber-trajectory-inference"],
    },
    {
      instruction:
        "Connect to arXiv 2506.17495. List what the abstract says the logistic regression reveals, what it reports about estimation accuracy, and which two summary measures it introduces or uses.",
      expectedOutcome:
        "For spatio-temporal data of species occupancy in a metacommunity, the parameters of a Maximum Caliber model can be estimated through a simple logistic regression to reveal migration rates between patches, interactions between species, and local environmental suitabilities. Tested over a range of system sizes and time periods, these parameters can be estimated without bias. The paper introduces entropy production as a measure of irreversibility in system dynamics and uses pseudo-R^2 to characterize predictability of future states, and it shows the model can predict the dynamics of metacommunities that are far from equilibrium.",
      hint: "Steps 3 to 6 were toy versions (ours, not the paper's) of the logistic fit, entropy production and pseudo-R^2; the unbiasedness finding was not illustrated.",
      conceptsExplored: ["data-science-maximum-caliber-trajectory-inference","math-hamiltonian-large-deviations-quasipotential"],
    },
  ],
};
