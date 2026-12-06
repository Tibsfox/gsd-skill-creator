/**
 * Omitting Types Theorem try-session (November-2026 arXiv).
 *
 * @module departments/logic/try-sessions/omitting-types-theorem
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const omittingTypesTheoremSession: TrySessionDefinition = {
  id: "logic-omitting-types-theorem-first-steps",
  title: "Omitting Types: Building Models That Leave Things Out",
  description:
    "Work with one type over the natural numbers: check it is consistent, see one model omit it and another realize it, separate isolated from non-isolated types, and carry out one stage of the construction. The last step reads the cited paper's statement by its indices.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the natural numbers N with the order < and a name for every number, and let T be the set of all sentences true in N. Let p(x) be the set of formulas x > 0, x > 1, x > 2, and so on, one for each number. Find the smallest number satisfying the finite piece {x > 3, x > 7, x > 12}, and say which number satisfies a finite piece whose largest bound is m.",
      expectedOutcome:
        "The smallest number satisfying x > 3, x > 7 and x > 12 together is 13. A finite piece whose largest bound is m is satisfied by m + 1. Every finite subset of p is therefore satisfied in a model of T, so p is consistent with T: it is a type.",
      hint: "Only the largest bound in a finite piece matters, because x > 12 already implies x > 7 and x > 3.",
      conceptsExplored: ["logic-omitting-types-theorem","log-predicate-logic"],
    },
    {
      instruction:
        "Does N realize p, that is, does some single number satisfy every formula of p? Then add a new constant c to the language together with the sentences c > 0, c > 1, c > 2, and so on, and use compactness to decide whether some model of T realizes p.",
      expectedOutcome:
        "N omits p: a number k fails the formula x > k, so no number satisfies all of p. With the new constant, every finite set of the added sentences holds in N when c names a large enough number, so by compactness T together with all of them has a model, and there c names an element above every named number. That model realizes p. One theory, one type: one model omits it, another realizes it.",
      hint: "Realizing needs one witness for the whole infinite set at once. Finite satisfiability only gives a witness for each finite piece.",
      conceptsExplored: ["logic-omitting-types-theorem","logic-compactness-theorem-ultraproducts"],
    },
    {
      instruction:
        "Let q(x) be the set of all formulas true of the number 5 in N. Find one formula in q that implies every other formula of q, and decide whether any model of T can omit q.",
      expectedOutcome:
        "The formula x = 5 is in q, and for every formula in q, T contains the sentence saying that whatever equals 5 satisfies it. So x = 5 generates q: the type is isolated. Every model of T interprets the name 5, and that element satisfies all of q, so no model of T omits q. An isolated type of a complete theory is realized everywhere and cannot be omitted.",
      hint: "T is the full theory of N, so each fact about the number 5 is a sentence of T and holds in every model.",
      conceptsExplored: ["logic-omitting-types-theorem","log-predicate-logic"],
    },
    {
      instruction:
        "Show that p is not isolated. Suppose a formula f(x) is consistent with T; find a formula of p that f does not imply.",
      expectedOutcome:
        "Because T is complete and f is consistent with it, the sentence 'some x satisfies f' is true in N, so some number k satisfies f. That k satisfies f and fails x > k, so f together with the negation of x > k is consistent, and f does not imply the member x > k of p. No single formula generates p. The hypothesis of the omitting types theorem holds for p, and its conclusion is witnessed here by N itself, a countable model that omits p.",
      hint: "A generating formula would have to imply x > k for every k at once; any witness in N for the formula defeats one of those implications.",
      conceptsExplored: ["logic-omitting-types-theorem","logic-compactness-theorem-ultraproducts"],
    },
    {
      instruction:
        "Carry out one stage of the construction behind the theorem. A model is built from countably many new constants, and at each stage a finite amount has been decided about a constant c. Suppose so far only c > 10 is decided. To stop c from realizing p, choose a formula x > m of p and add its negation for c, keeping everything consistent. Find the least m that works.",
      expectedOutcome:
        "The least m is 11: c > 10 together with not (c > 11) is consistent and forces c = 11. Any m of 10 or less fails, because c > 10 contradicts not (c > m). After this stage c can no longer realize p. Such a formula exists at every stage because p is not isolated, and with countably many constants each gets its own stage, which is where the countable language is used.",
      hint: "What is decided so far is a single formula about c. Non-isolation says exactly that this formula does not imply all of p, so some member of p can still be denied.",
      conceptsExplored: ["logic-omitting-types-theorem"],
    },
    {
      instruction:
        "In classical logic a prenex formula is Sigma_1 if all its quantifiers are existential, Pi_1 if all are universal, Sigma_2 if a block of existential quantifiers is followed by a block of universal ones, and Pi_2 for the reverse order. Classify 'for every x there is y with x < y' and 'there is x such that for every y, x <= y'. Then write out the main statement of the cited paper (arXiv 2611.19540) for n = 0 and for n = 1.",
      expectedOutcome:
        "The first sentence is Pi_2 and the second is Sigma_2. For n = 0 the statement reads: if T is a Pi_2-theory, every model of T has an exact extension that preserves its realized Sigma_1-types and omits every Sigma_2-type not generated by a Sigma_1-type. For n = 1: T is a Pi_3-theory, realized Sigma_2-types are preserved, and every Sigma_3-type not generated by a Sigma_2-type is omitted. The paper proves this for standard first-order Lukasiewicz logic, starting from a prescribed model and extending it, with a refinement of Robinson's infinite forcing sensitive to quantifier complexity; an iterated construction also omits infinity-universal types.",
      hint: "Substitute n into the three indices n+2, n+1 and n+2 of the statement. The classical classes are used here only to practise the index arithmetic; the paper works in Lukasiewicz logic.",
      conceptsExplored: ["logic-omitting-types-theorem","logic-many-valued-logic","logic-decidable-first-order-fragments"],
    },
  ],
};
