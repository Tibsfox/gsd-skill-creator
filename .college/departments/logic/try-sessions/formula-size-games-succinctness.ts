/**
 * Formula Size Games and Succinctness try-session (November-2026 arXiv).
 *
 * @module departments/logic/try-sessions/formula-size-games-succinctness
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const formulaSizeGamesSuccinctnessSession: TrySessionDefinition = {
  id: "logic-formula-size-games-succinctness-first-steps",
  title: "Formula Size Games: Measuring How Short a Formula Can Be",
  description:
    "Compare equivalent formulas of different sizes, play a small formula-size game to prove a lower bound, and watch nesting and sharing change the count. The last step reads the cited paper's results against the difference between upper and lower bounds.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Compare two formulas for 'p and q have the same truth value': p <-> q, and its translation without bi-implication, (p and q) or (not p and not q). Evaluate both on the four valuations 11, 10, 01, 00 of (p, q) and count the variable occurrences in each.",
      expectedOutcome:
        "Both are true exactly at 11 and 00 and false at 10 and 01, so they define the same property. The first has 2 variable occurrences, the second has 4. Bi-implication adds no expressive power to propositional logic, yet it changes the size of the shortest defining formula; that difference is succinctness.",
      hint: "Expressive power asks whether some formula defines the property. Succinctness asks how long the shortest such formula is.",
      conceptsExplored: ["logic-formula-size-games-succinctness","log-propositional-logic"],
    },
    {
      instruction:
        "A formula-size game is played on two sets of structures, A and B, with a budget k of variable occurrences. The separator claims that some formula with at most k occurrences is true on all of A and false on all of B. On an or-move the separator splits A into two parts and divides the budget between them; on an and-move the separator splits B in the same way; the opponent picks the part to continue with. With budget 1 the separator must name a literal (a variable or its negation) true on all of A and false on all of B. Play A = {10, 01}, B = {00} with k = 1 and then k = 2.",
      expectedOutcome:
        "With k = 1 the separator loses: p is false at 01, q is false at 10, not p is false at 10 and not q is false at 01, so no literal is true on all of A. With k = 2 the separator wins: split A into {10} and {01} with budget 1 each; whichever part the opponent picks, p separates 10 from 00 and q separates 01 from 00. The winning strategy is the formula p or q read from the top down, and the least budget is 2.",
      hint: "A disjunction is true on all of A exactly when A can be divided into a part where the left disjunct holds and a part where the right one holds; both disjuncts must still fail on all of B.",
      conceptsExplored: ["logic-formula-size-games-succinctness","log-propositional-logic"],
    },
    {
      instruction:
        "Now play A = {11, 00}, B = {10, 01}, the property of step 1, with formulas built from and, or and literals only. Show that budget 4 wins and that budget 3 cannot.",
      expectedOutcome:
        "Budget 4 wins: or-split A into {11} and {00} with budget 2 each. Against {11} the separator and-splits B into {01} and {10}: p separates 11 from 01 and q separates 11 from 10. Against {00}, not p separates 00 from 10 and not q separates 00 from 01. Budget 3 fails: with 3 occurrences over two variables some variable occurs at most once, and a formula built from and, or and literals can change in only one direction when a single occurrence flips, whereas this property flips both ways in p and in q. The minimum is 4 without bi-implication against 2 with it.",
      hint: "Fix q = 1 and raise p from 0 to 1: the property turns true. Fix q = 0 and raise p: it turns false. One occurrence of p cannot do both.",
      conceptsExplored: ["logic-formula-size-games-succinctness","log-propositional-logic"],
    },
    {
      instruction:
        "Nest the connective under modal operators. Write <> for diamond and let f(0) = p and f(k+1) = (<>f(k)) <-> q. Count the modal operators in f(n). Then remove every bi-implication by the translation of step 1, which copies both sides, and count the modal operators M(n) of the result for n = 1, 2, 3.",
      expectedOutcome:
        "f(n) has n modal operators. Each translation turns x <-> q into (x and q) or (not x and not q) with x = <>f(k), so M(k+1) = 2(M(k) + 1) with M(0) = 0, giving M(1) = 2, M(2) = 6, M(3) = 14 and in general 2^(n+1) - 2. This shows that one particular translation blows up exponentially. It is an upper bound on the cost, not a proof that no shorter equivalent formula exists.",
      hint: "Pushing the negation inward turns not <>x into a box formula with the same number of operators, so the two copies cost the same.",
      conceptsExplored: ["logic-formula-size-games-succinctness"],
    },
    {
      instruction:
        "Extend the game to sets of pointed Kripke structures. On a diamond-move the separator picks one successor for each structure in A, and B is replaced by all successors of its members; a box-move swaps the roles of A and B. In an operator-counting version only these modal moves are charged. Let p be the only variable. A holds one structure whose point w has two successors, u where p is true and v where p is false; B holds one structure whose point x has a single successor y where p is false; p is false at w and at x. How many modal operators are needed to separate A from B?",
      expectedOutcome:
        "Exactly 1. With 0 operators the formula is propositional, and w and x agree on p, so nothing separates them. With 1 the separator plays a diamond-move choosing u: the position becomes {u} against {y}, and the literal p separates them, which is the formula <>p. Choosing v instead would lose, because v and y agree on p.",
      hint: "A diamond formula is true at a point when some successor satisfies its body and false when every successor fails it, which is why the separator chooses on the A side and must face all successors on the B side.",
      conceptsExplored: ["logic-formula-size-games-succinctness","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Compare a formula with a shared representation. Write [] for box and let g(0) = p and g(k+1) = <>g(k) and []g(k). Count the modal operator occurrences in g(3) written out in full as a tree, then count the modal nodes when each g(k) is stored once and pointed to twice (a DAG).",
      expectedOutcome:
        "Written out, T(k+1) = 2T(k) + 2 with T(0) = 0, so T(1) = 2, T(2) = 6, T(3) = 14 and in general 2^(n+1) - 2. As a DAG each level adds one diamond node and one box node pointing at the shared g(k), which gives 2n modal nodes: 6 for n = 3. The same formula is exponentially larger written out than shared, so formula size and DAG or circuit size are different measures.",
      hint: "A formula is a tree, so every use of a subformula is a fresh copy. A DAG or circuit pays for a subformula once however often it is used.",
      conceptsExplored: ["logic-formula-size-games-succinctness"],
    },
    {
      instruction:
        "Sort your results into upper bounds and lower bounds, then read the abstract of the cited paper (arXiv 2611.41525) and say which kind its game delivers.",
      expectedOutcome:
        "Steps 4 and 6 gave upper bounds from one way of writing a formula; steps 2, 3 and 5 also gave lower bounds, arguments against every formula within the budget, which is what the opponent's side of a game supplies. The paper's game delivers the lower-bound kind: the M-ON game, a modification of the Hella-Vilander game, captures the necessary number of modal operators, and the paper uses it to show an exponential succinctness gap between modal logic and its extension with bi-implication on structures with a transitive and reflexive accessibility relation and on structures with a symmetrical and reflexive one; for transitive and symmetrical relations the gap disappears. A version of the game for computation tree logic shows that with bi-implications formulas of that logic can be written with exponentially less temporal operators, and for both logics without bi-implication DAGs or circuits are exponentially more succinct than formulas.",
      hint: "An example formula can only show that a size is enough. Showing that a size is necessary needs an argument against every formula, and that is what the opponent's strategy is.",
      conceptsExplored: ["logic-formula-size-games-succinctness","logic-descriptive-complexity"],
    },
  ],
};
