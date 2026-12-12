/**
 * Computable Inductive Logic Limits try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/logic/try-sessions/computable-inductive-logic-limits
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const computableInductiveLogicLimitsSession: TrySessionDefinition = {
  id: "logic-computable-inductive-logic-limits-first-steps",
  title: "Inductive Logic: From Finite Tables to Uncomputable Probabilities",
  description:
    "Compute inductive probabilities by hand in a tiny language, then see how computability can fail once the language contains arithmetic, and place the cited results on a ladder of definability.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a language with one predicate F and two names a, b. A state description says of each name whether it is F. List all state descriptions, give each the same probability, and compute P(Fa) and P(Fb given Fa).",
      expectedOutcome:
        "There are 4 state descriptions: both F, only a, only b, neither, each with probability 1/4. P(Fa) = 1/4 + 1/4 = 1/2 and P(Fb given Fa) = (1/4) / (1/2) = 1/2. Seeing that a is F leaves the probability that b is F unchanged: this measure is coherent but does not learn from experience.",
      hint: "P(Fb given Fa) is P(Fa and Fb) divided by P(Fa).",
      conceptsExplored: ["logic-computable-inductive-logic-limits","stat-conditional-probability"],
    },
    {
      instruction:
        "Now weight by structure instead. A structure description says only how many individuals are F (2, 1 or 0). Give each structure description the same probability and split it equally among its state descriptions. Recompute P(Fb given Fa).",
      expectedOutcome:
        "Each of the 3 structure descriptions gets 1/3. Both-F and neither get 1/3 each; only-a and only-b share 1/3, so 1/6 each. P(Fa) = 1/3 + 1/6 = 1/2 and P(Fb given Fa) = (1/3) / (1/2) = 2/3. Evidence now raises the probability from 1/2 to 2/3: this measure does learn.",
      hint: "Check the four weights sum to 1: 1/3 + 1/6 + 1/6 + 1/3.",
      conceptsExplored: ["logic-computable-inductive-logic-limits","log-inductive-reasoning"],
    },
    {
      instruction:
        "Add a third name c and repeat the structure-based weighting. Count state and structure descriptions, give the weight of each state description, and compute P(Fc given Fa and Fb).",
      expectedOutcome:
        "There are 8 state descriptions and 4 structure descriptions (3, 2, 1 or 0 individuals F), each structure worth 1/4. All-F and none-F weigh 1/4 each; the three descriptions with exactly two F weigh 1/12 each, as do the three with exactly one. P(Fa and Fb) = 1/4 + 1/12 = 1/3, so P(Fc given Fa and Fb) = (1/4) / (1/3) = 3/4. Every value came from a finite table, so this inductive logic is computable.",
      hint: "Fa and Fb holds in two state descriptions: all three F, and a, b F with c not F.",
      conceptsExplored: ["logic-computable-inductive-logic-limits","log-inductive-reasoning"],
    },
    {
      instruction:
        "Move to a language containing arithmetic, and suppose a coherent P gives probability 1 to the conjunction Ax of the finitely many axioms of a weak arithmetic theory. Using coherence alone, find P(A) for a sentence A provable from Ax and for a sentence A refutable from Ax.",
      expectedOutcome:
        "If Ax entails A, then A is at least as probable as Ax, so P(A) = 1. If Ax entails not-A, then P(not-A) = 1 and P(A) = 1 - 1 = 0. So P is forced to 1 on every theorem and 0 on every refutable sentence, with no table to enumerate.",
      hint: "Coherence gives monotonicity: if A entails B then P(A) is at most P(B).",
      conceptsExplored: ["logic-computable-inductive-logic-limits","log-predicate-logic"],
    },
    {
      instruction:
        "Suppose that P of step 4 were computable in the sense that an algorithm outputs, for each sentence, a rational within 1/4 of its probability. Consider the test: accept A when the output exceeds 1/2. What does the test do on theorems and on refutable sentences, and why is that impossible for a theory such as Robinson arithmetic?",
      expectedOutcome:
        "On a theorem the output is at least 1 - 1/4 = 3/4, so the test accepts; on a refutable sentence it is at most 0 + 1/4 = 1/4, so the test rejects. The test would be a decidable set containing all theorems and no refutable sentences. For Robinson arithmetic no such decidable set exists (theorems and refutable sentences are recursively inseparable), so this P is not computable.",
      hint: "The test always halts because the approximating algorithm does; it need not say anything sensible on undecided sentences.",
      conceptsExplored: ["logic-computable-inductive-logic-limits","log-formal-proof-systems"],
    },
    {
      instruction:
        "Sort three objects on a ladder with rungs computable, arithmetically definable but not computable, and not arithmetically definable: the measure of step 3; the set of programs that halt; the set of true sentences of arithmetic. Then place the two results from the abstract of arXiv 2606.00363 on the same ladder.",
      expectedOutcome:
        "The step 3 measure is computable; the halting set is defined by an arithmetic formula but not computable; the set of true arithmetic sentences is not arithmetically definable (Tarski's theorem). The paper puts various natural proposals for an inductive logic on the top rung, not arithmetically definable, much less computable, and the most natural weakening on the middle rung, arithmetically definable but still not computable. The authors conclude that expressive richness and accessible probabilities are in tension.",
      hint: "Steps 4 and 5 are a textbook illustration of the collision, under an assumption chosen for this session; the abstract does not name the proposals or the assumptions it isolates.",
      conceptsExplored: ["logic-computable-inductive-logic-limits","logic-positive-disquotational-truth-theory","logic-algorithmic-information-conservation"],
    },
  ],
};
