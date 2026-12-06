/**
 * Positive Disquotational Truth Theory try-session (November-2026 arXiv).
 *
 * @module departments/logic/try-sessions/positive-disquotational-truth-theory
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const positiveDisquotationalTruthTheorySession: TrySessionDefinition = {
  id: "logic-positive-disquotational-truth-theory-first-steps",
  title: "Positive Disquotation: Truth as a Least Fixed Point",
  description:
    "Build a small toy language with a truth predicate, watch the liar break the unrestricted T-schema, compute the least and greatest fixed points of the positive sentences by hand, and see why axiomatising the least one is the goal of the cited paper.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with two sentences that do not mention truth: a is '0=0' and b is '0=1'. Write the T-schema instance for each, 'T(a) if and only if 0=0' and 'T(b) if and only if 0=1', and decide whether T(a) and T(b) hold.",
      expectedOutcome:
        "T(a) holds because 0=0 holds, and T(b) fails because 0=1 fails. Each instance removes the quotation: calling a sentence true says no more and no less than the sentence itself. With only these 2 instances nothing can go wrong, since a and b do not mention T.",
      hint: "Disquotation means 'removing the quotation marks': T applied to a quoted sentence is exchanged for the sentence.",
      conceptsExplored: ["logic-positive-disquotational-truth-theory","log-propositions-truth-values"],
    },
    {
      instruction:
        "Add a liar sentence l, defined as 'not T(l)'. Write its T-schema instance, 'T(l) if and only if l', replace l by its definition, and test both cases: T(l) holds, T(l) fails.",
      expectedOutcome:
        "The instance becomes 'T(l) if and only if not T(l)'. If T(l) holds the right side fails, and if T(l) fails the right side holds, so both of the 2 cases are contradictory. The T-schema for every sentence of the language with T is therefore inconsistent in classical logic, and some restriction is needed.",
      hint: "In arithmetic a sentence like l is produced by the diagonal lemma; in the toy language it is simply given by definition.",
      conceptsExplored: ["logic-positive-disquotational-truth-theory","log-propositions-truth-values"],
    },
    {
      instruction:
        "Use the standard definition: a sentence is positive when every occurrence of T lies under an even number of negations, counting zero as even and first rewriting 'A implies B' as 'not A, or B'. Classify these seven sentences: c is T(a); d is T(b); e is T(c); t is T(t), the truth-teller; l is not T(l); m is not not T(a); n is 'T(a) implies 0=1'.",
      expectedOutcome:
        "Positive: c, d, e and t (zero negations above T) and m (two negations). Not positive: l (one negation) and n, which rewrites to 'not T(a), or 0=1' with one negation above T. That is 5 positive and 2 not positive. The liar is excluded, so its contradictory instance from step 2 is no longer an axiom.",
      hint: "Positivity is purely syntactic. It does not ask whether the sentence is true, only where T sits relative to negations.",
      conceptsExplored: ["logic-positive-disquotational-truth-theory","log-logical-connectives"],
    },
    {
      instruction:
        "Set m aside and work with the six sentences a, b, c, d, e, t, all of them positive. For a set S of them, the jump of S is the set of sentences that are true when T is read as 'belongs to S'. Starting from the empty set, apply the jump repeatedly until the set stops changing, listing each stage.",
      expectedOutcome:
        "Stage 1 is {a}: only 0=0 is true when nothing is called true. Stage 2 is {a, c}, since T(a) is now true. Stage 3 is {a, c, e}, since T(c) is now true. Stage 4 is again {a, c, e}, so the least fixed point has 3 sentences and is reached after 3 applications. The sentences b, d and t never enter.",
      hint: "The stages only grow because the sentences are positive: enlarging S can turn T(x) from false to true but never the reverse.",
      conceptsExplored: ["logic-positive-disquotational-truth-theory","logic-cyclic-proofs-infinite-descent"],
    },
    {
      instruction:
        "Now start from the full set {a, b, c, d, e, t} and apply the jump until it stops changing. Compare the result with step 4, and check that both results satisfy 'x belongs to S if and only if x is true when T is read as S' for all six sentences.",
      expectedOutcome:
        "The first application gives {a, c, d, e, t} (b drops out as false), the second gives {a, c, e, t} (d drops out because b is no longer in the set), and the third changes nothing. The greatest fixed point has 4 sentences and differs from the least one only in the truth-teller t. Any fixed point must contain a, c, e and exclude b, d, so there are exactly 2 fixed points, and both satisfy every positive T-schema instance. The restricted instances alone therefore do not single out the least one.",
      hint: "The truth-teller supports itself: if t is in S then T(t) is true, so t stays; if it is out, it stays out.",
      conceptsExplored: ["logic-positive-disquotational-truth-theory","log-propositions-truth-values"],
    },
    {
      instruction:
        "Argue that t is not in the least fixed point without listing stages: suppose t enters at some stage and ask what must have been true one stage earlier. Then compare with the liar: compute the jump of the empty set and of {l} for the single sentence l.",
      expectedOutcome:
        "If t first entered at stage k, then T(t) was true at stage k-1, so t was already in at stage k-1, contradicting 'first'; stages cannot descend forever, so t never enters. This infinite-descent argument uses leastness, which the T-schema instances do not state. For the liar, the jump of the empty set is {l} and the jump of {l} is the empty set, so the stages alternate with period 2 and there is no fixed point: the jump is not monotone once a non-positive sentence is admitted.",
      hint: "Membership in a least fixed point always comes with a first stage of entry; an argument that traces a fact back to itself at an earlier stage shows the fact never holds.",
      conceptsExplored: ["logic-positive-disquotational-truth-theory","logic-cyclic-proofs-infinite-descent"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2611.16597 against steps 4 to 6. State what it reports for the starting theory PUTB, what the paper adds, and what it reports for the resulting theory CPUTB.",
      expectedOutcome:
        "According to the abstract, PUTB restricts the T-schema to positive sentences and satisfies semantic conservativity and trustworthiness, but fares poorly in proof-theoretic strength compared to reflective truth frameworks. The paper aims at axiomatising the least fixed-point model and does so, without requiring additional resources, by incorporating ill-founded reasoning under suitable soundness restrictions, applying the tools of cyclic proof theory. The resulting theory CPUTB is sound relative to the minimal fixed-point model and proves the same arithmetical theorems as the impredicative theory ID1. So the abstract measures CPUTB by soundness for the intended model and by the arithmetical theorems it proves.",
      hint: "Step 5 showed why disquotation alone leaves the model open; step 6 showed the kind of descent reasoning that leastness makes sound.",
      conceptsExplored: ["logic-positive-disquotational-truth-theory","logic-cyclic-proofs-infinite-descent","log-formal-proof-systems"],
    },
  ],
};
