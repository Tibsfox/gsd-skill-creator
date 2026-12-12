/**
 * Berk-Nash Misspecified Model Equilibrium try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/berk-nash-misspecified-model-equilibrium
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const berkNashMisspecifiedModelEquilibriumSession: TrySessionDefinition = {
  id: "adaptive-systems-berk-nash-misspecified-model-equilibrium-first-steps",
  title: "Berk-Nash Equilibrium: Where a Wrong Model Comes to Rest",
  description:
    "You work a two-agent linear-quadratic game by hand, first with correct models and then with agents who believe a signal is a constant, and measure the gap between the two resting points. Then you move the misspecified equilibrium by shifting what the agents see.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "One agent, no network. The agent picks an action a and receives a signal y = 1 - 0.25*a plus zero-mean noise; its payoff is a*y - a^2/2. Find the action that maximizes the expected payoff when the agent knows how y depends on a.",
      expectedOutcome:
        "Expected payoff is a*(1 - 0.25a) - a^2/2 = a - 0.75a^2, maximized where 1 - 1.5a = 0, so a = 2/3 with expected payoff 1/3.",
      hint: "Substitute the signal's mean into the payoff before differentiating.",
      conceptsExplored: ["adaptive-systems-berk-nash-misspecified-model-equilibrium"],
    },
    {
      instruction:
        "Now misspecify. The agent believes y = theta + noise with theta a constant that does not depend on its action. Given a belief theta, find its best action. Then find the theta that best fits the signals produced when the agent plays a, and solve for the action at which belief and action are consistent.",
      expectedOutcome:
        "Believing y is a constant theta, the agent maximizes a*theta - a^2/2 and plays a = theta. With Gaussian noise the best-fitting constant is the signal's mean, theta = 1 - 0.25a. Consistency requires a = 1 - 0.25a, so a = 0.8: the Berk-Nash action exceeds the correct optimum 2/3 because the agent ignores that its own action lowers the signal. Its true expected payoff is 0.8 - 0.75*0.64 = 0.32, below 1/3.",
      hint: "Minimizing Kullback-Leibler divergence over Gaussian models with a free mean picks the true mean.",
      conceptsExplored: ["adaptive-systems-berk-nash-misspecified-model-equilibrium","adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
    {
      instruction:
        "Add a neighbour. Two agents each receive y_i = 1 + 0.5*a_j - 0.25*a_i plus noise, with payoff a_i*y_i - a_i^2/2. Compute the symmetric Nash equilibrium of the correctly specified game and each agent's expected payoff there.",
      expectedOutcome:
        "The first-order condition is 1 + 0.5a_j - 0.5a_i - a_i = 0, so a_i = (1 + 0.5a_j)/1.5. Setting a_i = a_j = a gives 1.5a = 1 + 0.5a, so a = 1. The mean signal is 1 + 0.5 - 0.25 = 1.25 and the payoff is 1.25 - 0.5 = 0.75.",
      hint: "Differentiate a_i*(1 + 0.5a_j - 0.25a_i) - a_i^2/2 with respect to a_i, holding a_j fixed.",
      conceptsExplored: ["adaptive-systems-berk-nash-misspecified-model-equilibrium","adaptive-systems-soft-update-equilibrium-selection"],
    },
    {
      instruction:
        "Give both agents the constant conjecture of step 2. Find the symmetric Berk-Nash equilibrium and the payoff there, and compare both with step 3.",
      expectedOutcome:
        "Each agent plays a_i = theta_i, and the best-fitting constant is theta_i = 1 + 0.5a_j - 0.25a_i. Symmetry gives a = 1 + 0.25a, so a = 4/3, against the Nash action 1: a gap of 1/3. The mean signal is 4/3 and the payoff is 16/9 - 8/9 = 8/9, about 0.889, which is 5/36 (about 0.139) above the Nash payoff 0.75. Here the wrong model happens to help, because neighbours' actions raise each other's signals and Nash play is too cautious.",
      hint: "Payoff is a*y - a^2/2 with a = y = 4/3.",
      conceptsExplored: ["adaptive-systems-berk-nash-misspecified-model-equilibrium"],
    },
    {
      instruction:
        "Check that learning reaches it. Start both agents at a = 0. Each round, each agent sets its action to the mean signal observed in the previous round. Write the recursion and compute four rounds.",
      expectedOutcome:
        "The recursion is a_next = 1 + 0.25*a, giving 1, 1.25, 1.3125, 1.328125, which approaches 4/3 with the error shrinking by a factor of 4 each round. The learners converge to the Berk-Nash point and not to the Nash action 1.",
      hint: "With both agents at the same a, the mean signal is 1 + 0.5a - 0.25a.",
      conceptsExplored: ["adaptive-systems-berk-nash-misspecified-model-equilibrium","data-science-inference-under-performativity"],
    },
    {
      instruction:
        "Now act as a designer who cannot change payoffs but can add a constant offset d to the signal each agent observes. Find the Berk-Nash action as a function of d. Then find the symmetric action that maximizes the agents' true payoff and the offset that makes them play it.",
      expectedOutcome:
        "Beliefs become theta = 1 + d + 0.25a, so the equilibrium is a = (1 + d)/0.75. The symmetric true payoff a*(1 + 0.25a) - a^2/2 = a - 0.25a^2 peaks at a = 2 with payoff 1. Setting (1 + d)/0.75 = 2 gives d = 0.5. An offset of d = -0.25 would instead return play to the Nash action 1. The incentives never changed; only the observations did.",
      hint: "The agents still best-respond to their belief; the offset only moves the belief.",
      conceptsExplored: ["adaptive-systems-berk-nash-misspecified-model-equilibrium","adaptive-systems-social-gradient-incentive-flow"],
    },
    {
      instruction:
        "Connect to the paper. Name which of your steps corresponds to each element of arXiv 2603.17157: the equilibrium concept, the divergence from Nash, the metric for that divergence, and the design problem. Note what the paper proves that your example only illustrates.",
      expectedOutcome:
        "Step 4 is a Berk-Nash equilibrium under a constant conjecture and its divergence from Nash; your gaps (1/3 in action, 5/36 in payoff) are hand-made illustrations of what the paper quantifies with its Value of Misspecification metric. Step 6 is a toy version of cognitive arbitrage, which the paper formulates as a Stackelberg optimization with closed-form solutions for linear-quadratic network games, proving convergence of a two-time-scale learning algorithm to the optimal Berk-Nash equilibrium.",
      hint: "Your toy also has two rates of change: in step 5 beliefs were refitted every round, while in step 6 the offset d was chosen once.",
      conceptsExplored: ["adaptive-systems-berk-nash-misspecified-model-equilibrium"],
    },
  ],
};
