/**
 * Imperfect Information as Hyperproperty try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/logic/try-sessions/imperfect-information-as-hyperproperty
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const imperfectInformationAsHyperpropertySession: TrySessionDefinition = {
  id: "logic-imperfect-information-as-hyperproperty-first-steps",
  title: "Hyperproperties: When One Run Is Not Enough",
  description:
    "Separate properties of single executions from properties that relate executions, then see that a strategy under imperfect information is constrained by exactly such a relation. Pencil and paper suffice.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take three systems given as sets of two-letter traces: S1 = {aa}, S2 = {bb}, S3 = {aa, bb}. Let P be the trace property 'the two letters are equal', the set {aa, bb}; a system satisfies P when its trace set is a subset of P. Let H be the requirement 'all traces of the system are the same trace'. Decide which systems satisfy P and which satisfy H.",
      expectedOutcome:
        "All 3 systems satisfy P. S1 and S2 satisfy H, and S3 does not, since it contains 2 different traces. H cannot be a trace property: if it were a set Q of traces, S1 and S2 satisfying it would put aa and bb in Q, so S3 = {aa, bb} would be a subset of Q and satisfy it too.",
      hint: "Satisfaction of a trace property is a subset test, and subset tests survive taking unions of satisfying systems.",
      conceptsExplored: ["logic-imperfect-information-as-hyperproperty","logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "A program reads a secret bit h and a public bit l and writes an output bit o. Write the traces (h, l, o) of program A, where o = l, and of program B, where o = h XOR l. Noninterference says: any two traces with the same l have the same o. Pair up the traces of each program by equal l and test it.",
      expectedOutcome:
        "A has traces (0,0,0), (0,1,1), (1,0,0), (1,1,1); B has (0,0,0), (0,1,1), (1,0,1), (1,1,0). Each program has 2 pairs of distinct traces with equal l. In A both pairs agree on o, so A satisfies noninterference; in B both pairs disagree (0 against 1), so B violates it. No single trace reveals the violation: (0,0,0) and (0,1,1) also occur in A, and (1,0,1) and (1,1,0) also occur in the program o = NOT l, whose traces are (0,0,1), (0,1,0), (1,0,1), (1,1,0) and which satisfies noninterference.",
      hint: "For l = 0 the pair in B is (0,0,0) with (1,0,1); compare their last components.",
      conceptsExplored: ["logic-imperfect-information-as-hyperproperty"],
    },
    {
      instruction:
        "A coin lies hidden: state s0 is heads, s1 is tails. An agent names h or t and wins if it names the coin's side. A memoryless strategy maps each state to an action. Count all strategies, then count the uniform ones, which choose the same action in states the agent cannot tell apart (it sees neither side, so s0 and s1 look alike). Which strategies win from both states?",
      expectedOutcome:
        "There are 2 x 2 = 4 strategies. Exactly 1 wins from both states (s0 to h, s1 to t). Only 2 strategies are uniform (always h, always t), and each of them wins from exactly 1 state. With perfect information the agent can win; with imperfect information no admissible strategy wins from both states.",
      hint: "List the four strategies as pairs (action at s0, action at s1): hh, ht, th, tt.",
      conceptsExplored: ["logic-imperfect-information-as-hyperproperty","logic-dynamic-epistemic-logic","logic-strategic-ability-dynamic-action-grants"],
    },
    {
      instruction:
        "Record each play of the coin game as a trace (state, observation, action), with the observation written as a blank '_' in both states. Write the trace set produced by the winning strategy ht and by the uniform strategy hh. State uniformity as a condition on pairs of traces and test both sets.",
      expectedOutcome:
        "Strategy ht produces {(s0,_,h), (s1,_,t)}; strategy hh produces {(s0,_,h), (s1,_,h)}. Uniformity reads: any two traces with equal observations have equal actions. The single pair of distinct traces of ht has equal observations and different actions, so ht fails; the pair of hh passes. The condition has the same shape as noninterference in step 2, with the observation in the role of l and the action in the role of o: imperfect information is a hyperproperty.",
      hint: "Each individual trace of ht is a perfectly good play; only the comparison of the two exposes the problem.",
      conceptsExplored: ["logic-imperfect-information-as-hyperproperty","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Self-composition: run two copies of program B from step 2 side by side, so one run of the product is an ordered pair of runs of B. Count the product runs, restate noninterference as a property of a single product run, and count the product runs that violate it.",
      expectedOutcome:
        "B has 4 traces, so the product has 4 x 4 = 16 runs. Noninterference becomes: in this run, if l1 = l2 then o1 = o2, a property of one run of the product. For each value of l there are 2 ordered pairs of distinct traces sharing it and both disagree on o, so 4 of the 16 product runs violate the property and the other 12 satisfy it.",
      hint: "The 4 pairs of a trace with itself always pass, and the 8 pairs with different l pass because the premise l1 = l2 is false.",
      conceptsExplored: ["logic-imperfect-information-as-hyperproperty","logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Read the result of arXiv 2510.03952: strategy logic with imperfect information and Hyper Strategy Logic, restricted to formulas where no state formulas are nested within path formulas, can each encode instances of the other. Match each direction of the encoding to the step of this session that shows its underlying observation in miniature.",
      expectedOutcome:
        "From imperfect information to hyperproperties, the paper builds on the well-known observation that imperfect information is a hyperproperty, which step 4 showed for the coin game. From hyperproperties to imperfect information, the paper constructs a self-composition of multi-agent systems and shows how to simulate hyperproperties using imperfect information; step 5 showed what a self-composition is on one small program. The equivalence is stated only for the restricted formulas.",
      hint: "The abstract names one idea per direction; look for 'well-known observation' and 'self-composition'.",
      conceptsExplored: ["logic-imperfect-information-as-hyperproperty"],
    },
  ],
};
