/**
 * Primitive Recursion Time Bound Characterization try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/logic/try-sessions/primitive-recursion-time-bound-characterization
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const primitiveRecursionTimeBoundCharacterizationSession: TrySessionDefinition = {
  id: "logic-primitive-recursion-time-bound-characterization-first-steps",
  title: "Primitive Recursion and the Clock: Bounding Time to Bound Definability",
  description:
    "Build functions with the primitive recursion scheme, meet one computable function the scheme cannot reach, and see how a running-time bound decides which side a Turing computable function falls on.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Define addition from successor S by primitive recursion: add(x, 0) = x, add(x, y+1) = S(add(x, y)). Unfold add(3, 2) fully. Then define mul(x, 0) = 0, mul(x, y+1) = add(mul(x, y), x) and exp(x, 0) = 1, exp(x, y+1) = mul(exp(x, y), x), and evaluate mul(3, 4) and exp(2, 5).",
      expectedOutcome:
        "add(3, 2) = S(add(3, 1)) = S(S(add(3, 0))) = S(S(3)) = 5, using 2 recursion steps. mul(3, 4) = 12 and exp(2, 5) = 32. Each function is built from the previous one by a single use of the scheme, and each recursion runs exactly y times, a count known before it starts.",
      hint: "Read the scheme as a for loop that runs y times and carries one accumulated value.",
      conceptsExplored: ["logic-primitive-recursion-time-bound-characterization","log-formal-proof-systems"],
    },
    {
      instruction:
        "Iterate once more: tower(0) = 1, tower(n+1) = exp(2, tower(n)). Compute tower(n) for n = 0, 1, 2, 3, 4 and say whether tower is primitive recursive.",
      expectedOutcome:
        "The values are 1, 2, 4, 16, 65536. tower is primitive recursive, since it is one more application of the scheme to exp. Primitive recursive functions can grow extremely fast; the class is not a class of feasible functions.",
      hint: "tower(4) = 2^16.",
      conceptsExplored: ["logic-primitive-recursion-time-bound-characterization"],
    },
    {
      instruction:
        "The Ackermann function is A(0, n) = n + 1, A(m+1, 0) = A(m, 1), A(m+1, n+1) = A(m, A(m+1, n)). Using the closed forms A(1, n) = n + 2, A(2, n) = 2n + 3 and A(3, n) = 2^(n+3) - 3, compute A(2, 3), A(3, 3), A(4, 0) and A(4, 1).",
      expectedOutcome:
        "A(2, 3) = 9, A(3, 3) = 61, A(4, 0) = A(3, 1) = 13 and A(4, 1) = A(3, 13) = 2^16 - 3 = 65533. Each row m is primitive recursive, but the function of both arguments grows faster than every primitive recursive function, so it is computable and not primitive recursive. Its recursion is on a pair, with no count fixed in advance.",
      hint: "A(4, 0) uses the second clause; A(4, 1) uses the third clause with the value of A(4, 0).",
      conceptsExplored: ["logic-primitive-recursion-time-bound-characterization"],
    },
    {
      instruction:
        "Take a Turing machine and code each configuration (state, head position, tape) as a number. Let step(c) give the next configuration, with step(c) = c once the machine has halted. Define run(c, 0) = c, run(c, t+1) = step(run(c, t)). If the machine halts within g(x) = x^2 + 1 steps on input x, how many steps must run be given for x = 7, and what happens if the machine in fact halts after 20?",
      expectedOutcome:
        "The budget is 7^2 + 1 = 50 steps. If the machine halts after 20, the remaining 30 applications of step leave the halted configuration unchanged, so run(init(7), 50) still holds the answer. Because step, init, g and the output decoder are primitive recursive and run is one use of the scheme, the computed function is primitive recursive.",
      hint: "Over-running a halted machine is harmless, which is why an upper bound on time is enough and the exact time is not needed.",
      conceptsExplored: ["logic-primitive-recursion-time-bound-characterization","logic-type-system-polynomial-time-characterization"],
    },
    {
      instruction:
        "Apply the clock to satisfiability. For the formula (p or q) and (not p or q) and (not q or r), list the truth table and count satisfying rows. Then give the number of rows a brute-force check needs for n = 3 and n = 20 variables, and say why that count is a primitive recursive bound.",
      expectedOutcome:
        "The table has 2^3 = 8 rows and exactly 2 satisfy the formula: q and r true with p either way. So the satisfiability function returns 1 on the code of this formula. Brute force checks 8 rows for n = 3 and 2^20 = 1048576 rows for n = 20; 2^n is exp(2, n) from step 1, so the running time is bounded by a primitive recursive function and the function is primitive recursive, though not thereby feasible.",
      hint: "If q is false the first two clauses demand both p and not p; so q must be true, and then the third clause forces r.",
      conceptsExplored: ["logic-primitive-recursion-time-bound-characterization","log-propositional-logic"],
    },
    {
      instruction:
        "Use the theorem in the other direction on the Ackermann function of step 3, then read the abstract of arXiv 2510.18283 and list what it contributes.",
      expectedOutcome:
        "Since Ackermann is Turing computable and not primitive recursive, the theorem implies that no Turing machine computing it has running time bounded by a primitive recursive function. The paper provides a new and more direct proof of the if-and-only-if, plus detailed proofs that the Satisfiability Problem, properly construed as a function of natural numbers, is primitive recursive and that all the problems in NP are similarly primitive recursive; it describes these two consequences as well-known in some circles but apparently never published.",
      hint: "The if-and-only-if gives two tools: bound the time to prove a function primitive recursive, or prove it is not primitive recursive to rule out any such bound.",
      conceptsExplored: ["logic-primitive-recursion-time-bound-characterization","logic-descriptive-complexity"],
    },
  ],
};
