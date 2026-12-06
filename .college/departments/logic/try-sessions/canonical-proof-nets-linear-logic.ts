/**
 * Canonical Linear Logic Proof Nets try-session (November-2026 arXiv).
 *
 * @module departments/logic/try-sessions/canonical-proof-nets-linear-logic
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const canonicalProofNetsLinearLogicSession: TrySessionDefinition = {
  id: "logic-canonical-proof-nets-linear-logic-first-steps",
  title: "Proof Nets: One Graph for Many Derivations",
  description:
    "Derive small sequents of intuitionistic multiplicative linear logic by hand, count the derivations that differ only in rule order, and see that they share one set of axiom links. Then meet a linking that is no proof, the trouble units cause, and what the cited paper establishes.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Use the sequent calculus with axioms on atoms only (A |- A) and four rules: tensor-right (from G |- A and D |- B infer G, D |- A * B), tensor-left (from G, A, B |- C infer G, A * B |- C), implication-left (from G |- A and D, B |- C infer G, D, A -o B |- C) and implication-right (from G, A |- B infer G |- A -o B). Contexts are multisets; there is no weakening, contraction or cut. Derive A * B |- B * A and decide whether tensor-right could be its last rule.",
      expectedOutcome:
        "There is exactly 1 derivation: from the axioms B |- B and A |- A, tensor-right gives A, B |- B * A, and tensor-left gives A * B |- B * A. Tensor-right cannot be last, because it would send the whole hypothesis A * B to one premise and leave |- B or |- A with no hypothesis, which is not derivable. Joining each atom on the left to its partner on the right gives 2 axiom links, A to A and B to B.",
      hint: "Tensor-right splits the context between its two premises, and here the context is the single formula A * B, which cannot be divided before tensor-left has opened it.",
      conceptsExplored: ["logic-canonical-proof-nets-linear-logic","log-formal-proof-systems"],
    },
    {
      instruction:
        "Find every derivation of A * B, C * D |- (A * C) * (B * D) and write down the axiom links of each one.",
      expectedOutcome:
        "There are exactly 2 derivations. Tensor-right cannot be applied while a hypothesis is still a tensor: an unopened A * B would put B on the side proving A * C or A on the side proving B * D, and an atom without a partner cannot be used up; an unopened C * D fails in the same way. So the two tensor-left rules come last, in either order, and above them A, B, C, D |- (A * C) * (B * D) is derived in one way, by 3 tensor-right rules over 4 axioms. Both derivations have the same 4 axiom links A-A, B-B, C-C, D-D: two trees, one net.",
      hint: "Every atom must be used exactly once, so in each premise the atoms on the left must be the atoms on the right. That forces every context split.",
      conceptsExplored: ["logic-canonical-proof-nets-linear-logic","log-formal-proof-systems"],
    },
    {
      instruction:
        "Scale the example: count the derivations of A1 * B1, A2 * B2, A3 * B3 |- ((A1 * A2) * A3) * ((B1 * B2) * B3), and count the distinct sets of axiom links.",
      expectedOutcome:
        "The three tensor-left rules are forced to the bottom and are independent of one another, so they can be stacked in 3! = 6 orders; the part above them is unique. There are 6 derivations and 1 net, with 6 axiom links. The same pattern with k hypotheses gives k! derivations for one net, so comparing derivations by trying permutations does not scale, while comparing nets is one equality test.",
      hint: "Reuse the argument of the previous step: the outermost tensor-right cannot fire until all three hypotheses are opened.",
      conceptsExplored: ["logic-canonical-proof-nets-linear-logic","logic-decreasing-diagrams-confluence"],
    },
    {
      instruction:
        "Not every linking is a proof. For (A -o B) -o B |- A, join the A of the hypothesis to the conclusion A and the two B occurrences to each other. Then search for a derivation.",
      expectedOutcome:
        "The sequent is not derivable. It is not an axiom, and the only rule that applies is implication-left on the single hypothesis with nothing else in the context, which demands |- A -o B and B |- A. B |- A is not an axiom and no rule applies to it. The linking pairs every atom occurrence, yet it is the net of no proof: a correctness criterion is needed to separate the graphs that sequentialize from those that do not.",
      hint: "Implication-left on X -o Y needs a proof of X from part of the remaining context and a proof of the goal from Y with the rest. Here the remaining context is empty.",
      conceptsExplored: ["logic-canonical-proof-nets-linear-logic","log-formal-proof-systems"],
    },
    {
      instruction:
        "Add the unit 1 with two rules: one-right (|- 1) and one-left (from G |- C infer G, 1 |- C). Count the derivations of 1, A, B |- A * B.",
      expectedOutcome:
        "There are 3. One-left can be the last rule, above which A, B |- A * B has its single derivation; or tensor-right can be last with the 1 sent to the left premise (1, A |- A and B |- B) or to the right premise (A |- A and 1, B |- B), each closed by one-left over an axiom. The three differ only in where one-left sits relative to tensor-right, so a canonical net must give all three the same graph, and a net that recorded which branch the unit was attached to would not.",
      hint: "The unit carries no atoms, so it can travel with either half of a context split. That freedom is what makes units the hard case for canonical nets.",
      conceptsExplored: ["logic-canonical-proof-nets-linear-logic","log-formal-proof-systems"],
    },
    {
      instruction:
        "Read the abstract of the cited paper (arXiv 2611.24235) and match each of its claims to what you saw in the earlier steps.",
      expectedOutcome:
        "The paper treats the multiplicative fragment of intuitionistic linear logic with units and shows that, contrary to the classical case, proof nets for it can be both canonical and efficient. Canonical answers steps 2, 3 and 5: derivations differing only by a permutation of independent rule applications are translated to the same proof net. A polynomial-time sequentialization procedure goes from a net back to a derivation, the direction step 4 searched by hand. The translations between sequent calculus and proof nets are inverse to each other.",
      hint: "Canonical is about identity of proofs, efficient is about the cost of going from a net back to a derivation; the paper claims both for this fragment at once.",
      conceptsExplored: ["logic-canonical-proof-nets-linear-logic","logic-weak-normalization-of-proofs"],
    },
  ],
};
