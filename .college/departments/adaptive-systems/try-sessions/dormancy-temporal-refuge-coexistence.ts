/**
 * Dormancy Temporal Refuge Coexistence try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/dormancy-temporal-refuge-coexistence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const dormancyTemporalRefugeCoexistenceSession: TrySessionDefinition = {
  id: "adaptive-systems-dormancy-temporal-refuge-coexistence-first-steps",
  title: "Dormancy as a Temporal Refuge: Bringing Lost Types Back",
  description:
    "You go from the cyclic dominance of rock-paper-scissors, through the drift that removes rare types from a small Wright-Fisher population, to a two-generation seed bank that can return a vanished type, then connect the toy to the seed-bank model and diffusion limit of the cited paper (arXiv 2608.17179, 2026).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Three types compete cyclically: paper beats rock, scissors beats paper, rock beats scissors. For each type in turn, suppose it is lost completely. Which of the two remaining types does selection favour, and what does this say about how coexistence ends?",
      expectedOutcome:
        "Lose rock and scissors is favoured (it beats paper); lose paper and rock is favoured (it beats scissors); lose scissors and paper is favoured (it beats rock). No type dominates while all three are present, but losing any one turns the cycle into a one-way contest, so coexistence ends at the first extinction and selection then pushes the remaining pair toward fixation of the type that beats the other.",
      hint: "With only two types left the cycle is broken, and one simply beats the other.",
      conceptsExplored: ["adaptive-systems-dormancy-temporal-refuge-coexistence"],
    },
    {
      instruction:
        "Write the zero-sum replicator dynamics for this game with shares x_R, x_P, x_S: x_R' = x_R(x_S - x_P), x_P' = x_P(x_R - x_S), x_S' = x_S(x_P - x_R). Differentiate ln(x_R x_P x_S) along a trajectory. What does the result imply for the orbits, and what is the product at the interior point and at any state where a type is missing?",
      expectedOutcome:
        "The derivative is (x_S - x_P) + (x_R - x_S) + (x_P - x_R) = 0, so x_R x_P x_S is conserved and every interior orbit other than the centre is a closed cycle around it; at the centre (1/3, 1/3, 1/3) the product is 1/27, about 0.037. The product is 0 exactly when a type is missing. Each cycle is neutral, so random fluctuations move the population from one cycle to another, and nothing in these dynamics pushes it back from cycles that pass close to the edge where the product reaches zero.",
      hint: "The logarithm turns the product into a sum, and each share's per-capita growth rate is the bracket in its equation.",
      conceptsExplored: ["adaptive-systems-dormancy-temporal-refuge-coexistence","adaptive-systems-oscillatory-evolutionarily-stable-state"],
    },
    {
      instruction:
        "Now make the population finite. In a neutral Wright-Fisher population of N = 10, each of the 10 offspring picks its parent uniformly at random from the current generation. If a type has a single copy, what is the probability that it is gone in the next generation?",
      expectedOutcome:
        "Each offspring misses the single copy with probability 9/10, so the type is lost with probability (9/10)^10, about 0.349. Roughly one time in three a singleton vanishes in one generation from sampling alone, with no selection against it, and in a memoryless population that loss is permanent.",
      hint: "Loss means that all 10 independent draws miss the one copy.",
      conceptsExplored: ["adaptive-systems-dormancy-temporal-refuge-coexistence"],
    },
    {
      instruction:
        "Add a two-generation seed bank: each offspring picks its parent from the current generation with probability 1/2 and from the previous generation with probability 1/2, both of size 10. The type has 1 copy now and had 2 copies in the previous generation. Recompute the probability that no offspring carries it.",
      expectedOutcome:
        "One offspring carries the type with probability 0.5 x 1/10 + 0.5 x 2/10 = 0.15, so all 10 miss it with probability 0.85^10, about 0.197, down from 0.349. Drawing parents from the past averages the type's frequency over two generations, which damps the swing that would otherwise take it to zero.",
      hint: "First find the chance that a single offspring inherits the type, mixing over the two generations.",
      conceptsExplored: ["adaptive-systems-dormancy-temporal-refuge-coexistence"],
    },
    {
      instruction:
        "Keep the seed bank, but now let the type have 0 copies in the current generation and 2 copies in the previous one. What is the probability that at least one offspring carries it? What is that probability in a memoryless population of any size N?",
      expectedOutcome:
        "One offspring carries the type with probability 0.5 x 2/10 = 0.1, so at least one of 10 does with probability 1 - 0.9^10, about 0.651. Without memory a type with zero copies cannot be drawn, so its return probability is exactly 0 whatever N is. The store has reintroduced a lost type, which is what makes dormancy a refuge in time and not merely a larger population.",
      hint: "In the memoryless model every parent comes from the current generation, where the type has no copies.",
      conceptsExplored: ["adaptive-systems-dormancy-temporal-refuge-coexistence"],
    },
    {
      instruction:
        "Combine steps 2 and 5. A neutral cycle drifts under sampling noise until some share reaches zero, after which step 1 says the cycle ends. Explain how a store that can reintroduce a vanished type changes this, and why raising N in a memoryless model does not do the same thing.",
      expectedOutcome:
        "Without memory, the first time a share reaches zero the product x_R x_P x_S is 0 for good and the cycle collapses toward fixation. With a seed bank, zero copies in the active population is not final while the type survives in the store, so the population can be carried back into the interior and the cycle continues, which lengthens the time to fixation. A larger memoryless population has smaller fluctuations but still treats zero copies as final, so the memory effect is of a different kind from a size effect, in line with the paper's statement that its effects cannot be explained solely by an increase in effective population size.",
      hint: "Ask what happens at the moment a share hits zero, with and without a copy stored elsewhere.",
      conceptsExplored: ["adaptive-systems-dormancy-temporal-refuge-coexistence"],
    },
    {
      instruction:
        "Connect the toy to the cited paper and to a memoryless community model. State what model the paper builds, in which selection regimes it proves its limit, and what it reports for non-transitive systems; then say what the store adds to reading a community's stability regime with no memory of past types.",
      expectedOutcome:
        "The paper introduces a discrete-time Wright-Fisher model that combines generalized seed-banks with frequency-dependent interactions, so individuals inherit their type from potential parents sampled across multiple past generations; for weak or moderate selection it proves a multidimensional diffusion limit, and in non-transitive systems dormancy stabilizes trajectories that would otherwise collapse through stochastic extinction, extends fixation times, and sustains coexistence (arXiv 2608.17179, 2026). Your two-generation draw is the simplest case of sampling parents across past generations. Community stability regime inference reads a community's regime with no store of past types; dormancy adds a memory that feeds lost types back in.",
      hint: "Separate what your toy computed from what the abstract states the paper proves.",
      conceptsExplored: ["adaptive-systems-dormancy-temporal-refuge-coexistence","adaptive-systems-community-stability-regime-inference"],
    },
  ],
};
