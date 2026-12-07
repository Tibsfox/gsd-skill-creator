/**
 * Kamp Temporal Expressive Completeness try-session (December-2026 arXiv).
 *
 * @module departments/logic/try-sessions/kamp-temporal-expressive-completeness
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const kampTemporalExpressiveCompletenessSession: TrySessionDefinition = {
  id: "logic-kamp-temporal-expressive-completeness-first-steps",
  title: "Kamp Theorem: Temporal Logic Meets First-Order Logic",
  description:
    "Translate first-order properties of short words into temporal formulas, see why the first position lets the past drop out, and then add semiring weights to find where commutativity matters.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Words over {a,b,c} have positions 1, 2, 3, .... Evaluate the first-order sentence forall x (a(x) -> exists y (x < y and b(y))) on the words abab and aba. Then evaluate the LTL formula G(a -> X F b) at position 1 of each word, reading F as now or later and X as the strong next, which is false at the last position because no next position exists.",
      expectedOutcome:
        "On abab both are true: the a at position 1 is followed by b at 2, and the a at 3 by b at 4. On aba both are false: the a at position 3 has no later position. The quantified sentence and the variable-free formula agree on both words.",
      hint: "X F b at position i says some position strictly after i carries b, which is exactly exists y (x < y and b(y)).",
      conceptsExplored: ["logic-kamp-temporal-expressive-completeness","log-predicate-logic","logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Now take a property that looks backward: forall x (b(x) -> exists y (y < x and a(y))), every b has an earlier a. Check it on ab, ba and cbca. Then check the future-only formula (not b) W a, weak until: not b holds at every position up to the first a, or forever if there is no a.",
      expectedOutcome:
        "ab is true, ba is false and cbca is false, because the b at position 2 of cbca has no earlier a. The formula (not b) W a gives the same three verdicts: on cbca it meets b at position 2 before any a. A past-looking property has a future-only definition when read from position 1.",
      hint: "If the first a sits at position k, every b after k has an earlier a automatically, so only positions before k need checking.",
      conceptsExplored: ["logic-kamp-temporal-expressive-completeness","logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Explain why step 2 worked in general. Gabbay's separation theorem says every LTL formula with past and future operators is equivalent to a Boolean combination of pure-past formulas, present letters and pure-future formulas. What does a pure-past formula say when it is evaluated at position 1?",
      expectedOutcome:
        "At position 1 there is no earlier position, so a pure-past formula there is a constant or depends only on the first letter, and it reduces to a present condition. Every sentence evaluated at the first position therefore needs only future operators, which is the sentence version of Kamp's theorem.",
      hint: "Past operators such as since and once can only look at positions at or before the current one; at position 1 that is just position 1.",
      conceptsExplored: ["logic-kamp-temporal-expressive-completeness"],
    },
    {
      instruction:
        "Add weights in the natural-number semiring (N, +, x), where an existential quantifier becomes a sum over positions and a Boolean test contributes 1 or 0. Compute sum over x of a(x) on abab, then sum over x and y of [a(x) and b(y) and x < y].",
      expectedOutcome:
        "The first sum is 2, one for each a. The second is 3: the a at 1 pairs with the b at 2 and the b at 4, and the a at 3 pairs with the b at 4. Weighted formulas count witnesses instead of only asking whether one exists.",
      hint: "Group the pairs by the a: position 1 sees two later b's and position 3 sees one, so 2 + 1 = 3.",
      conceptsExplored: ["logic-kamp-temporal-expressive-completeness","log-predicate-logic"],
    },
    {
      instruction:
        "A universal quantifier becomes a product over positions, taken left to right. In N give a the weight 2 and b the weight 1 and multiply over abab. Then switch to 2x2 integer matrices: give a the matrix A = [[1,1],[0,1]] and b the matrix B = [[1,0],[1,1]], and compute the ordered products for the words ab and ba.",
      expectedOutcome:
        "In N the product over abab is 2 x 1 x 2 x 1 = 4, whatever the order. For matrices, ab gives AB = [[2,1],[1,1]] and ba gives BA = [[1,1],[1,2]], which differ. In a noncommutative semiring a weighted formula must keep the order in which positions are multiplied.",
      hint: "Row 1 of AB is [1x1 + 1x1, 1x0 + 1x1] = [2, 1].",
      conceptsExplored: ["logic-kamp-temporal-expressive-completeness"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2612.07264, 2026). Using its abstract, state which equivalences hold over arbitrary semirings, which need commutativity, and which limitations the authors prove.",
      expectedOutcome:
        "Over arbitrary semirings, including noncommutative ones, weighted FO formulas with one free variable are expressively equivalent to separated weighted LTL formulas, and weighted FO sentences are expressively equivalent to weighted LTL formulas evaluated at the first position using only weighted forward modalities and Boolean LTL tests. Over commutative semirings full weighted LTL is expressively equivalent to weighted FO. Over noncommutative semirings, non-separated weighted LTL formulas can exceed weighted FO, and over the natural numbers Boolean past tests cannot in general be eliminated.",
      hint: "Step 5 shows why order matters: the proof decomposes first-order formulas into chains of temporal programs while preserving multiplicities and the order of multiplication.",
      conceptsExplored: ["logic-kamp-temporal-expressive-completeness","logic-ltl-finite-infinite-trace-semantics"],
    },
  ],
};
