/**
 * Universal Total Language Recognizability Limit try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/universal-total-language-recognizability-limit
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const universalTotalLanguageRecognizabilityLimitSession: TrySessionDefinition = {
  id: "logic-universal-total-language-recognizability-limit-first-steps",
  title: "Why Universal Languages of Total Objects Cannot Recognize Their Programs",
  description:
    "Run the diagonal argument on a small list, see why total meanings plus universality defeat every recognizer while partial meanings escape, and place quantum circuit description languages in the resulting trade-off.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take three total functions on the natural numbers: f0(n) = n + 1, f1(n) = 2n and f2(n) = n^2. Define the diagonal d(n) = f_n(n) + 1 for n = 0, 1, 2, compute d(0), d(1) and d(2), and compare each d(i) with f_i(i).",
      expectedOutcome:
        "d(0) = f0(0) + 1 = 2, d(1) = f1(1) + 1 = 3 and d(2) = f2(2) + 1 = 5, while f0(0) = 1, f1(1) = 2 and f2(2) = 4. So d differs from f_i at input i for every i, and d is none of the three listed functions.",
      hint: "The diagonal changes each listed function at one input, its own index, which is enough to make it different from all of them at once.",
      conceptsExplored: ["logic-universal-total-language-recognizability-limit","logic-primitive-recursion-time-bound-characterization"],
    },
    {
      instruction:
        "Suppose a language L in which every valid program denotes a total function on the natural numbers, whose valid programs can be listed by some procedure as p0, p1, p2, ... and run by one interpreter, and which has a program for every total computable function. Define g(n) = [[p_n]](n) + 1. Argue that g is total and computable, then ask which p_k computes g.",
      expectedOutcome:
        "g is computable because the listing procedure finds p_n and the interpreter runs it on n, a run that always halts because [[p_n]] is total, and g is total for the same reason. Universality gives some k with [[p_k]] = g, but then g(k) = [[p_k]](k) + 1 = g(k) + 1, which is impossible. No language whose programs are run by an interpreter has all three properties at once: total meanings, universality and a semi-decidable set of valid programs.",
      hint: "Every assumption has a job: listing and the interpreter make g computable, totality makes every run halt so that g is total, and universality puts g in the list. Without an interpreter the argument fails: if string n names the n-th function of a non-computable enumeration of the total computable functions, every string is valid.",
      conceptsExplored: ["logic-universal-total-language-recognizability-limit"],
    },
    {
      instruction:
        "Repeat the argument for a classical language whose programs q0, q1, q2, ... denote partial recursive functions, so a program may loop forever on some inputs. Let h(n) = [[q_n]](n) + 1 when [[q_n]](n) halts, and undefined otherwise. Suppose h = [[q_k]] and evaluate h(k).",
      expectedOutcome:
        "h(k) = [[q_k]](k) + 1 is contradictory only if [[q_k]](k) halts. If q_k diverges on input k, both sides are undefined and nothing breaks. The diagonal now proves only that q_k loops on its own index, so a language of partial functions can be universal and still have a recognizable set of valid programs.",
      hint: "Divergence is the escape hatch: a defined value cannot equal itself plus one, but when q_k diverges on k both sides are undefined and no equation is violated.",
      conceptsExplored: ["logic-universal-total-language-recognizability-limit"],
    },
    {
      instruction:
        "Explain why a successful compilation is enough to place a C program in the set of valid programs. Then ask what a witness of validity would have to establish for a language whose valid programs must compute total functions.",
      expectedOutcome:
        "For C, a program the compiler accepts denotes some partial function, so a compiler run that ends in success is a finite witness, and the set of strings with such a witness is semi-decidable by definition. For total semantics a witness would have to certify halting on every one of infinitely many inputs, and the set of programs that compute total functions is not recursively enumerable, so no finite check of this kind exists in general.",
      hint: "A semi-decidable set is exactly a set whose members have finite, checkable certificates; ask whether totality has one.",
      conceptsExplored: ["logic-universal-total-language-recognizability-limit"],
    },
    {
      instruction:
        "Build a table with columns \"meanings total?\", \"describes every computable object of its kind?\" and \"valid set semi-decidable?\", where the kind is total computable functions for rows (a) and (c) and partial recursive functions for row (b). In every row the programs are run by one interpreter. Rows: (a) primitive recursive programs, (b) programs for all partial recursive functions, (c) a language with only total meanings and a program for every total computable function.",
      expectedOutcome:
        "(a) total yes, describes every total computable function no, because Ackermann's function is total and computable but not primitive recursive, semi-decidable yes, because the syntax can be checked; (b) total no, describes every partial recursive function yes, semi-decidable yes; (c) total yes, describes every total computable function yes, semi-decidable no, by step 2. Only the row combining total meanings with universality loses recognizability.",
      hint: "Each row gives up at most one of the three properties; step 2 says one of them must go.",
      conceptsExplored: ["logic-universal-total-language-recognizability-limit","logic-primitive-recursion-time-bound-characterization","logic-type-system-polynomial-time-characterization"],
    },
    {
      instruction:
        "Place quantum circuit description languages beside the table using Böck, Boche and Fitzek (arXiv 2607.16436): a QCDL's semantically meaningful programs correspond to computable unitary matrices, and a semantically universal QCDL describes all of them. Which row's position does it share, and what follows for a compiler?",
      expectedOutcome:
        "A universal QCDL sits in the same position as row (c), with total meanings and universality, although its objects are unitary operators rather than functions on the naturals. The paper shows that any semantically universal QCDL cannot have a semi-decidable set of semantically meaningful descriptions, so no such language admits a compiler that reliably recognizes all valid program descriptions, and it locates the difference in the semantic domains: classical languages describe partial recursive functions, whereas QCDLs describe total unitary operators.",
      hint: "Step 2 is the classical template for limits of this shape; the paper states its theorem for computable unitary matrices, so cite its result rather than assuming its proof repeats step 2.",
      conceptsExplored: ["logic-universal-total-language-recognizability-limit","logic-quantum-logic-lambda-calculus"],
    },
  ],
};
