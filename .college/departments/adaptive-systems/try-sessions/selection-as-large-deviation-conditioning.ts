/**
 * Selection As Large Deviation Conditioning try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/selection-as-large-deviation-conditioning
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const selectionAsLargeDeviationConditioningSession: TrySessionDefinition = {
  id: "adaptive-systems-selection-as-large-deviation-conditioning-first-steps",
  title: "Selection As A Reweighted Random Walk",
  description:
    "Work a two-genotype population by hand in two ways, generation by generation and by weighting every path of the mutation-only walk, and see that they agree. Then meet the tilted matrix, a sharp transition, and what the cited paper proves.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take two genotypes A and B with fitness weights w(A) = 2 and w(B) = 1 and a population split 1/2, 1/2. Apply one round of selection with no mutation: multiply each frequency by its weight and renormalise.",
      expectedOutcome:
        "The weighted values are 1 and 1/2, which sum to 3/2, so the new frequencies are A = 2/3 and B = 1/3. The normaliser 3/2 is the population's mean fitness.",
      hint: "Selection is multiplication by fitness followed by division by the total.",
      conceptsExplored: ["adaptive-systems-selection-as-large-deviation-conditioning"],
    },
    {
      instruction:
        "Add mutation: each generation every individual first flips genotype with probability 1/4, then selection acts as in step 1. Starting from 1/2, 1/2, compute the frequencies after generation 1 and generation 2.",
      expectedOutcome:
        "Generation 1: mutation leaves 1/2, 1/2 and selection gives A = 2/3, B = 1/3. Generation 2: mutation gives A = 7/12, B = 5/12; weighting gives 14/12 and 5/12, so A = 14/19 and B = 5/19. The mean fitnesses were 3/2 and 19/12.",
      hint: "After mutation, A = (2/3)(3/4) + (1/3)(1/4).",
      conceptsExplored: ["adaptive-systems-selection-as-large-deviation-conditioning","adaptive-systems-two-time-scale-population-selection"],
    },
    {
      instruction:
        "Now forget the population. List all eight paths (x0, x1, x2) of the mutation-only walk, started uniformly, with their probabilities. Give each path the weight w(x1) times w(x2), and sum probability times weight separately over paths ending in A and in B.",
      expectedOutcome:
        "Paths ending in A contribute 36/32 + 12/32 + 2/32 + 6/32 = 56/32; paths ending in B contribute 6/32 + 2/32 + 3/32 + 9/32 = 20/32. The ratio 56 : 20 is 14 : 5, so the reweighted walk ends in A with probability 14/19, exactly the population result of step 2.",
      hint: "Path A, A, A has probability (1/2)(3/4)(3/4) = 9/32 and weight 4.",
      conceptsExplored: ["adaptive-systems-selection-as-large-deviation-conditioning","math-hamiltonian-large-deviations-quasipotential"],
    },
    {
      instruction:
        "Add the two totals from step 3 to get the expected path weight of the mutation-only walk, and compare it with the product of the two mean fitnesses from step 2.",
      expectedOutcome:
        "The expected weight is 76/32 = 19/8, and the product of mean fitnesses is (3/2)(19/12) = 19/8. Accumulated population growth is the walk's expectation of a product of fitnesses along the path, the quantity a tilted ensemble is built from.",
      hint: "Each normaliser you divided by in step 2 is one factor of this expectation.",
      conceptsExplored: ["adaptive-systems-selection-as-large-deviation-conditioning","math-hamiltonian-large-deviations-quasipotential"],
    },
    {
      instruction:
        "Write the tilted matrix K whose entry (y, x) is w(y) times the probability of mutating from x to y, with order A, B. Find its largest eigenvalue and the matching eigenvector normalised to sum to 1, by hand or with a few lines of code.",
      expectedOutcome:
        "K has rows (3/2, 1/2) and (1/4, 3/4), trace 9/4 and determinant 1. The largest eigenvalue is (9 + sqrt(17))/8, about 1.640, with eigenvector about (0.781, 0.219). Under selection the population settles near 78% A, while the mutation-only walk sits at 50% A; 1.640 is the long-run growth factor per generation.",
      hint: "Solve lambda^2 - (9/4) lambda + 1 = 0, then (3/2 - lambda) a + (1/2) b = 0.",
      conceptsExplored: ["adaptive-systems-selection-as-large-deviation-conditioning","math-yaglom-limits-open-dynamical-systems"],
    },
    {
      instruction:
        "See how a smooth rule can give a sharp change, using the textbook single-peak landscape: one master sequence of length L = 10 has fitness 2, all others fitness 1, each site is copied correctly with probability q, and back mutation is neglected. The master frequency settles at (2 q^10 - 1)/(2 - 1) when that is positive. Find the per-site error rate 1 - q at which it reaches zero.",
      expectedOutcome:
        "The master sequence persists only while 2 q^10 > 1, that is q > 0.5^(1/10), about 0.933, so it vanishes at a per-site error rate of about 0.067. At q^10 = 0.75 the master frequency is 0.5; at q^10 = 0.5 it is 0. A qualitative change in the genome distribution occurs at a definite parameter value.",
      hint: "Take the tenth root of 1/2.",
      conceptsExplored: ["adaptive-systems-selection-as-large-deviation-conditioning","adaptive-systems-selection-mutation-self-organized-criticality"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2601.04325). State in two sentences what steps 2 to 4 showed for a toy model, and what the paper claims in general according to its abstract.",
      expectedOutcome:
        "You state that in the toy model the selected population equals the mutation-only walk reweighted by accumulated fitness. The paper shows, for variants of the Moran model in the large population size limit, that reproduction and selection amount to realizing a large-deviation dynamics for the non-interacting random walk, that the mapping holds at all times, that transitions in the population genome distribution become dynamical phase transitions, and that the mapping extends beyond the class of Moran models.",
      hint: "The toy calculation is this session's illustration; the limit theorem and its scope are the paper's.",
      conceptsExplored: ["adaptive-systems-selection-as-large-deviation-conditioning","math-hamiltonian-large-deviations-quasipotential"],
    },
  ],
};
