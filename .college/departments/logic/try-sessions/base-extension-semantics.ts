/**
 * Base-Extension Semantics try-session (October-2026 arXiv).
 *
 * @module departments/logic/try-sessions/base-extension-semantics
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const baseExtensionSemanticsSession: TrySessionDefinition = {
  id: "logic-base-extension-semantics-first-steps",
  title: "Base-Extension Semantics: Meaning from Atomic Rules",
  description:
    "Build small atomic bases by hand, decide which atoms, implications and disjunctions they support, and see why quantifying over all extensions reduces to one hypothetical addition. The last step connects this to support indexed by multisets of atomic resources (arXiv 2610.23822) and to bases read as logic programs (arXiv 2611.00030).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take atoms p, q, r and the base B with two rules: \"p\" (an axiom, with no premises) and \"from p infer q\". An atom is supported in a base exactly when it is derivable there. List the atoms that B supports.",
      expectedOutcome:
        "B supports p (by the axiom) and q (by the rule applied to p). It does not support r, because no rule of B has r as its conclusion. The supported atoms of B are exactly {p, q}.",
      hint: "The derivable atoms are the least set closed under the rules: start from the axioms and apply rules until nothing new appears.",
      conceptsExplored: ["logic-base-extension-semantics","log-formal-proof-systems","logic-cyclic-proofs-infinite-descent"],
    },
    {
      instruction:
        "Extend B to C by adding the rule \"from q infer r\". List the atoms that C supports and compare with B. Can extending a base ever remove a supported atom?",
      expectedOutcome:
        "C supports {p, q, r}: the new rule fires on q. Every atom supported in B is still supported in C, because a derivation in B is also a derivation in C. Extension only adds rules, so support of atoms is monotone: it can grow and never shrinks.",
      hint: "An extension is a superset of the rules. Old derivations use only old rules, and those are all still present.",
      conceptsExplored: ["logic-base-extension-semantics","log-formal-proof-systems"],
    },
    {
      instruction:
        "An implication p -> q is supported in a base when every extension of that base that supports p also supports q. Decide whether the empty base supports p -> q. Then decide whether the base B2 with the single rule \"from p infer q\" supports p -> q, and list the atoms that B2 itself supports.",
      expectedOutcome:
        "The empty base does not support p -> q: its extension by the single axiom p supports p but not q. B2 does support p -> q: any extension that derives p still contains the rule and so derives q. B2 supports no atoms at all, so an implication can be supported while neither its antecedent nor its consequent is.",
      hint: "One extension is enough to refute support. Establishing it takes an argument that covers every extension.",
      conceptsExplored: ["logic-base-extension-semantics","log-logical-connectives"],
    },
    {
      instruction:
        "For atoms there is a shortcut: a base supports p -> q exactly when q is derivable after p is added as an axiom. Apply it to B3 = {from p infer q, from q infer r}. Does B3 support p -> r? Does it support r -> p? Then read each rule as a logic-program clause (q :- p. r :- q.) and describe the shortcut in programming terms.",
      expectedOutcome:
        "Adding the axiom p to B3 makes p, q and r derivable, so B3 supports p -> r. Adding the axiom r makes only r derivable, so B3 does not support r -> p. Read as a program, B3 is two clauses, an axiom is a fact, and the shortcut is a hypothetical goal: add the fact p to the program, then run the query r. The quantifier over all extensions has become one query.",
      hint: "Why the shortcut is right: the base plus the axiom p is itself an extension, and in any other extension that derives p, each use of the axiom can be replaced by that derivation of p.",
      conceptsExplored: ["logic-base-extension-semantics","log-formal-proof-systems"],
    },
    {
      instruction:
        "A formula is valid when every base supports it; because support is monotone, it is enough to check the empty base. Use the shortcut to check p -> (q -> p) and p -> q for validity.",
      expectedOutcome:
        "For p -> (q -> p): add the axiom p, then add the axiom q, then ask for p. The base now derives {p, q}, so the query succeeds and the formula is valid. For p -> q: add the axiom p and ask for q. The base derives only {p}, so the query fails and the formula is not valid. Validity is the success of one query against the empty base.",
      hint: "Every base is an extension of the empty base, so whatever the empty base supports is supported everywhere.",
      conceptsExplored: ["logic-base-extension-semantics","log-validity-soundness","log-propositional-logic"],
    },
    {
      instruction:
        "Disjunction is not defined by \"one of the two is supported\". A base supports \"F or G\" when, for every extension C and every atom s, if C supports F -> s and G -> s then C supports s. Use B2 = {from p infer q} with s = q to decide whether B2 supports \"p or q\". Then decide whether B = {p; from p infer q} supports \"p or r\".",
      expectedOutcome:
        "B2 supports p -> q (step 3) and supports q -> q trivially, yet q is not derivable in B2. So with C = B2 and s = q the clause fails, and B2 does not support \"p or q\". B does support \"p or r\": p is derivable in every extension C of B, so whenever C supports p -> s it derives s. The clause has the shape of an elimination rule: it says what follows from a disjunction, with s ranging over atoms only.",
      hint: "The clause is the second-order definition of disjunction, for all X: (F -> X) -> ((G -> X) -> X), with X restricted to atoms.",
      conceptsExplored: ["logic-base-extension-semantics","log-logical-connectives"],
    },
    {
      instruction:
        "Connect to the two papers. First, arXiv 2610.23822 indexes support by multisets of atomic resources. As a warm-up in linear logic, where each assumption is used exactly once, decide which of these sequents are derivable: from p, the additive conjunction \"p with p\"; from p, the multiplicative conjunction \"p tensor p\"; from p and p, \"p tensor p\". Second, say what arXiv 2611.00030 states about the computations of steps 4 and 5.",
      expectedOutcome:
        "From p, \"p with p\" is derivable: both conjuncts are proved from the same single resource. From p, \"p tensor p\" is not derivable: the multiset {p} would have to be split between the conjuncts, and one side would get nothing. From p and p, \"p tensor p\" is derivable by the split {p} and {p}. This is the additive versus multiplicative behaviour that the first paper's framework separates; it establishes soundness and completeness for classical and intuitionistic propositional logic and for multiplicative-additive fragments of classical and intuitionistic linear logic. The second paper shows that a formula is supported in a base exactly when its assigned goal is operationally derivable from the base read as a program, so that intuitionistic validity becomes the success of a single query against the empty program.",
      hint: "A multiset counts copies, so {p} and {p, p} are different resources. In the second paper bases are logic programs and each formula is assigned a goal of a second-order hereditary Harrop language.",
      conceptsExplored: ["logic-base-extension-semantics","log-formal-proof-systems"],
    },
  ],
};
