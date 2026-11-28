/**
 * LTL Finite-Infinite Trace Semantics try-session (August-2026 arXiv scan).
 *
 * @module departments/logic/try-sessions/ltl-finite-infinite-trace-semantics
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const ltlFiniteInfiniteTraceSemanticsSession: TrySessionDefinition = {
  id: "logic-ltl-finite-infinite-trace-semantics-first-steps",
  title: "LTL on a Finite Prefix: What a Monitor Can Know",
  description:
    "A pencil-and-paper pass through linear temporal logic as a monitor sees it: classify finite prefixes as good, bad or undecided, run formula progression, split a property into safety and liveness parts, and describe an infinite-trace objective with a finite-trace test.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Work over one atom p, so each state is either p or not-p (write n). The property G p says p holds at every position of an infinite trace. For the prefixes ppp and ppn ask: does every infinite continuation satisfy G p, does none, or do only some?",
      expectedOutcome:
        "ppn is a bad prefix: no continuation can repair the n, so the verdict is false. ppp is undecided: continuing with p forever satisfies G p and continuing with an n violates it, so the verdict is inconclusive. No finite prefix ever makes G p true, because any prefix can be followed by an n.",
      hint: "The verdict true needs all continuations to satisfy the property, false needs none to, and everything else is inconclusive.",
      conceptsExplored: ["logic-ltl-finite-infinite-trace-semantics","logic-many-valued-logic"],
    },
    {
      instruction:
        "Do the same for F p (p holds at some position) on the prefixes nnp and nnn. Then count, over all 8 prefixes of length 3, how many receive each verdict for G p and for F p.",
      expectedOutcome:
        "nnp is a good prefix, verdict true; nnn is inconclusive; no prefix makes F p false. For G p, 7 prefixes contain an n and are false and 1 (ppp) is inconclusive. For F p, 7 prefixes contain a p and are true and 1 (nnn) is inconclusive. The two tables mirror each other because F p is the negation of G not-p.",
      hint: "There are 2^3 = 8 prefixes. Exactly one contains no n and exactly one contains no p.",
      conceptsExplored: ["logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Monitor by formula progression instead of by reasoning about continuations. Use two atoms p, q and the property p U q (p holds until q does, and q does occur). After seeing a state s, p U q is rewritten to: (q holds in s) or ((p holds in s) and p U q). Progress through the prefix {p}, {p}, {q}, and separately through {p}, {} where {} is a state in which neither atom holds.",
      expectedOutcome:
        "First prefix: after {p} the formula is false or (true and p U q), which is p U q; after the second {p} it is p U q again; after {q} it is true. Verdict true after 3 states. Second prefix: after {p} it is p U q; after {} it is false or (false and p U q), which is false. Verdict false after 2 states. Unlike G p or F p, the property p U q has both good and bad prefixes.",
      hint: "Progression never looks ahead. It turns the property now into what must hold of the rest of the trace, and simplifies.",
      conceptsExplored: ["logic-ltl-finite-infinite-trace-semantics","log-propositional-logic"],
    },
    {
      instruction:
        "Take G F p (p holds infinitely often) over the single atom p. Pick any finite prefix u and find one continuation that satisfies G F p and one that violates it. What verdict does every prefix get, and how many of the 8 prefixes of length 3 are inconclusive?",
      expectedOutcome:
        "u followed by p forever satisfies G F p and u followed by n forever violates it, so no prefix is good or bad: all 8 of the 8 prefixes of length 3 are inconclusive, and they stay so at every length. Under the classical definition, where a property is monitorable when every prefix can be extended to a good or a bad one, G F p is not monitorable, while G p, F p and p U q are.",
      hint: "Whether p occurs infinitely often depends only on the tail of the trace, and a finite prefix says nothing about the tail.",
      conceptsExplored: ["logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Compare with Kleene's three-valued tables. On the empty prefix give the verdict of F p, of G not-p, and of the disjunction (F p) or (G not-p). What would Kleene's table for or predict from the verdicts of the two parts?",
      expectedOutcome:
        "On the empty prefix F p is inconclusive and G not-p is inconclusive. Their disjunction holds on every infinite trace, since either p occurs or it never does, so its verdict is already true. Kleene's table gives undefined or undefined = undefined, the wrong answer here. The verdict of a formula is therefore not a function of the verdicts of its parts, and a semantics defined by induction on the formula must carry more information than the verdict alone.",
      hint: "The abstract of arXiv 2608.23096 says its inductive account of LTL3 comes from enriching the semantics of LTL with definitive prefixes.",
      conceptsExplored: ["logic-ltl-finite-infinite-trace-semantics","logic-many-valued-logic","log-logical-connectives"],
    },
    {
      instruction:
        "Split p U q into a safety part and a liveness part. Let p W q (weak until) mean: p holds until q does, or p holds forever. Check that p U q is equivalent to (p W q) and (F q). Then say which conjunct has bad prefixes and which has none.",
      expectedOutcome:
        "A trace satisfies p U q exactly when q eventually occurs (F q) and p holds at every position before the first q (which is p W q once q occurs). p W q is a safety property: every violation shows a bad prefix ending in a state with neither p nor q before any q, such as {p}, {} from step 3. F q is a liveness property: any prefix can be extended with a q-state, so it has no bad prefix. This is one instance of the textbook theorem that every linear-time property is the intersection of a safety and a liveness property.",
      hint: "Safety says something bad never happens, and when it does you can point at the moment. Liveness says something good eventually happens, and no finite observation rules it out.",
      conceptsExplored: ["logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Describe an infinite-trace objective with a finite-trace test. Let Last-p be the finite-trace property that the final state of the prefix satisfies p. On the infinite trace n p n p n p ... (alternating forever) list which of the first 6 prefixes satisfy Last-p. Then decide G F p and F G p from how often Last-p holds, and relate this to the two cited papers.",
      expectedOutcome:
        "The prefixes of length 2, 4 and 6 satisfy Last-p, 3 of the first 6, and the pattern continues. G F p holds exactly when Last-p holds on infinitely many prefixes, true here; F G p holds exactly when it holds on all but finitely many, false here. These are the recurrence and persistence classes of the Manna-Pnueli hierarchy. The second paper (arXiv 2608.02454) normalises an LTL formula into the syntactic reactivity fragment of that hierarchy and gives linear translations for each component, the first translation from LTL to LTLf+, with the pipeline from LTL to automaton via LTLf+ remaining doubly exponential. The first paper (arXiv 2608.23096) covers LTL3, formula progression, the safety-liveness decomposition and monitorability classes through its theory of definitive prefixes, mechanised in Isabelle/HOL.",
      hint: "Finite automata on finite words can check Last-p; what changes between G F p and F G p is only the rule about how many prefixes must pass.",
      conceptsExplored: ["logic-ltl-finite-infinite-trace-semantics"],
    },
  ],
};
