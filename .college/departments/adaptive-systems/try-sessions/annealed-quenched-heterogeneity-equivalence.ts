/**
 * Annealed Quenched Heterogeneity Equivalence try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/annealed-quenched-heterogeneity-equivalence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const annealedQuenchedHeterogeneityEquivalenceSession: TrySessionDefinition = {
  id: "adaptive-systems-annealed-quenched-heterogeneity-equivalence-first-steps",
  title: "Annealed Versus Quenched: When Diversity Averages Away",
  description:
    "You compare a population whose agents keep fixed preferences between two update rules with one whose preferences are redrawn at every update, find a condition under which the two agree, and see why it rules out oscillation.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take two update mechanisms with fixed switching probabilities per update. Mechanism A: a state-0 agent switches to 1 with probability 0.6 and a state-1 agent switches to 0 with probability 0.2. Mechanism B: 0.1 and 0.3. Half the agents always use A and half always use B (quenched). Use x = up/(up + down) to find each group's stationary fraction in state 1 and the population average.",
      expectedOutcome:
        "Group A settles at 0.6/0.8 = 0.75 and group B at 0.1/0.4 = 0.25, so the population average is 0.5.",
      hint: "Each agent is a two-state Markov chain; in balance the flow up, (1 - x) times up, equals the flow down, x times down.",
      conceptsExplored: ["adaptive-systems-annealed-quenched-heterogeneity-equivalence"],
    },
    {
      instruction:
        "Now make the diversity annealed: every agent, at every update, uses A with probability 1/2 and B otherwise. Compute the effective up and down probabilities and the stationary fraction, and compare with step 1.",
      expectedOutcome:
        "Up = 0.5(0.6) + 0.5(0.1) = 0.35 and down = 0.5(0.2) + 0.5(0.3) = 0.25, so x = 0.35/0.6 = 7/12, about 0.583. Freezing the preferences moved the collective outcome from 0.583 to 0.5: here diversity matters.",
      hint: "Annealing mixes the rules before the stationary fraction is taken; quenching takes each group's stationary fraction first and averages afterwards.",
      conceptsExplored: ["adaptive-systems-annealed-quenched-heterogeneity-equivalence"],
    },
    {
      instruction:
        "Change mechanism B to up 0.1 and down 0.7, so both mechanisms have the same total switching probability 0.8, and repeat steps 1 and 2.",
      expectedOutcome:
        "Quenched: group A at 0.75, group B at 0.1/0.8 = 0.125, average 0.4375. Annealed: up 0.35, down 0.45, x = 0.35/0.8 = 0.4375. The two now agree exactly.",
      hint: "With equal totals both groups relax at the same rate, so averaging before or after gives the same answer.",
      conceptsExplored: ["adaptive-systems-annealed-quenched-heterogeneity-equivalence"],
    },
    {
      instruction:
        "Derive why. For a class with preference q write dx_q/dt = r_up(q) - x_q (r_up(q) + r_down(q)), where r_up(q) = q a_up + (1 - q) b_up and likewise for r_down. Assume a_up + a_down = b_up + b_down = c and average over any preference distribution with mean q_bar.",
      expectedOutcome:
        "The average obeys dx/dt = q_bar a_up + (1 - q_bar) b_up - c x, which is the annealed equation at every time, not only at rest, and depends on the preferences only through their mean. With the step 3 numbers and q_bar = 0.5 it reads dx/dt = 0.35 - 0.8x, with rest point 0.4375.",
      hint: "The term x_q c averages to c x only because c does not depend on q; otherwise the average of q times x_q appears and the aggregate does not close.",
      conceptsExplored: ["adaptive-systems-annealed-quenched-heterogeneity-equivalence","math-sharp-propagation-of-chaos"],
    },
    {
      instruction:
        "Let the rules depend on the population. Mechanism A is voter copying, a_up = x and a_down = 1 - x; mechanism B is an independent coin flip, b_up = b_down = 1/2. Check the totals, write the aggregate equation for mean preference q_bar = 0.8, and evaluate it at x = 0.9.",
      expectedOutcome:
        "Both totals equal 1, so the condition holds and dx/dt = 0.8x + 0.1 - x = 0.2(0.5 - x). At x = 0.9 the rate is -0.08, and every trajectory approaches the stable rest point 0.5 monotonically: a one-variable autonomous equation cannot oscillate.",
      hint: "In one dimension a trajectory can only move toward a rest point; turning back would require passing through a point where the rate is zero.",
      conceptsExplored: ["adaptive-systems-annealed-quenched-heterogeneity-equivalence","adaptive-systems-conformity-induced-ergodicity-breaking"],
    },
    {
      instruction:
        "Break the condition. Replace A by two-agent conformity: a state-0 agent switches only if two randomly sampled agents are both in state 1, so a_up = x^2 and a_down = (1 - x)^2. Compute A's total switching probability at x = 0.5 and compare with B's.",
      expectedOutcome:
        "A's total is 0.25 + 0.25 = 0.5 against B's 1, so the condition fails. A quenched population with one class of each needs two variables, x_A and x_B, and the aggregate depends on how state-1 agents are split between classes; with two dimensions the argument that excluded oscillation no longer applies.",
      hint: "Failing the condition does not prove oscillation occurs; it removes the guarantee that it cannot.",
      conceptsExplored: ["adaptive-systems-annealed-quenched-heterogeneity-equivalence"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2507.03665, 2025). Its agents choose between two mechanisms by a preference drawn from an arbitrary distribution. State what the paper establishes and how you would use such a result before averaging diversity out of a model.",
      expectedOutcome:
        "The paper identifies a constraint on transition probabilities that makes annealed and quenched dynamics equivalent and shows that, when it holds, the quenched dynamics reduces to a one-dimensional system, ruling out oscillatory behavior that may otherwise emerge. Your equal-total condition is an example of such a constraint in the toy model; in practice you check the constraint first and simulate the quenched population explicitly when it fails.",
      hint: "The toy condition is this session's illustration; the paper states its own condition for its general framework.",
      conceptsExplored: ["adaptive-systems-annealed-quenched-heterogeneity-equivalence","adaptive-systems-mean-field-phase-transition-order"],
    },
  ],
};
