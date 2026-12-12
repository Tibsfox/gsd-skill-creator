/**
 * Multi-Agent AGM Belief Revision try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/logic/try-sessions/multi-agent-agm-belief-revision
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const multiAgentAgmBeliefRevisionSession: TrySessionDefinition = {
  id: "logic-multi-agent-agm-belief-revision-first-steps",
  title: "AGM Revision: From One Reasoner to Many",
  description:
    "Revise small belief states over two atoms by hand, check the AGM postulates on the results, and compare a cautious operator with a distance-based one. Then pose the same question on a two-agent Kripke model and connect to the generalised postulates of the cited paper.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Use atoms p and q and write a world as two bits, p then q, giving 11, 10, 01, 00. A belief state is the set of worlds the reasoner considers possible; it believes a sentence when the sentence holds in all of them. Start with K = {11, 10} and revise by q using the rule: keep the worlds of K where the new sentence holds, if there are any.",
      expectedOutcome:
        "The q-worlds are {11, 01}; the intersection with K is {11}. The new state is {11}, so the reasoner now believes p and q. It still believes p: when the new sentence is consistent with the old beliefs, revision only adds it.",
      hint: "K = {11, 10} means: believes p, has no opinion on q.",
      conceptsExplored: ["logic-multi-agent-agm-belief-revision","log-propositional-logic"],
    },
    {
      instruction:
        "Now start with K = {11} and revise by not-p. The intersection is empty, so apply full-meet revision: when the new sentence contradicts K, the new state is the set of all worlds where the new sentence holds. Which beliefs survive?",
      expectedOutcome:
        "The not-p worlds are {01, 00}, and K has none of them, so the new state is {01, 00}. The reasoner believes not-p and has lost the belief in q, although q does not conflict with not-p: q holds in 01 but fails in 00. Full-meet revision gives up everything that is not a consequence of the new sentence.",
      hint: "Check q in each of the 2 worlds of the new state.",
      conceptsExplored: ["logic-multi-agent-agm-belief-revision"],
    },
    {
      instruction:
        "Check three postulates on the result {01, 00} of step 2: success (the new sentence is believed), consistency (the state is non-empty when the new sentence is satisfiable), and independence of wording (revising by the equivalent sentence 'not-p and (q or not-q)' gives the same state).",
      expectedOutcome:
        "Success holds: not-p is true in both 01 and 00. Consistency holds: the state has 2 worlds. Independence of wording holds: 'not-p and (q or not-q)' is true in exactly {01, 00}, the same set of worlds as not-p, so the operator, which sees only the set of worlds, returns the same state.",
      hint: "An operator defined on sets of worlds cannot tell equivalent sentences apart.",
      conceptsExplored: ["logic-multi-agent-agm-belief-revision"],
    },
    {
      instruction:
        "Try a second operator on the same problem: when the new sentence contradicts K, keep only the worlds satisfying it that differ from some world of K in the fewest bits. Revise K = {11} by not-p and compare with step 2.",
      expectedOutcome:
        "World 01 differs from 11 in 1 bit and world 00 differs in 2 bits, so the new state is {01}. The reasoner believes not-p and keeps q. Success and consistency hold again. Two different operators pass the same checks, so the postulates constrain revision without fixing a single operator.",
      hint: "Count differing positions: 11 against 01, then 11 against 00.",
      conceptsExplored: ["logic-multi-agent-agm-belief-revision","logic-selection-function-conditionals"],
    },
    {
      instruction:
        "Iterate. From K = {11}, revise by not-p and then by p, once with the full-meet rule of step 2 and once with the fewest-bits rule of step 4. Is the original belief in q back at the end?",
      expectedOutcome:
        "Full-meet: {11} becomes {01, 00}, then no world there satisfies p, so the state becomes all p-worlds {11, 10}; q is no longer believed. Fewest-bits: {11} becomes {01}; the p-worlds are 11 at 1 bit and 10 at 2 bits, so the state becomes {11}; q is believed again. Single-step postulates do not settle how successive revisions should relate, which is the job of postulates for iterated revision.",
      hint: "Apply each rule twice, carrying the intermediate state forward.",
      conceptsExplored: ["logic-multi-agent-agm-belief-revision"],
    },
    {
      instruction:
        "Move to two agents. Draw a Kripke model with worlds w (p true, the actual world) and v (p false). Agents a and b each have an arrow from w to v and a loop at v, so at w both believe not-p. Suppose a alone comes to believe p. Build one candidate result with a new world u (p true): a's arrow from w goes to u and a loops at u; b's arrows from w and from u go to v; v is unchanged. Evaluate at w: B_a p, B_b not-p, B_a B_b not-p, B_b B_a not-p.",
      expectedOutcome:
        "The candidate has 3 worlds. B_a p is true (a's only successor of w is u, where p holds). B_b not-p is true (b's only successor of w is v). B_a B_b not-p is true (from u, b reaches only v). B_b B_a not-p is true (from v, a reaches only v). This is one possible answer, a private revision; another would also change b's beliefs. The single-agent postulates say nothing about the last three formulas, so judging the choice needs postulates about all agents' beliefs.",
      hint: "B_x phi holds at a world when phi holds at every world x's arrows reach from it.",
      conceptsExplored: ["logic-multi-agent-agm-belief-revision","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2605.02249). Using only its abstract, state what it generalises, which operator it offers as satisfying everything in the single-step case, and what it says about the iterated case.",
      expectedOutcome:
        "The paper generalizes the classical AGM belief revision postulates to the multi-agent setting, based on representing agents' beliefs via a single multi-agent Kripke model, as a framework for evaluating dynamic epistemic reasoning frameworks. It presents generalized full-meet multi-agent belief revision as an example of a simple operator that satisfies all of the generalized AGM postulates. For iteration it defines a generalization of the standard postulates, presents a more sophisticated, event model based revision operator, and discusses the potential issues in defining an epistemic operator on Kripke models that can satisfy all of the generalized postulates for iterated multi-agent belief revision.",
      hint: "Steps 2 and 5 showed the single-agent versions of both points: full-meet passes the one-step checks and iteration is where the difficulty lies. The three-world model of step 6 is this session's illustration, not the paper's operator.",
      conceptsExplored: ["logic-multi-agent-agm-belief-revision","logic-dynamic-epistemic-logic"],
    },
  ],
};
