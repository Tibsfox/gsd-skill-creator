/**
 * Two-Time-Scale Population Selection try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/two-time-scale-population-selection
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const twoTimeScalePopulationSelectionSession: TrySessionDefinition = {
  id: "adaptive-systems-two-time-scale-population-selection-first-steps",
  title: "Two Clocks: Fast Learners, Slow Selection",
  description:
    "You work a two-type population by hand: a fast noisy relaxation fixes each type's equilibrium, the equilibrium fixes a fitness, and the fitness drives a replicator-mutator equation. The quadratic loss and the two hyperparameter values are this session's illustration, not the paper's examples.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with one learner on the fast clock. Its parameter follows d theta = -theta dt + sqrt(2h) dW, noisy gradient descent on the loss theta^2/2 with noise level h (the hyperparameter). The variance v(t) of theta obeys dv/dt = -2v + 2h. Solve it from v(0) = 0 with h = 1, give v(1), and name the stationary distribution.",
      expectedOutcome:
        "v(t) = h (1 - exp(-2t)), so v(1) = 1 - exp(-2), about 0.865, and v tends to h. The stationary distribution is Gaussian with mean 0 and variance h, with density proportional to exp(-theta^2/(2h)): the Gibbs form exp(-loss/h) for this loss at temperature h.",
      hint: "The variance equation is linear with rest point v = h and relaxation rate 2.",
      conceptsExplored: ["adaptive-systems-two-time-scale-population-selection","math-wasserstein-gradient-flow-langevin"],
    },
    {
      instruction:
        "Turn the equilibrium into a fitness. Take fitness to be minus the expected loss under the stationary distribution. Compute it for two hyperparameter values, h1 = 0.2 and h2 = 1.0.",
      expectedOutcome:
        "The expected loss is E[theta^2]/2 = h/2, so the fitness is -h/2: f1 = -0.1 for h1 = 0.2 and f2 = -0.5 for h2 = 1.0. The fitness of a hyperparameter is not a property of any single parameter value; it is induced by the whole equilibrium distribution the fast dynamics reach for that hyperparameter.",
      hint: "For a mean-zero Gaussian, E[theta^2] is the variance.",
      conceptsExplored: ["adaptive-systems-two-time-scale-population-selection","adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
    {
      instruction:
        "Put selection on the slow clock. Let x be the fraction of the population with h1. The two-type replicator equation is dx/dt = x (1 - x)(f1 - f2). Write it with your fitness values, give the rate at x = 0.5, and solve for x(5) starting from x(0) = 0.5.",
      expectedOutcome:
        "dx/dt = 0.4 x (1 - x). At x = 0.5 the rate is 0.1. The solution is logistic, x(t) = 1/(1 + exp(-0.4 t)), so x(5) = 1/(1 + exp(-2)), about 0.881. Selection alone drives the population toward the fitter hyperparameter h1 = 0.2.",
      hint: "dx/dt = r x (1 - x) from x(0) = 0.5 has solution 1/(1 + exp(-r t)).",
      conceptsExplored: ["adaptive-systems-two-time-scale-population-selection"],
    },
    {
      instruction:
        "Track the population means at x = 0.5. Compute the mean hyperparameter, its rate of change, and the rate of change of the mean fitness; compare the last number with the variance of fitness across the population.",
      expectedOutcome:
        "The mean hyperparameter is 0.2(0.5) + 1.0(0.5) = 0.6 and changes at (0.2 - 1.0)(0.1) = -0.08 per unit time, toward the fitter value. The mean fitness is -0.3 and rises at (f1 - f2)(0.1) = 0.04. The variance of fitness is 0.5 x 0.5 x 0.4^2 = 0.04, the same number: under pure selection the mean improves at a rate equal to the population's fitness variance, so a population with no diversity cannot improve.",
      hint: "For two types with fractions x and 1 - x, the variance of fitness is x (1 - x)(f1 - f2)^2.",
      conceptsExplored: ["adaptive-systems-two-time-scale-population-selection","adaptive-systems-selection-as-large-deviation-conditioning"],
    },
    {
      instruction:
        "Add mutation: each learner switches to the other hyperparameter value at rate mu = 0.05, giving the replicator-mutator equation dx/dt = 0.4 x (1 - x) + 0.05 (1 - 2x). Find the resting fraction and the resting mean hyperparameter.",
      expectedOutcome:
        "Setting the right side to zero gives 0.4 x^2 - 0.3 x - 0.05 = 0, so x = (0.3 + sqrt(0.17))/0.8, about 0.890. The mean hyperparameter rests at 0.2(0.890) + 1.0(0.110), about 0.288, not at 0.2: mutation keeps about 11 percent of the population on the worse value. That standing diversity is the cost of exploration and also what lets selection respond if the fitness changes.",
      hint: "Expand 0.4x - 0.4x^2 + 0.05 - 0.1x and take the positive root of the quadratic.",
      conceptsExplored: ["adaptive-systems-two-time-scale-population-selection"],
    },
    {
      instruction:
        "Check that replacing the fast variable by its equilibrium was justified. Slow the selection clock by a factor 0.01, so dx/dt = 0.004 x (1 - x). Compute how long the fast variance takes to come within 1 percent of its equilibrium, and bound how far x moves in that time.",
      expectedOutcome:
        "The fast gap decays as exp(-2t), reaching 1 percent at t = ln(100)/2, about 2.30. In that time x moves by at most 0.004 x 0.25 x 2.30, about 0.0023. The learners are at their equilibrium for the current hyperparameters long before the hyperparameter distribution changes noticeably, which is what strong time-scale separation means.",
      hint: "x (1 - x) is at most 0.25.",
      conceptsExplored: ["adaptive-systems-two-time-scale-population-selection","math-multiple-time-scales-method"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2603.19808, 2026). State which steps of your calculation correspond to its fast relaxation, its effective fitness and its reduced equation, and name what it proves that you assumed.",
      expectedOutcome:
        "Step 1 is the relaxation of the fast parameter dynamics to a Boltzmann-Gibbs measure for each fixed hyperparameter; step 2 is the effective fitness that measure induces; steps 3 to 5 are a two-type instance of replicator-mutator dynamics. The paper proves the large-population limit for the joint distribution of parameters and hyperparameters and, under strong time-scale separation, derives a selection-mutation equation for the hyperparameter density; you assumed both. The paper also states that the averaged dynamics connects population-based learning with bilevel optimisation; reading the fast relaxation as an inner problem and the choice of hyperparameter as an outer one is this session's gloss.",
      hint: "You took an infinite population and perfectly separated clocks for granted in steps 3 to 6.",
      conceptsExplored: ["adaptive-systems-two-time-scale-population-selection","adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
  ],
};
