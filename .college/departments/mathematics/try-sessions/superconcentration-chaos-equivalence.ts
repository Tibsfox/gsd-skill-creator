/**
 * Superconcentration-Chaos Equivalence try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/mathematics/try-sessions/superconcentration-chaos-equivalence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const superconcentrationChaosEquivalenceSession: TrySessionDefinition = {
  id: "math-superconcentration-chaos-equivalence-first-steps",
  title: "When the Poincare Bound Is Not Sharp",
  description:
    "Compare true variances with the Poincare bound for the maximum of Gaussians, then watch the maximising index change under small resampling and see that the two effects are one identity.",
  estimatedMinutes: 23,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let X be one standard Gaussian. The Poincare inequality says Var f(X) is at most E[f'(X)^2]. Compute both sides for f(x) = x and for f(x) = x^2, using E[X^2] = 1 and E[X^4] = 3.",
      expectedOutcome:
        "For f(x) = x both sides equal 1, so the bound is attained. For f(x) = x^2 the variance is 3 - 1 = 2 and the bound is E[4X^2] = 4: not attained, but of the same order. Neither is superconcentrated.",
      hint: "Var(X^2) = E[X^4] - (E[X^2])^2.",
      conceptsExplored: ["math-superconcentration-chaos-equivalence","math-poincare-log-sobolev-functional-inequalities"],
    },
    {
      instruction:
        "Take two independent standard Gaussians and f = max(X1, X2). What is the gradient of f, and what Poincare bound does it give? Then compute Var f exactly using E[max] = 1/sqrt(pi) and the fact that max^2 + min^2 = X1^2 + X2^2 with max^2 and min^2 equally distributed.",
      expectedOutcome:
        "The gradient is the unit vector pointing at the larger coordinate, so E|grad f|^2 = 1 and the bound is 1. E[max^2] = 1 and E[max] is about 0.564, so Var f = 1 - 1/pi, about 0.682: already below the bound.",
      hint: "min(X1, X2) = -max(-X1, -X2), and (-X1, -X2) has the same law as (X1, X2).",
      conceptsExplored: ["math-superconcentration-chaos-equivalence","math-poincare-log-sobolev-functional-inequalities"],
    },
    {
      instruction:
        "Simulate the maximum of n = 1000 independent standard Gaussians over many trials and estimate its variance. What is the Poincare bound for this n?",
      expectedOutcome:
        "The gradient is still a unit vector, so the bound is 1 for every n, but the simulated variance is roughly 0.12. The variance of the maximum decays like 1/log n while the bound stays put: superconcentration.",
      hint: "np.random.standard_normal((20000, 1000)).max(axis=1).var() is enough.",
      conceptsExplored: ["math-superconcentration-chaos-equivalence","math-generic-chaining-majorizing-measures"],
    },
    {
      instruction:
        "Define the Ornstein-Uhlenbeck perturbation with correlation rho between 0 and 1: X^rho = rho X + sqrt(1 - rho^2) X', where X' is an independent copy of X. Check that each coordinate of X^rho is again standard Gaussian and find its covariance with the same coordinate of X. Evaluate the mixing coefficient for rho = 0.8.",
      expectedOutcome:
        "The variance is rho^2 + (1 - rho^2) = 1 and the covariance with the original coordinate is rho. For rho = 0.8 the fresh noise enters with coefficient 0.6. rho = 1 leaves the input unchanged; rho = 0 replaces it entirely.",
      hint: "X and X' are independent, so variances of the two terms add.",
      conceptsExplored: ["math-superconcentration-chaos-equivalence"],
    },
    {
      instruction:
        "For n = 2 the maximising index is decided by the sign of D = X1 - X2. D and its perturbed version have correlation rho, and two centred jointly Gaussian variables with correlation rho share a sign with probability 1/2 + arcsin(rho)/pi. Evaluate the probability that the maximising index is unchanged for rho = 1, rho = 0.5 and rho = 0.",
      expectedOutcome:
        "The probabilities are 1, 2/3 and 1/2. Even at correlation 0.5 the index of the maximum has changed one time in three.",
      hint: "arcsin(0.5) = pi/6, so 1/2 + 1/6 = 2/3.",
      conceptsExplored: ["math-superconcentration-chaos-equivalence"],
    },
    {
      instruction:
        "For Gaussian inputs there is an exact identity: Var f(X) equals the integral over rho from 0 to 1 of E[grad f(X) . grad f(X^rho)]. For the maximum, the dot product of the two unit gradients is 1 if the maximising index is unchanged and 0 otherwise. Integrate your step 5 formula over rho and compare with step 2.",
      expectedOutcome:
        "The integral is 1/2 + (1/pi)(pi/2 - 1) = 1 - 1/pi, about 0.682, exactly the variance from step 2. The Poincare bound 1 is what the integral would give if the maximising index never moved, so the variance is small precisely when the index is forgotten quickly: superconcentration and chaos are the same statement.",
      hint: "The antiderivative of arcsin(rho) is rho arcsin(rho) + sqrt(1 - rho^2); between 0 and 1 it gives pi/2 - 1.",
      conceptsExplored: ["math-superconcentration-chaos-equivalence","math-poincare-log-sobolev-functional-inequalities"],
    },
    {
      instruction:
        "Move to a Poisson point process with intensity measure lambda. The Poincare inequality there reads Var F <= E of the integral of (D_x F)^2 against lambda, where D_x F is the change in F when a point is added at x. Compute both sides for F = number of points in a set A. Then read the abstract of arXiv 2603.23053 and say what it proves in this setting.",
      expectedOutcome:
        "Adding a point at x changes the count by 1 if x is in A and 0 otherwise, so the bound is lambda(A), equal to the Poisson variance: the count is not superconcentrated. The paper establishes the equivalence between superconcentration and chaotic behaviour under Ornstein-Uhlenbeck perturbations on the Poisson space, and applies it to box-crossing indicators in certain critical continuum percolations and to counts in random geometric graphs in the dense regime.",
      hint: "A Poisson variable with mean m has variance m. On Poisson space the Ornstein-Uhlenbeck perturbation deletes each point independently with a small probability and adds an independent sprinkling of new points.",
      conceptsExplored: ["math-superconcentration-chaos-equivalence","math-geometric-graph-manifold-recovery"],
    },
  ],
};
