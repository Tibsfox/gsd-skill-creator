/**
 * Growth Extinction Hedging Tradeoff try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/growth-extinction-hedging-tradeoff
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const growthExtinctionHedgingTradeoffSession: TrySessionDefinition = {
  id: "adaptive-systems-growth-extinction-hedging-tradeoff-first-steps",
  title: "Bet-Hedging: When Growth and Survival Pull Apart",
  description:
    "Compute the long-run growth of hedging strategies in a randomly switching environment, find the growth-maximizing hedge, then estimate extinction risk to see why a small population can prefer a more cautious strategy than a large one.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Each generation the environment is E1 with probability 0.7 or E2 with probability 0.3, independently. A strategy f sends a fraction f of offspring to phenotype 1, which leaves 3 descendants in E1 and none in E2, and 1 - f to phenotype 2, which leaves 3 in E2 and none in E1; so the population multiplies by 3f in E1 and by 3(1 - f) in E2. Compute the arithmetic mean multiplier for f = 1, 0.7 and 0.5, and say what happens to f = 1 the first time E2 occurs.",
      expectedOutcome:
        "The mean multiplier is 0.7*3f + 0.3*3(1 - f) = 0.9 + 1.2f: 2.1 for f = 1, 1.74 for f = 0.7 and 1.5 for f = 0.5, so the arithmetic mean favours the pure specialist. Yet f = 1 multiplies by 0 in E2, so the lineage is wiped out the first time E2 occurs, which happens eventually with probability 1. The arithmetic mean is the wrong yardstick for a multiplicative process.",
      hint: "Average the multiplier over the two states with weights 0.7 and 0.3.",
      conceptsExplored: ["adaptive-systems-growth-extinction-hedging-tradeoff"],
    },
    {
      instruction:
        "The long-run growth rate is the expected log multiplier, Lambda(f) = 0.7 ln(3f) + 0.3 ln(3(1 - f)). Evaluate it at f = 0.5, 0.6, 0.7 and 0.9, and find the maximizer by setting the derivative to zero.",
      expectedOutcome:
        "Lambda(0.5) ≈ 0.405, Lambda(0.6) ≈ 0.466, Lambda(0.7) ≈ 0.488 and Lambda(0.9) ≈ 0.334. Setting 0.7/f - 0.3/(1 - f) = 0 gives f = 0.7: the growth-maximizing strategy matches offspring phenotypes to the environment frequencies (proportional bet-hedging), with a typical growth factor of e^0.488 ≈ 1.63 per generation.",
      hint: "By the law of large numbers, the log of the population after T generations is about T times the expected log multiplier.",
      conceptsExplored: ["adaptive-systems-growth-extinction-hedging-tradeoff","adaptive-systems-selection-as-large-deviation-conditioning"],
    },
    {
      instruction:
        "Measure the fluctuations. The log multiplier takes two values, so its variance is 0.7*0.3*(ln(f/(1 - f)))^2. Evaluate it for f = 0.5, 0.6 and 0.7.",
      expectedOutcome:
        "The variance is 0 for f = 0.5, about 0.0345 for f = 0.6 and about 0.151 for f = 0.7. The growth maximizer carries more than four times the variance of f = 0.6, and f = 0.5 removes environmental fluctuation altogether (its multiplier is 1.5 every generation) at the price of slower growth. The strategy that grows fastest is not the steadiest one.",
      hint: "The difference between the two log multipliers is ln(3f) - ln(3(1 - f)) = ln(f/(1 - f)).",
      conceptsExplored: ["adaptive-systems-growth-extinction-hedging-tradeoff"],
    },
    {
      instruction:
        "Estimate extinction risk with a toy approximation. Treat the log of population size as a Brownian motion with drift Lambda and variance sigma^2 per generation; the probability that it ever falls by ln N0, from N0 individuals to 1, is then N0^(-2 Lambda/sigma^2). Compute 2 Lambda/sigma^2 for f = 0.7 and f = 0.6, and the risk for N0 = 2 and N0 = 100.",
      expectedOutcome:
        "2 Lambda/sigma^2 is about 6.47 for f = 0.7 and about 27.0 for f = 0.6. From N0 = 2 the growth maximizer's risk is about 0.011, against about 7 x 10^-9 for f = 0.6; from N0 = 100 the risks are about 1 x 10^-13 and about 10^-54, both negligible. The approximation leaves out demographic (birth-death) noise, which matters most when N0 is small.",
      hint: "For a Brownian motion with positive drift mu and variance sigma^2, the chance of ever dropping by an amount d is exp(-2 mu d / sigma^2).",
      conceptsExplored: ["adaptive-systems-growth-extinction-hedging-tradeoff"],
    },
    {
      instruction:
        "Weigh growth against survival. The growth gap Lambda(0.7) - Lambda(0.6) is about 0.0216 per generation. Using the risks from the last step, decide which strategy a lineage starting from N0 = 100 and one starting from N0 = 2 should favour if it values both growth and persistence.",
      expectedOutcome:
        "From N0 = 100 extinction is negligible under both strategies, so the growth advantage of f = 0.7 decides it: about e^2.16 ≈ 8.7 times more descendants after 100 generations. From N0 = 2, f = 0.7 buys that advantage with a loss probability of about 0.011 while f = 0.6 is essentially safe, so the more cautious strategy wins. In this toy, population size decides which term dominates: large populations can afford the growth maximizer, small ones do better hedging toward resilience.",
      hint: "Compare the size of the extinction risks with the size of the growth gap at each N0.",
      conceptsExplored: ["adaptive-systems-growth-extinction-hedging-tradeoff","adaptive-systems-risk-sensitive-control-renyi-divergence"],
    },
    {
      instruction:
        "Set your toy beside the abstract of Mendivil-Carboni, Mazo and Dinis (arXiv 2607.27983, 2026). List the claims your calculations reproduced in shape, and the ingredients of their model that the toy left out.",
      expectedOutcome:
        "Reproduced in shape: environmental variability can favour phenotypic diversity (bet-hedging), the strategy maximizing the average growth rate differs from the one minimizing extinction risk, and population size tilts the balance, as in their finding that large populations converge to the growth-maximizing strategy, whereas smaller ones evolve toward more resilient strategies. Left out: their minimal stochastic birth-death process in which individuals inherit phenotypic strategies and evolution itself drives populations toward strategies that balance the two objectives, and mutation, whose interplay with growth and extinction their simple heuristic approximation clarifies.",
      hint: "Your toy compared fixed strategies; their population evolves its strategy.",
      conceptsExplored: ["adaptive-systems-growth-extinction-hedging-tradeoff"],
    },
  ],
};
