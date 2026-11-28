/**
 * Cyclic Proofs and Infinite Descent try-session (September-2026 arXiv).
 *
 * @module departments/logic/try-sessions/cyclic-proofs-infinite-descent
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const cyclicProofsInfiniteDescentSession: TrySessionDefinition = {
  id: "logic-cyclic-proofs-infinite-descent-first-steps",
  title: "Cyclic Proofs: Induction by Infinite Descent",
  description:
    "Prove that every natural number is even or odd twice, once with an induction rule and once as a finite proof graph with a back-link, and see what makes the loop sound. The session ends with a non-monotone definition, the case the cited paper extends cyclic proofs to.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write three inductive definitions over the numerals 0, s0, ss0, and so on: N(0), and N(x) gives N(sx); E(0), and O(x) gives E(sx); E(x) gives O(sx). Build the least sets satisfying them by stages, starting from empty sets and applying every rule once per stage. List N, E and O after stages 1 to 4, writing numerals as numbers.",
      expectedOutcome:
        "Stage 1: N = {0}, E = {0}, O = {}. Stage 2: N = {0,1}, E = {0}, O = {1}. Stage 3: N = {0,1,2}, E = {0,2}, O = {1}. Stage 4: N = {0,1,2,3}, E = {0,2}, O = {1,3}. The sets only grow from stage to stage, because adding facts can only enable more rule applications: these rules are monotone.",
      hint: "At each stage use only the facts available at the end of the previous stage.",
      conceptsExplored: ["logic-cyclic-proofs-infinite-descent"],
    },
    {
      instruction:
        "Prove 'every natural number is even or odd' the usual way, with an explicit induction rule. State the induction hypothesis you chose, then give the base case and the step case.",
      expectedOutcome:
        "Hypothesis H(x): E(x) or O(x). Base: E(0) holds by its first rule, so H(0). Step: assume H(x); if E(x) then O(sx), and if O(x) then E(sx), so H(sx). The proof is a finite tree, and its one creative act was choosing H in advance.",
      hint: "Proving E(x) alone by induction fails; the hypothesis has to mention both predicates.",
      conceptsExplored: ["logic-cyclic-proofs-infinite-descent","log-formal-proof-systems"],
    },
    {
      instruction:
        "Now prove the same sequent, N(x) ⊢ E(x) or O(x), with no induction rule. Case-split on N(x): either x = 0, or x = sy with N(y). Close the first case directly. In the second, reduce the goal 'E(sy) or O(sy)' to the sequent N(y) ⊢ E(y) or O(y), and notice what that sequent is.",
      expectedOutcome:
        "Case x = 0: E(0) closes it. Case x = sy: from 'E(y) or O(y)' one gets 'O(sy) or E(sy)', so it suffices to prove N(y) ⊢ E(y) or O(y), which is the root sequent with y in place of x. A substitution step (put y for x) derives it from N(x) ⊢ E(x) or O(x), which is identical to the root, so instead of proving that again, draw a back-link to the root. The proof is a finite graph with 1 cycle, and each trip round the cycle passes through the case-split on N exactly once.",
      hint: "The case-split rule unfolds the definition of N on the left of the turnstile; it is the only place where the proof uses that N is inductively defined.",
      conceptsExplored: ["logic-cyclic-proofs-infinite-descent","log-predicate-logic"],
    },
    {
      instruction:
        "Check by descent why the back-link is legitimate. Suppose the root sequent failed for x = 3. Follow the failure round the cycle and record the value at each return to the root. How many trips are possible, and what happens then?",
      expectedOutcome:
        "A failure at 3 cannot sit in the x = 0 case, so it passes to y = 2, then to 1, then to 0: 3 trips. At 0 only the closed base case applies, so the failure has nowhere to go. In general a failure at n allows at most n trips, while a failing path would have to go round for ever; so no failure exists. This is infinite descent, and the case-split is the progress point that makes the number drop.",
      hint: "Infinite descent: there is no infinite strictly decreasing sequence of natural numbers.",
      conceptsExplored: ["logic-cyclic-proofs-infinite-descent"],
    },
    {
      instruction:
        "Build a bogus cyclic 'proof' of the false sequent N(x) ⊢ E(x). Reading upwards: N(x) ⊢ E(x) follows from N(x), N(x) ⊢ E(x) by contraction, and N(x), N(x) ⊢ E(x) follows from N(x) ⊢ E(x) by weakening. Link the top back to the bottom. Is each rule application correct? Is the sequent true? What is missing?",
      expectedOutcome:
        "Both steps are correct instances of contraction and weakening, yet the sequent is false: N(1) holds and E(1) does not. The cycle has 2 nodes and never case-splits on N, so nothing decreases round the loop. Correctness of every individual step is therefore not enough for a cyclic proof; the global condition demands, on every infinite path, a trace that progresses infinitely often, and here no trace ever progresses.",
      hint: "A loop with no progress point is circular reasoning in the ordinary sense: it assumes exactly what it sets out to prove.",
      conceptsExplored: ["logic-cyclic-proofs-infinite-descent","log-formal-proof-systems","log-validity-soundness"],
    },
    {
      instruction:
        "Test monotonicity for a definition with negation: Even(0), and Even(sx) if not Even(x). On the domain {0, 1, 2, 3} its operator is G(S) = {0} together with every n+1, for n = 0, 1, 2, such that n is not in S. Compute G({}), G({0,1,2,3}) and G({0,2}).",
      expectedOutcome:
        "G({}) = {0,1,2,3}, G({0,1,2,3}) = {0} and G({0,2}) = {0,2}. The empty set is contained in {0,1,2,3}, but G({}) is not contained in G({0,1,2,3}), so G is not monotone, and iterating from the empty set does not grow steadily as in step 1. The definition is still sensible: read along 0, 1, 2, 3 it gives Even = {0,2}, which is a fixed point of G.",
      hint: "Monotone means a larger input set never yields a smaller output set. Negation in a rule body is what breaks it.",
      conceptsExplored: ["logic-cyclic-proofs-infinite-descent"],
    },
    {
      instruction:
        "Match your work to the systems named in the cited abstract: which step is in the style of LKID, which of CLKIDω, and what would an LKIDω proof of the same sequent look like? Then use step 6 to say what the paper adds.",
      expectedOutcome:
        "Step 2 is the LKID style (an explicit induction rule); step 3 is the CLKIDω style (a finite graph with a back-link); unrolling that cycle for ever gives the LKIDω style, an infinite tree. Those calculi restrict to monotone definitions such as step 1's. The paper (arXiv 2609.26337) extends LKIDω and CLKIDω to sequent calculi SCFO(ID)-inf and SCFO(ID)-cyc for FO(ID), the logic that extends classical first-order logic with non-monotone inductive definitions, the kind step 6 illustrates, and extends results regarding soundness, completeness, cut-elimination and the relation with SCFO(ID).",
      hint: "The abstract pairs each proof principle with a system: mathematical induction with LKID, infinite descent with the infinitary LKIDω and the cyclic CLKIDω.",
      conceptsExplored: ["logic-cyclic-proofs-infinite-descent","log-formal-proof-systems"],
    },
  ],
};
