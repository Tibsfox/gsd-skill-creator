/**
 * Type System Polynomial Time Characterization try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/logic/try-sessions/type-system-polynomial-time-characterization
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const typeSystemPolynomialTimeCharacterizationSession: TrySessionDefinition = {
  id: "logic-type-system-polynomial-time-characterization-first-steps",
  title: "Polynomial Time by Typing: Blocking Repeated Squaring",
  description:
    "Work from a loop program that explodes to a typing rule that forbids it, then see why soundness and completeness together capture polynomial time and what the cited language adds.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Run this loop by hand: x := 2; repeat n times { x := x * x }. Tabulate x and its length in bits for n = 0, 1, 2, 3, 4, 5.",
      expectedOutcome:
        "x is 2, 4, 16, 256, 65536, 4294967296, that is 2^(2^n), and the bit lengths are 2, 3, 5, 9, 17, 33, that is 2^n + 1. The length roughly doubles each round, so even writing the result takes time exponential in n: n loop rounds do not give polynomial time.",
      hint: "Squaring doubles the exponent: (2^k)^2 = 2^(2k). A number 2^k needs k + 1 bits.",
      conceptsExplored: ["logic-type-system-polynomial-time-characterization"],
    },
    {
      instruction:
        "Now restrict the language: a loop bound must be an input that is never assigned, and inside loops a variable may only grow by one bit per assignment (append a 0 or 1). Count how often the innermost body runs for loops nested to depth 2 and depth 3 on an input of length n = 10, and bound the growth of a variable assigned once in the body of a depth-2 nest.",
      expectedOutcome:
        "The body runs 10^2 = 100 times at depth 2 and 10^3 = 1000 times at depth 3; in general n^d times at depth d. The variable gains one bit per body execution, so after the depth-2 nest it is at most 100 bits longer. Both steps and sizes are polynomial in n: the restriction is sound for polynomial time.",
      hint: "Soundness is an induction on program structure: a fixed nesting depth d gives a fixed exponent d.",
      conceptsExplored: ["logic-type-system-polynomial-time-characterization"],
    },
    {
      instruction:
        "State the restriction as two tiers. A normal variable may bound a loop; a safe variable may be assigned inside a loop. The one rule: no value may flow from a safe variable to a normal one. In a language whose only primitives are appending a bit, testing a bit, conditionals and bounded loops, squaring x must loop over the bits of x. Type-check the program of step 1, then type-check y := 1; repeat n times { y := y with a 0 appended } and evaluate it for n = 10.",
      expectedOutcome:
        "The squaring program is rejected: x is assigned in the loop, so it is safe, but computing x * x needs x as a loop bound, so it would have to be normal. The second program is accepted, with n normal and y safe; for n = 10 it yields 1 followed by ten 0s, which is 2^10 = 1024 in 11 bits, a length of n + 1.",
      hint: "This is the idea behind Bellantoni and Cook's safe recursion: a value produced by a recursion may not drive another recursion.",
      conceptsExplored: ["logic-type-system-polynomial-time-characterization","logic-guarded-recursion"],
    },
    {
      instruction:
        "For completeness, take any Turing machine that halts within p(n) = n^2 + 3 steps on inputs of length n. Compute its step budget for n = 4 and n = 10, and sketch a program in the tiered style that simulates it. Allow one more primitive on safe variables, dropping the last bit, which never lengthens a value.",
      expectedOutcome:
        "The budget is 19 steps for n = 4 and 103 steps for n = 10. The simulating program uses a depth-2 loop on the input plus 3 extra rounds as a clock, and each round applies one machine step, which changes only a bounded part of the configuration: with the tape held as two stacks of bits around the head, a step tests, drops and appends a bounded number of end bits. A machine with bound n^k needs nesting depth k, so every polynomial-time problem gets a program.",
      hint: "The clock comes from the input alone, so it is normal; the machine configuration is updated in the loop, so it is safe.",
      conceptsExplored: ["logic-type-system-polynomial-time-characterization","logic-primitive-recursion-time-bound-characterization"],
    },
    {
      instruction:
        "Ask whether a type checker could accept exactly the programs that run in polynomial time. Use the fact that it is undecidable whether an arbitrary program runs in polynomial time, and that type checking is a decidable procedure.",
      expectedOutcome:
        "It cannot: a decidable checker that accepted exactly the polynomial-time programs would decide an undecidable property. So completeness must be read extensionally: every polynomial-time problem has at least one accepted program, while some polynomial-time programs, such as one that holds the squaring loop inside a branch that never executes, may be rejected.",
      hint: "Compare the two halves of the equivalence: one quantifies over all definable programs, the other over all problems.",
      conceptsExplored: ["logic-type-system-polynomial-time-characterization","logic-descriptive-complexity"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2507.19176 and match its two-part equivalence property to steps 2 and 4. Note what the paper claims beyond the equivalence.",
      expectedOutcome:
        "The first half, all definable programs are guaranteed to run in polynomial time, is soundness as in step 2; the second half, all problems solvable in polynomial time can be solved by some programs of the language, is completeness as in step 4. The paper's language is imperative, its design is grounded in a static type system, the authors call the proof of the equivalence theorem non-trivial, and an interpreter has been implemented.",
      hint: "The abstract does not describe the typing rules; the tiers used in this session are a textbook illustration, not the paper's system.",
      conceptsExplored: ["logic-type-system-polynomial-time-characterization","logic-descriptive-complexity"],
    },
  ],
};
