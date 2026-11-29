/**
 * Decreasing Diagrams Confluence try-session (October-2026 arXiv).
 *
 * @module departments/logic/try-sessions/decreasing-diagrams-confluence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const decreasingDiagramsConfluenceSession: TrySessionDefinition = {
  id: "logic-decreasing-diagrams-confluence-first-steps",
  title: "Decreasing Diagrams: From Local Peaks to Confluence",
  description:
    "A guided pass from the smallest confluent system to van Oostrom's labeled criterion: check confluence by hand, see local confluence fail to imply it, close peaks with decreasing diagrams, and read the completeness result of the cited paper.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Draw the transition system with objects a, b, c, d and steps a -> b, a -> c, b -> d, c -> d. For each object list the objects reachable in zero or more steps. Then test confluence: for every object x and every two objects y and z reachable from x, check that some object is reachable from both y and z.",
      expectedOutcome:
        "You get reach(a) = {a, b, c, d}, reach(b) = {b, d}, reach(c) = {c, d} and reach(d) = {d}. Every two objects reachable from a common object share d, so the system is confluent. The only object with no outgoing step (the only normal form) is d, and both computations from a end there after 2 steps.",
      hint: "The only real test is the pair b, c reached from a. A pair that contains x itself passes at once, because z is reachable from both x and z.",
      conceptsExplored: ["logic-decreasing-diagrams-confluence","logic-weak-normalization-of-proofs"],
    },
    {
      instruction:
        "Now take objects a, b, c, d with steps b -> a, b -> c, c -> b, c -> d. A local peak is a pair of single steps leaving one object. Find each local peak whose two targets differ and check whether the targets can be rejoined. Then list the normal forms reachable from b.",
      expectedOutcome:
        "There are 2 such peaks. The peak a <- b -> c is rejoined at a, because c -> b -> a. The peak b <- c -> d is rejoined at d, because b -> c -> d. So the system is locally confluent. Yet from b you reach a in 1 step and d in 2 steps, and a and d are distinct normal forms, so nothing is reachable from both: the system is not confluent.",
      hint: "Only b and c have two outgoing steps. A normal form reaches only itself, so two different normal forms can never be rejoined.",
      conceptsExplored: ["logic-decreasing-diagrams-confluence"],
    },
    {
      instruction:
        "Newman's lemma says that a terminating, locally confluent system is confluent, where terminating means there is no infinite computation. Explain why step 2 does not contradict it: find an infinite computation there, and find the length of the longest computation in the system of step 1.",
      expectedOutcome:
        "In step 2 the computation b -> c -> b -> c -> ... never stops, so the system is not terminating and the lemma does not apply. In step 1 the longest computations are a -> b -> d and a -> c -> d, with 2 steps each, so that system is terminating. Local confluence alone is not enough; something extra, termination or a labeling, must control how peaks are closed.",
      hint: "Look for a cycle: going round it forever is an infinite computation.",
      conceptsExplored: ["logic-decreasing-diagrams-confluence","logic-weak-normalization-of-proofs"],
    },
    {
      instruction:
        "Label every step with a natural number. A local peak y <- x -> z, whose step to y has label i and whose step to z has label j, is closed by a decreasing diagram when y and z reach a common object in this shape: from y, steps with labels smaller than i, then at most one step labeled j, then steps with labels smaller than i or smaller than j; from z the same with i and j exchanged. Take objects a, b, c with steps a -> b, a -> c, b -> a, c -> a, give every step the label 0, and close the peak b <- a -> c.",
      expectedOutcome:
        "No label is smaller than 0, so each side may use at most one step, and that step carries label 0. The steps b -> a and c -> a meet at a, so the peak is closed by a decreasing diagram. Only a has two outgoing steps, so every local peak is closed and the decreasing diagrams theorem gives confluence, although a -> b -> a -> ... is infinite and Newman's lemma says nothing. With 1 label the criterion reads: every local peak closes with at most one step on each side.",
      hint: "With a single label the first and third segments of each side are empty, so only the middle part, at most one step, remains.",
      conceptsExplored: ["logic-decreasing-diagrams-confluence"],
    },
    {
      instruction:
        "Take objects a, b, c, d, e with steps a -> b, a -> c, b -> e, e -> d, c -> d. First give every step the label 0 and try to close the peak b <- a -> c. Then give a -> b and a -> c the label 1, keep 0 on the other three steps, and try again.",
      expectedOutcome:
        "With one label each side gets at most one step: b reaches only b or e, c reaches only c or d, and the two sets are disjoint, so that labeling is not locally decreasing. In the second labeling i = j = 1, so steps labeled 0 may be used freely: b -> e -> d uses 2 steps labeled 0 and c -> d uses 1, meeting at d. Only a has two outgoing steps, so this labeling with 2 labels is locally decreasing and the system is confluent.",
      hint: "Put the larger label on the steps that form the peak, so that the steps needed to close it count as smaller.",
      conceptsExplored: ["logic-decreasing-diagrams-confluence"],
    },
    {
      instruction:
        "Return to the system of step 2 and name its labels p for b -> a, q for b -> c, r for c -> b and s for c -> d, taken from any well-founded order. In the peak a <- b -> c the common object must be a, since a has no outgoing step, and every path from c to a begins with c -> b and ends with b -> a. Use the allowed shape on the c side (smaller than q, then at most one step labeled p, then smaller than p or q) to show r < q. Then treat the peak b <- c -> d the same way.",
      expectedOutcome:
        "On the c side, if the first step (label r) lies in the first segment then r < q at once. If it is the single middle step then r = p, and the final step labeled p lies in the last segment, which forces p < q, so r < q. If it lies in the last segment then r < q or r < p, and again the final step gives p < q, so r < q. The peak b <- c -> d must close at d by a path from b that begins with b -> c and ends with c -> d, and the same three cases give q < r. Both r < q and q < r cannot hold, so no labeling is locally decreasing, as it must be for a system that is not confluent.",
      hint: "The final step is labeled p, and p is not smaller than p, so in the last segment it can only qualify as smaller than q.",
      conceptsExplored: ["logic-decreasing-diagrams-confluence"],
    },
    {
      instruction:
        "Steps 4 to 6 used the technique in one direction: a locally decreasing labeling proves confluence. State the converse question and read what the cited paper (arXiv 2610.06368) answers. How many labels does its theorem use, what does it say about two labels, and how was the proof checked?",
      expectedOutcome:
        "The converse asks whether every confluent transition system admits a locally decreasing labeling; van Oostrom posed it in 1993 and it is Problem 56 of the RTA List of Open Problems. A positive answer was known only for countable systems, and recently up to the first uncountable cardinal. The paper proves that every confluent transition system admits a locally decreasing labeling using only three labels, and that this bound is optimal, as two labels do not suffice even at the first uncountable cardinality. The entire development is machine-checked in the Isabelle/HOL and Lean proof assistants. So lack of confluence, the obstruction of step 6, is the only obstruction to a locally decreasing labeling.",
      hint: "Soundness: a labeling implies confluence. Completeness: confluence implies that a labeling exists. The paper settles completeness.",
      conceptsExplored: ["logic-decreasing-diagrams-confluence","logic-ai-verified-proof"],
    },
  ],
};
