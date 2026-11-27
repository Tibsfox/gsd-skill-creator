/**
 * Algorithmic Information Conservation try-session (July-2026 arXiv).
 *
 * @module departments/logic/try-sessions/algorithmic-information-conservation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const algorithmicInformationConservationSession: TrySessionDefinition = {
  id: "logic-algorithmic-information-conservation-first-steps",
  title: "Algorithmic Information: What Computation Cannot Create",
  description:
    "Count programs to see why most strings are incompressible, bound the complexity of processed strings, and estimate the information two individual strings share. The last step connects these finite-string facts to the conservation inequalities and independence postulate of the cited paper.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Compare two strings of 1000 bits: x is the pattern 01 written 500 times, and r is the record of 1000 fair coin flips. Describe x by a program of the form print 01 N times, and count the bits needed to write N = 500 in binary. Then look for a comparably short description of r.",
      expectedOutcome:
        "Writing 500 in binary takes 9 bits, because 2^8 = 256 is below 500 and 2^9 = 512 is above it. So K(x) is at most 9 bits plus a fixed constant for the print-and-repeat instruction, far below 1000. For r you find no pattern to exploit: the obvious program quotes all 1000 bits, so K(r) is at most 1000 plus a constant, and nothing suggests a much shorter one.",
      hint: "K(x) is the length of the shortest program that prints x on a fixed universal machine. Any particular program that prints x gives an upper bound.",
      conceptsExplored: ["logic-algorithmic-information-conservation"],
    },
    {
      instruction:
        "Run the counting argument on strings of 10 bits. Count the binary programs shorter than 10 bits, that is of lengths 0 through 9, and compare with the number of 10-bit strings. Then count the programs of length at most 6 and bound the fraction of 10-bit strings that can be compressed by 4 or more bits.",
      expectedOutcome:
        "There are 1 + 2 + 4 + ... + 512 = 1023 programs shorter than 10 bits and 1024 strings of 10 bits, so at least one 10-bit string has no description shorter than itself. There are 127 programs of length at most 6, so at most 127 of the 1024 strings, about 12.4 percent and under one eighth, can be compressed by 4 or more bits. Most strings are close to incompressible; these are the algorithmically random ones.",
      hint: "The number of binary strings of length below n is 2^n - 1, and each program prints at most one string.",
      conceptsExplored: ["logic-algorithmic-information-conservation"],
    },
    {
      instruction:
        "Check that the choice of programming language barely matters. Suppose language A has an interpreter written in language B that is 5000 bits long. Bound the complexity of a string measured in B by its complexity measured in A, and say how large the difference is relative to a string whose complexity in A is 1,000,000 bits.",
      expectedOutcome:
        "A program in B can consist of the interpreter followed by the shortest A-program, so the complexity in B is at most the complexity in A plus 5000 bits, for every string. For the given string that is at most 1,005,000 bits, a difference of 0.5 percent. This is the invariance theorem: changing the universal machine shifts K by at most an additive constant that does not depend on the string.",
      hint: "The 5000 bits are paid once, whatever the string is. The same argument with an interpreter for B written in A bounds the difference in the other direction.",
      conceptsExplored: ["logic-algorithmic-information-conservation"],
    },
    {
      instruction:
        "Apply conservation to two computable maps. A deterministic generator G stretches a 128-bit seed s into an output of 1,000,000 bits; bound K(G(s)). A counter f returns the number of ones in a 1000-bit string, written in binary; bound K(f(r)).",
      expectedOutcome:
        "K(G(s)) is at most K(s) plus a constant for the program of G, so at most about 128 bits plus constants, however random the 1,000,000 output bits look. The count f(r) is a number from 0 to 1000, which fits in 10 bits because 2^10 = 1024, so K(f(r)) is at most 10 bits plus a constant. Both are instances of one rule: K(f(x)) is at most K(x) plus a constant depending only on f. A computable map can destroy information but cannot create it.",
      hint: "To print f(x), print x with its shortest program and then run f on the result. The extra cost is the fixed length of the program for f.",
      conceptsExplored: ["logic-algorithmic-information-conservation"],
    },
    {
      instruction:
        "Measure shared information between individual strings with I(x:y) = K(x) + K(y) - K(x,y), where K(x,y) is the complexity of the pair. Let r and t be independent records of 1000 coin flips, treat the complexity of a typical coin-flip string as its length and ignore small error terms. Estimate I(r:y) for (a) y = r, (b) y = t, and (c) y = the first 400 bits of r followed by the last 600 bits of t.",
      expectedOutcome:
        "(a) The pair (r, r) costs about 1000 bits, so I is about 1000 + 1000 - 1000 = 1000. (b) The pair (r, t) costs about 2000 bits, so I is about 1000 + 1000 - 2000 = 0. (c) y costs about 1000 bits and the pair (r, y) costs about 1000 for r plus 600 for the bits taken from t, 1600 in all, so I is about 1000 + 1000 - 1600 = 400. The measure counts the 400 shared bits, and no probability distribution over r and y appears in the formula, unlike statistical measures of information.",
      hint: "Describe the pair as cheaply as you can: first one string, then only what is still missing from the other.",
      conceptsExplored: ["logic-algorithmic-information-conservation","math-information-geometry"],
    },
    {
      instruction:
        "Test conservation of shared information on case (c). Apply two computable maps to r: f1 keeps the first 400 bits and f2 keeps the last 600 bits. Estimate I(f1(r):y) and I(f2(r):y), and compare each with I(r:y) = 400.",
      expectedOutcome:
        "f1(r) costs about 400 bits and is already contained in y, so the pair costs about 1000 and I is about 400 + 1000 - 1000 = 400, unchanged. f2(r) costs about 600 bits and shares nothing with y, so the pair costs about 1600 and I is about 600 + 1000 - 1600 = 0, a loss of 400. Neither map raised the value above 400. This is conservation of information: for a computable f, I(f(x):y) is at most I(x:y), up to small error terms.",
      hint: "Processing r without looking at y can keep the shared bits or throw them away, but it has no way to manufacture new agreement with y.",
      conceptsExplored: ["logic-algorithmic-information-conservation"],
    },
    {
      instruction:
        "Connect to the cited paper. The quantities so far were defined for finite strings. State what the paper changes so that mutual information makes sense for individual infinite sequences, then state its independence postulate. As an example of a sequence specified by a mathematical property, use the one whose n-th bit records whether the n-th program halts.",
      expectedOutcome:
        "You state that the paper modifies the definition of randomness so that it satisfies strong invariance properties, the conservation inequalities, and that this allows definitions of concepts such as mutual information in individual infinite sequences. The postulate says that the objects a theory considers are independent of, meaning they have small mutual information with, any sequence specified by a mathematical property; the halting sequence is one such sequence. The abstract reports that probability theory, the theory of algorithms and intuitionistic logic are simplified substantially with this postulate.",
      hint: "Steps 4 and 6 are conservation statements for finite strings. The abstract says the modified definition of randomness satisfies strong invariance properties, and that this is what allows mutual information for infinite sequences.",
      conceptsExplored: ["logic-algorithmic-information-conservation"],
    },
  ],
};
