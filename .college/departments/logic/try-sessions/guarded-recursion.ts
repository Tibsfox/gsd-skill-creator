/**
 * Guarded Recursion try-session (September-2026 arXiv).
 *
 * @module departments/logic/try-sessions/guarded-recursion
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const guardedRecursionSession: TrySessionDefinition = {
  id: "logic-guarded-recursion-first-steps",
  title: "Guarded Recursion: Self-Reference One Step Later",
  description:
    "Unfold recursive stream definitions by hand to see which ones produce output, then read the later type and the fixed-point rule as the check that separates them. The last steps turn the rule into a proof principle and connect it to the Lean embedding in the cited paper.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write the stream definition ones = 1 :: ones, where :: puts a head in front of a stream. Start from the bare name ones and unfold it three times, each time replacing the remaining occurrence of ones with the right-hand side 1 :: ones. How many elements of the stream are known after 1, 2 and 3 unfoldings, and after n?",
      expectedOutcome:
        "After one unfolding you have 1 :: ones, after two 1 :: 1 :: ones, after three 1 :: 1 :: 1 :: ones. The known prefix has 1, 2 and 3 elements, so n unfoldings determine exactly n elements: every unfolding produces one element before it asks for the stream again. Such a definition is called productive.",
      hint: "Count the 1s standing to the left of the remaining occurrence of ones.",
      conceptsExplored: ["logic-guarded-recursion"],
    },
    {
      instruction:
        "Unfold two other definitions the same way: bad = bad, and loop = 1 :: tail loop, where tail drops the head of a stream. How many elements does each determine? Then consider a system with an unrestricted rule fix that turns any function from A to A into an element of A: what does fix applied to the identity function give, for an arbitrary type A?",
      expectedOutcome:
        "bad unfolds to bad again and determines 0 elements after any number of steps. loop determines exactly 1 element: its head is 1, but tail loop = tail (1 :: tail loop) = tail loop, so the rest of the stream is defined as itself and no second element ever appears. Under the unrestricted rule, fix applied to the identity on A is an element of A whatever A is, including an empty type. With types read as propositions, every proposition would have a proof, so the system is inconsistent.",
      hint: "The identity function has type A -> A for every A, so nothing stops the unrestricted rule from applying to it.",
      conceptsExplored: ["logic-guarded-recursion","log-formal-proof-systems","logic-weak-normalization-of-proofs"],
    },
    {
      instruction:
        "Introduce the later type. Later A is the type of an A that is available one step from now, and next turns an A into a Later A. Guarded streams satisfy Str = Nat x Later Str, with cons : Nat -> Later Str -> Str, head : Str -> Nat and tail : Str -> Later Str. The guarded rule is fix : (Later A -> A) -> A. With s : Later Str, type-check the two function bodies 'given s, return cons 1 s' and 'given s, return s'.",
      expectedOutcome:
        "For ones, s has type Later Str and cons 1 s has type Str, so the function has type Later Str -> Str and fix returns a Str: accepted. For bad, the function returns s itself, of type Later Str, where a Str is required; the two types differ, s is not itself a Str, and no coercion turns a Later A into an A for every type A, so the definition is rejected. The guard is now a typing fact, not a syntactic inspection.",
      hint: "The self-reference s may be placed in the tail slot of cons, which expects a Later Str, but it cannot be returned or taken apart now.",
      conceptsExplored: ["logic-guarded-recursion","logic-intuitionistic-modal-logic"],
    },
    {
      instruction:
        "Ask why a map from Later A to A must not exist for every type A. Suppose a constant force : Later A -> A were added for every type A, and apply the guarded fix to it. Then look at next : A -> Later A: can fix be applied to next?",
      expectedOutcome:
        "fix force has type A for every A, so every type would be inhabited, which is exactly the inconsistency of step 2. Particular maps such as 'given s, return cons 1 s', of type Later Str -> Str, are harmless; what must not exist is one for every type. next goes the harmless way: something available now is still available later, and fix cannot be applied to it because next has type A -> Later A, not Later A -> A. Soundness of guarded recursion rests on Later being one-way.",
      hint: "fix needs an argument of type Later A -> A. Match that shape against force and against next.",
      conceptsExplored: ["logic-guarded-recursion","log-formal-proof-systems"],
    },
    {
      instruction:
        "Check two harder definitions. A function f : A -> B can be applied under the delay, sending a Later A to a Later B. (a) pow is the fixed point of 'given s, return cons 1 (double applied under Later to s)', where double : Str -> Str doubles every element. (b) loop is the fixed point of 'given s, return cons 1 (tail applied under Later to s)'. Give the type of the second argument of cons in each, decide which definition is accepted, and compute the first five elements of the accepted one.",
      expectedOutcome:
        "(a) double under Later sends s : Later Str to a Later Str, which is what cons expects, so pow is accepted; its first element is 1 and each further element is twice the one before, giving 1, 2, 4, 8, 16. (b) tail : Str -> Later Str under Later sends s to a Later (Later Str), two steps delayed, where cons expects a Later Str, so loop is rejected. This matches step 2, where loop produced 1 element and then stalled even though its self-reference sits under a constructor.",
      hint: "Applying tail uses up one step of availability. The type records that the recursive stream would be needed before it exists.",
      conceptsExplored: ["logic-guarded-recursion"],
    },
    {
      instruction:
        "Read the rule as logic. With a proposition P in place of the type A, fix says: if P follows from the assumption that P holds later, then P holds. Use it to prove that every element of ones is 1, where AllOne(s) means: head s = 1 and, one step later, AllOne holds of the tail of s.",
      expectedOutcome:
        "Assume that AllOne(ones) holds later. Unfold ones = cons 1 (next ones): its head is 1, and its tail is next ones, for which AllOne is required only later, which is exactly the assumption. So AllOne(ones) follows from its own later version, and the rule concludes AllOne(ones) outright. The argument looks circular, but the hypothesis is used one step delayed, the same guard as for definitions.",
      hint: "This proof principle is known as Löb induction. It has no separate base case: the delay does that work.",
      conceptsExplored: ["logic-guarded-recursion","logic-cyclic-proofs-infinite-descent","log-formal-proof-systems"],
    },
    {
      instruction:
        "Connect to the cited paper. Its abstract describes an embedded language in Lean with two layers and a model. Sort what you did in steps 3 to 6 into the two layers, then state what the model is used for and what gap the work fills.",
      expectedOutcome:
        "Definitions such as ones and pow are the business of the first layer, a simply-typed lambda calculus for definitions; a proof such as the one of AllOne(ones) is the business of the second, a higher-order logic for reasoning, which the abstract says users drive through a dedicated proof mode. The language is given a presheaf model, used to prove its soundness and to let users export guarded recursive definitions and their theorems into standard Lean developments. The gap, in the abstract's words: guarded recursion is not directly supported by any major interactive theorem prover (arXiv 2609.24345, 2026).",
      hint: "Soundness is the property at stake throughout: the abstract opens by noting that extending the recursion principles of a formal system has a well-documented history of leading to consistency bugs.",
      conceptsExplored: ["logic-guarded-recursion","log-formal-proof-systems"],
    },
  ],
};
