/**
 * Abstention Coverage Inseparability Tradeoff try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/abstention-coverage-inseparability-tradeoff
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const abstentionCoverageInseparabilityTradeoffSession: TrySessionDefinition = {
  id: "logic-abstention-coverage-inseparability-tradeoff-first-steps",
  title: "Abstention, Coverage and Inseparable Sets",
  description:
    "Starting from a ten-query toy, build the separator that any non-hallucinating answerer induces, prove the classic computably enumerable pair inseparable by diagonalization, and see why a total computable abstainer that never hallucinates must leave infinitely many queries of each set unanswered.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with a finite toy. Queries are 1 to 10, the Yes-set is A = {2, 4, 6} and the No-set is B = {1, 3, 5}; outside A and B no answer is right or wrong. A system answers Yes on {2, 4, 6, 8}, No on {1, 3} and abstains on {5, 7, 9, 10}. List its hallucinations on A and B, its coverage of A union B, and the set C of queries it answers Yes.",
      expectedOutcome:
        "There are no hallucinations: every definite answer on A union B is correct, and the Yes on 8 falls outside both sets. It answers 5 of the 6 queries in A union B, abstaining only on 5, so its coverage is 5/6. C = {2, 4, 6, 8} contains all of A and none of B, so C is a separator of A from B. The system that abstains on all ten queries also never hallucinates, but its coverage is 0/6.",
      hint: "A hallucination is a wrong definite answer: Yes on a member of B or No on a member of A. An abstention is never wrong, and it never counts as coverage.",
      conceptsExplored: ["logic-abstention-coverage-inseparability-tradeoff"],
    },
    {
      instruction:
        "With the same system, form D, the set of queries on which it does not answer No. Does D contain A, and does it miss B? Explain what the abstention on 5 has to do with the answer.",
      expectedOutcome:
        "D = {2, 4, 5, 6, 7, 8, 9, 10}. It contains A but also 5, a member of B, so D is not a separator. Had the system answered No on every member of B, D would have missed B and been a second separator. A system that never hallucinates turns full coverage of A into one separator (its Yes-set) and full coverage of B into another (its not-No set).",
      hint: "On A a non-hallucinating system says Yes or abstains, never No, so D always contains A. D can fail only by containing a member of B on which the system abstained.",
      conceptsExplored: ["logic-abstention-coverage-inseparability-tradeoff"],
    },
    {
      instruction:
        "Meet the classic inseparable pair. Fix an enumeration of programs; let A be the indices e such that program e, run on input e, halts with output 0, and B the indices where it halts with output 1. Suppose a decidable set C contains A and misses B, and let program k compute its indicator, outputting 1 on members of C and 0 otherwise. Ask whether k is in C and work through both cases.",
      expectedOutcome:
        "If k is in C, program k on input k outputs 1, so k is in B, yet C misses B: contradiction. If k is not in C, program k on input k outputs 0, so k is in A, yet C contains A: contradiction. So no decidable separator exists and A and B are computably inseparable, although both are computably enumerable, since running program e on e and waiting lists their members.",
      hint: "Program k is total because C is decidable, so running k on its own index always halts with 0 or 1, which puts k into A or into B.",
      conceptsExplored: ["logic-abstention-coverage-inseparability-tradeoff"],
    },
    {
      instruction:
        "Consider the system that, on query e, runs program e on input e and answers Yes if the output is 0 and No if it is 1. It never hallucinates and answers every member of A and of B. Why does this not contradict step 3? Then use step 3 to decide whether A itself is decidable.",
      expectedOutcome:
        "The system is not total: when program e never halts it never responds, which is neither an answer nor an abstention. Its Yes-set is A, which contains A and misses B, so A would be a separator if it were decidable; step 3 forbids that, so A is computably enumerable but not decidable. An abstention counts only when it is given in finite time, so the argument concerns total systems.",
      hint: "The separator argument needs the set of Yes answers to be decidable, which is automatic only when the system halts on every query.",
      conceptsExplored: ["logic-abstention-coverage-inseparability-tradeoff","logic-decidable-first-order-fragments"],
    },
    {
      instruction:
        "Take any total computable system that never hallucinates on the step-3 pair. Show that it cannot answer every member of A. Then strengthen this: suppose it abstains on only a finite set F of members of A, and check whether its Yes-set C together with F is a decidable separator.",
      expectedOutcome:
        "If it answered Yes on all of A, its Yes-set C would be decidable, contain A and miss B, a separator that step 3 rules out. If it abstained only on a finite set F of members of A, the union of C and F would still be decidable, because adding finitely many points keeps a set decidable, and would contain A and miss B, again a separator. So it abstains on infinitely many members of A, and by the step-2 construction on infinitely many members of B as well.",
      hint: "F consists of members of A, so it adds nothing from B. A decision procedure for the union checks the finite list F first and otherwise runs the system.",
      conceptsExplored: ["logic-abstention-coverage-inseparability-tradeoff"],
    },
    {
      instruction:
        "Climb the arithmetical hierarchy. A system that may consult an oracle for the halting problem decides more: the sets decidable from that oracle are the Δ_2^0 sets. Take the classical existence theorem of Δ_n^0-inseparable pairs of Σ_n^0-sets, which the cited note uses, and say what it implies for a total system whose Yes-set is Δ_n^0.",
      expectedOutcome:
        "For each n some pair of disjoint Σ_n^0 sets has no Δ_n^0 separator, and the step-3 pair is the case n = 1. A system whose Yes-set is Δ_n^0, such as one with a halting oracle when n = 2, cannot answer Yes on all of that A and No on all of that B without inducing a forbidden separator, so more power moves the obstruction up a level without removing it. Takuma Imamura (arXiv 2604.28067, 2026) uses exactly this combination to obtain a computability-theoretic trade-off between avoiding hallucination by abstention and maintaining a large domain of guaranteed coverage.",
      hint: "The Δ_1^0 sets are the decidable sets and the Σ_1^0 sets are the computably enumerable ones, so n = 1 is the classic pair of step 3.",
      conceptsExplored: ["logic-abstention-coverage-inseparability-tradeoff"],
    },
  ],
};
