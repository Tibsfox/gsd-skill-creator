/**
 * Quantum Logic Lambda Calculus try-session (October-2026 arXiv).
 *
 * @module departments/logic/try-sessions/quantum-logic-lambda-calculus
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const quantumLogicLambdaCalculusSession: TrySessionDefinition = {
  id: "logic-quantum-logic-lambda-calculus-first-steps",
  title: "Quantum Logic: Implication Without Distributivity",
  description:
    "Work in the six-element orthomodular lattice MO2 to watch distributivity fail, see why the Sasaki hook is the right implication, and find why an implication can be introduced from only one assumption. The last step reads the typed lambda calculus of arXiv 2610.34266 against those computations.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Draw four lines through the origin of the plane: the x-axis p, the y-axis p' (the orthogonal complement of p), the diagonal q and the anti-diagonal q' (the orthogonal complement of q). Add the zero subspace 0 and the whole plane 1. Read meet as intersection and join as span. Compute p meet q, p join q, p meet p' and p join p'.",
      expectedOutcome:
        "You get p meet q = 0 and p join q = 1, because two distinct lines intersect only in the origin and together span the plane; likewise p meet p' = 0 and p join p' = 1. The six elements 0, p, p', q, q', 1 form the lattice called MO2, in which every two distinct lines have meet 0 and join 1.",
      hint: "A subspace of the plane is the origin, a line through the origin, or the whole plane. Nothing lies strictly between a line and the plane.",
      conceptsExplored: ["logic-quantum-logic-lambda-calculus","log-logical-connectives"],
    },
    {
      instruction:
        "Test the distributive law a meet (b join c) = (a meet b) join (a meet c) with a = p, b = q, c = q'. Then test the orthomodular law, which says that when a lies below b, b = a join (a' meet b), on the pair p below 1.",
      expectedOutcome:
        "The left side is p meet (q join q') = p meet 1 = p; the right side is (p meet q) join (p meet q') = 0 join 0 = 0. Since p is not 0, distributivity fails. The orthomodular law holds: p join (p' meet 1) = p join p' = 1. A brute-force check finds distributivity failing on 24 of the 216 ordered triples of MO2, while the orthomodular law holds on all 15 pairs with a below b.",
      hint: "Distributivity is what a Boolean algebra has and a lattice of subspaces lacks. The orthomodular law is the part of it that survives.",
      conceptsExplored: ["logic-quantum-logic-lambda-calculus","logic-many-valued-logic"],
    },
    {
      instruction:
        "Try the classical material implication p' join q as a candidate for \"p implies q\", then the Sasaki hook p -> q = p' join (p meet q). For each candidate, compute its value, then the meet of p with it, and ask whether that meet lies below q (modus ponens).",
      expectedOutcome:
        "Material implication gives p' join q = 1, yet p meet 1 = p does not lie below q, so modus ponens fails. The Sasaki hook gives p' join (p meet q) = p' join 0 = p', and p meet p' = 0 lies below q, so modus ponens holds. Over all 36 ordered pairs of MO2 the hook equals 1 on exactly the 15 pairs with a below b, while the material implication equals 1 on 23 pairs.",
      hint: "An implication equal to 1 should mean that the antecedent entails the consequent. Of the two candidates only the hook has that property here.",
      conceptsExplored: ["logic-quantum-logic-lambda-calculus","log-logical-connectives","log-validity-soundness"],
    },
    {
      instruction:
        "Read \"a and c entail b\" as: a meet c lies below b. Take the assumptions p and q and the conclusion 0, and check that p and q entail 0. Now try to discharge p as the classical deduction theorem would: does q alone entail p -> 0?",
      expectedOutcome:
        "p meet q = 0, so p and q together entail 0. But p -> 0 = p' join (p meet 0) = p', and q does not lie below p', so q does not entail p -> 0. Discharging one assumption while another stays in place is unsound here. With no side assumption it is safe: a lies below b exactly when a -> b = 1.",
      hint: "Classically, from \"p and q are jointly impossible\" you conclude \"q implies not p\". Here q and p' are two different lines, and neither lies below the other.",
      conceptsExplored: ["logic-quantum-logic-lambda-calculus","log-formal-proof-systems"],
    },
    {
      instruction:
        "Compare the curried formula p -> (q -> p), the type of a function that takes x, then y, and returns x, with the uncurried (p meet q) -> p, the type of a function that takes one pair and returns its first component. Compute both values in MO2.",
      expectedOutcome:
        "q -> p = q' join (q meet p) = q', and then p -> q' = p' join (p meet q') = p', so p -> (q -> p) = p', which is not 1. The uncurried form is (p meet q) -> p = 0 -> p = 1. The packed implication is valid and the curried one is not: over all 36 pairs (a, c) of MO2, a -> (c -> a) equals 1 on 28 pairs, while (a meet c) -> a equals 1 on all 36.",
      hint: "0 -> b = 0' join (0 meet b) = 1 join 0 = 1 for every b. In the curried function the inner abstraction over y would have two assumptions, x and y, in scope.",
      conceptsExplored: ["logic-quantum-logic-lambda-calculus","logic-justification-logic"],
    },
    {
      instruction:
        "The Sasaki projection of c onto a is a meet (a' join c). Compute the projection of q onto p. Then check, for b = 0 and for b = p, that the projection of q onto p lies below b exactly when q lies below p -> b.",
      expectedOutcome:
        "The projection is p meet (p' join q) = p meet 1 = p: the diagonal line projects onto the whole x-axis. For b = 0, p does not lie below 0 and q does not lie below p -> 0 = p', so both sides are false. For b = p, p lies below p and q lies below p -> p = 1, so both sides are true. A brute-force check confirms the equivalence on all 216 triples of MO2: the projection, not the plain meet, is the partner of the hook.",
      hint: "The plain meet p meet q = 0 is smaller than the projection p. Geometrically, project every vector of the line q orthogonally onto the line p.",
      conceptsExplored: ["logic-quantum-logic-lambda-calculus"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2610.34266). Its abstract says that only one assumption is available in the typing derivation that serves as the premise of lambda-abstraction. In ordinary lambda notation with pairs, decide which abstraction fits that restriction: (i) lambda z. fst z, of type (A x C) -> A, or (ii) lambda x. lambda y. x, of type A -> (C -> A). Then list what the abstract says is proved about the logic and about the calculus.",
      expectedOutcome:
        "In (i) the abstraction has the single assumption z in scope, the shape the restriction permits. In (ii) the inner abstraction is formed with both x and y assumed, so it does not fit; this matches step 5, where p -> (q -> p) took the value p' in the orthomodular lattice MO2. The abstract states soundness and completeness of the natural deduction system with respect to orthomodular lattices and strong normalization of the typed lambda calculus. It adds that ordinary currying is not available in general, that multiple assumptions can be combined into a single argument of product type, and that a term corresponding to a deduction using the Sasaki projection can be constructed.",
      hint: "Soundness links step 5 to typing: a formula that fails to equal 1 in some orthomodular lattice has no derivation, so under Curry-Howard no closed term has that type.",
      conceptsExplored: ["logic-quantum-logic-lambda-calculus","logic-weak-normalization-of-proofs","log-formal-proof-systems"],
    },
  ],
};
