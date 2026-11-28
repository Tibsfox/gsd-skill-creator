/**
 * Dynamic Epistemic Logic try-session (September-2026 arXiv).
 *
 * @module departments/logic/try-sessions/dynamic-epistemic-logic
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const dynamicEpistemicLogicSession: TrySessionDefinition = {
  id: "logic-dynamic-epistemic-logic-first-steps",
  title: "Dynamic Epistemic Logic: Announcements That Change What Is Known",
  description:
    "Work a two-world model of ignorance by hand, update it by public announcements, watch the Moore sentence refute itself, and solve the two-child muddy children puzzle by deleting worlds. The session ends by matching each step to the two cited papers.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Draw the smallest model of ignorance: two worlds, w1 where p is true and w2 where p is false, and one agent who cannot tell them apart, so each world is linked to both. Write K p for 'the agent knows p', true at a world when p holds at every world linked to it. Evaluate p, K p and the Moore sentence m = (p and not K p) at each world.",
      expectedOutcome:
        "K p is false at both worlds, because w2 is linked to each and p fails there. So not K p is true at both, and m is true at w1 only (p true but not known) and false at w2 (p false). At w1 the agent is ignorant of a truth, and m says exactly that.",
      hint: "Knowledge is a universal quantifier over the worlds the agent cannot rule out; one linked counterexample is enough to refute K p.",
      conceptsExplored: ["logic-dynamic-epistemic-logic","log-propositional-logic"],
    },
    {
      instruction:
        "Publicly announce p. The update rule deletes every world where the announced formula is false and keeps the links among the survivors. Apply it to the two-world model and evaluate K p in the result.",
      expectedOutcome:
        "World w2 is deleted and the model has 1 world, w1, linked only to itself. Now p holds at every linked world, so K p is true. Announcing p made p known: for this formula the update is successful, meaning the announced formula is still true afterwards.",
      hint: "An announcement does not change the facts at any world; it changes which worlds are still candidates.",
      conceptsExplored: ["logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Go back to the two-world model and announce the Moore sentence m = (p and not K p) instead. Delete the worlds where m is false, then evaluate m in the updated model.",
      expectedOutcome:
        "m is false at w2, so w2 is deleted and again 1 world, w1, remains. There K p is true, so not K p is false and m is false. A sentence that was true when announced became false by being announced: the update is unsuccessful, and the same sentence could not be truthfully announced a second time.",
      hint: "Announcing m and announcing p delete the same world. They differ in what they say about the agent's ignorance, and the announcement itself removes that ignorance.",
      conceptsExplored: ["logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Now argue with no announcement at all. Show that K m and m cannot both be true at any world of any model, using only the fact that K distributes over 'and'. Then ask whether K m alone can be true: try a world with no linked worlds, and then a model in which every world is linked to itself.",
      expectedOutcome:
        "K m gives K p (and K not K p); m gives not K p; K p and not K p contradict, so 'K m and m' is unsatisfiable in every model. K m alone is true at a world with no links, since a universal claim over zero worlds holds vacuously. If every world is linked to itself, K m implies m and the contradiction returns, so in S5 K m is unsatisfiable too.",
      hint: "Reflexivity is what makes knowledge factive (K phi implies phi). Without it the box behaves like belief, which can be vacuous or mistaken.",
      conceptsExplored: ["logic-dynamic-epistemic-logic","log-epistemic-standards"],
    },
    {
      instruction:
        "Add a second agent. Children a and b each see the other's forehead but not their own. Write the four worlds as pairs (a muddy, b muddy): 00, 01, 10, 11. Child a cannot distinguish worlds that differ only in the first digit, child b only in the second. The actual world is 11. Announce 'at least one of you is muddy', list the surviving worlds, and decide at each whether a, and whether b, knows their own state.",
      expectedOutcome:
        "World 00 is deleted, leaving 3 worlds: 01, 10, 11. Child a's cells are {01, 11} and {10}; child b's cells are {10, 11} and {01}. So a knows their own state only at 10, b only at 01, and at the actual world 11 neither child knows.",
      hint: "An agent knows their own state at a world when their digit is the same in every world of their cell.",
      conceptsExplored: ["logic-dynamic-epistemic-logic","log-logic-puzzles"],
    },
    {
      instruction:
        "Both children now say together 'I do not know whether I am muddy'. Treat this as one public announcement of the sentence 'neither child knows their own state'. Delete the worlds where it is false, then evaluate the same sentence in the result.",
      expectedOutcome:
        "The sentence is false at 10 (a knows) and at 01 (b knows), so both are deleted and 1 world, 11, remains. Each child's cell is now {11}, so both know they are muddy, and the announced sentence 'neither knows' has become false. Truthfully announcing ignorance produced knowledge: a Moorean effect with two agents, taking the model from 4 worlds to 3 to 1.",
      hint: "Each child learns from the other's ignorance: if b were clean, a would have known after the first announcement.",
      conceptsExplored: ["logic-dynamic-epistemic-logic","log-logic-puzzles"],
    },
    {
      instruction:
        "Compare your work with the two cited abstracts. arXiv 2609.21317 defines a formula φ to be unbelievable if □φ is unsatisfiable and unknowable if □φ ∧ φ is unsatisfiable. Classify m with these definitions using step 4, and say which step showed the dynamic side. Then state what arXiv 2609.37440 supplies.",
      expectedOutcome:
        "By step 4, m is unknowable (whatever class of models is chosen) and, in S5, also unbelievable; step 3 showed the dynamic side, an announcement that refutes itself. The abstract of 2609.21317 states that in S5 unknowability, unbelievability, always informativeness and eventual self-refutation are all equivalent to Moorean phenomena, and that in the multi-agent case all unknowable formulas still manifest Moorean phenomena while new mechanisms arise. 2609.37440 gives a calculus of dynamic hypersequents with agent indices and an event store, with invertible logical rules and with contraction and cut admissible.",
      hint: "Steps 1 to 6 reasoned about models; a proof calculus derives the same facts from rules alone, which is why invertibility and cut admissibility matter.",
      conceptsExplored: ["logic-dynamic-epistemic-logic","log-formal-proof-systems"],
    },
  ],
};
