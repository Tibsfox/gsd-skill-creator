/**
 * Shared-History Ultrametric World Similarity try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/logic/try-sessions/shared-history-ultrametric-world-similarity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const sharedHistoryUltrametricWorldSimilaritySession: TrySessionDefinition = {
  id: "logic-shared-history-ultrametric-world-similarity-first-steps",
  title: "World Similarity as Shared History",
  description:
    "Build a four-world model in which distance is fixed by the length of the common past, verify by hand that the distance is an ultrametric, read off its nested similarity classes, and use them to evaluate graded box operators and one counterfactual.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Four worlds record the weather on days 1 to 4, R for rain and S for sun: w1 = RRSS, w2 = RRSR, w3 = RSSS, w4 = SRRS. For each of the six pairs count k, the number of days from day 1 on which the two worlds agree before they first differ, and set d = 2^-k.",
      expectedOutcome:
        "k(w1,w2) = 3, k(w1,w3) = 1, k(w2,w3) = 1, and k = 0 for each of the three pairs containing w4. So d(w1,w2) = 1/8, d(w1,w3) = d(w2,w3) = 1/2, and d(w1,w4) = d(w2,w4) = d(w3,w4) = 1.",
      hint: "Only the common beginning counts. w1 and w4 agree on days 2 and 4, but they differ on day 1, so k = 0.",
      conceptsExplored: ["logic-shared-history-ultrametric-world-similarity","logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Check the strong triangle inequality d(x,z) <= max(d(x,y), d(y,z)) on the triples (w1,w2,w3) and (w1,w3,w4). In each triple list the three distances and compare the two largest.",
      expectedOutcome:
        "Triple (w1,w2,w3) has distances 1/8, 1/2, 1/2 and triple (w1,w3,w4) has 1/2, 1, 1. In both the two largest distances are equal, so no side exceeds the maximum of the other two: every triangle is isosceles with a short base.",
      hint: "If x and y share k days and y and z share m days, then x and z share at least min(k, m) days. Translate that into distances.",
      conceptsExplored: ["logic-shared-history-ultrametric-world-similarity"],
    },
    {
      instruction:
        "Contrast with Hamming distance, the number of days on which two worlds differ. Take w1 = RRSS, w2 = RRSR and a new world w5 = RRRR. Compute the three Hamming distances and test the strong triangle inequality.",
      expectedOutcome:
        "Hamming(w1,w2) = 1, Hamming(w2,w5) = 1, Hamming(w1,w5) = 2. Since 2 > max(1, 1) the strong inequality fails, although the ordinary triangle inequality 2 <= 1 + 1 holds. Hamming distance is a metric but not an ultrametric, and 'within Hamming distance 1' is not transitive.",
      hint: "w1 is within 1 of w2 and w2 is within 1 of w5, yet w1 is not within 1 of w5.",
      conceptsExplored: ["logic-shared-history-ultrametric-world-similarity"],
    },
    {
      instruction:
        "Back to the shared-history distance on w1 to w4. For each radius epsilon in 1/16, 1/8, 1/2, 1 group the worlds into classes of worlds at distance at most epsilon from one another, and count the classes.",
      expectedOutcome:
        "Radius 1/16: four classes {w1}, {w2}, {w3}, {w4}. Radius 1/8: three classes {w1,w2}, {w3}, {w4}. Radius 1/2: two classes {w1,w2,w3}, {w4}. Radius 1: one class containing all four. Each partition refines the next, so the classes form a tree.",
      hint: "Being within 2^-k of each other means sharing the first k days, which is an equivalence relation.",
      conceptsExplored: ["logic-shared-history-ultrametric-world-similarity","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Read box_epsilon A at a world w as 'A holds at every world within distance epsilon of w'. Let p be 'sun on day 4' and q be 'rain on day 1'. Evaluate at w1: box_1/16 p, box_1/8 p, box_1/2 q, box_1 q.",
      expectedOutcome:
        "p is true at w1, w3, w4 and false at w2; q is true at w1, w2, w3 and false at w4. So at w1: box_1/16 p is true, box_1/8 p is false (w2 is within 1/8), box_1/2 q is true, box_1 q is false (w4 is within 1). A box with a larger radius is the stronger claim: box_1/2 q implies box_1/8 q.",
      hint: "Use the classes from the previous step: the worlds within epsilon of w1 are exactly the class of w1 at that radius.",
      conceptsExplored: ["logic-shared-history-ultrametric-world-similarity","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Evaluate at w1 the counterfactual 'if it had rained on day 4, it would still have been sunny on day 3' by finding the smallest class around w1 that contains a rain-on-day-4 world. Then, at w4, find the closest rain-on-day-1 worlds and ask whether day 4 is sunny in all of them.",
      expectedOutcome:
        "Among the four worlds only w2 = RRSR has rain on day 4; it enters at radius 1/8, and day 3 is sunny there, so the counterfactual is true at w1. From w4 the rain-on-day-1 worlds w1, w2, w3 are all at distance 1: a three-way tie. Day 4 is sunny in w1 and w3 but rainy in w2, so neither 'day 4 would be sunny' nor 'day 4 would be rainy' holds.",
      hint: "An ultrametric often produces ties, so 'the' most similar world need not exist; the conditional is then judged over all the closest ones.",
      conceptsExplored: ["logic-shared-history-ultrametric-world-similarity","logic-selection-function-conditionals"],
    },
    {
      instruction:
        "Summarise what your model shows, then read the abstract of arXiv 2508.12502 and state which of your observations it proves in general and what it adds beyond them.",
      expectedOutcome:
        "You showed on one model that shared-history distance is an ultrametric and that it yields nested similarity classes and graded box operators. The paper proves that its shared-history metric satisfies the properties of an ultra-metric, axiomatizes a multi-modal logic of similarity, demonstrates soundness and completeness with respect to the class of ultra-metric spaces, and explores modal definability.",
      hint: "Soundness and completeness together mean the axioms derive exactly the formulas valid on every ultra-metric space.",
      conceptsExplored: ["logic-shared-history-ultrametric-world-similarity","logic-selection-function-conditionals"],
    },
  ],
};
