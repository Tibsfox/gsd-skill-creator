/**
 * Formalization Proof Transfer Gap -- logic concept (arXiv 18-month scan 3 2025-2026, Applied Logic wing).
 *
 * Source: arXiv:2612.15219 (2026).
 *
 * @module departments/logic/concepts/formalization-proof-transfer-gap
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 74 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const formalizationProofTransferGap: RosettaConcept = {
  id: "logic-formalization-proof-transfer-gap",
  name: "Formalization Proof Transfer Gap",
  domain: 'logic',
  description:
    "A formal verification of software often proves theorems about a model of the program written in a proof assistant, not about the program itself. The checker certifies that each theorem follows from the model's definitions, not that the model computes what the original does. A theorem about the model transfers to the original at an input if its statement holds of the original's outcome there, so a valid proof can coexist with bugs in the model, the original or both, as when a model over unbounded integers hides an overflow in fixed-width code. He, Zhao and Chen (arXiv 2612.15219, 2026) formulate this transfer problem, give three conditions under which proved theorems rule out a discrepancy, and derive five exhaustive, minimal reasons why proved theorems and a discrepancy can coexist (mechanized in Lean). Of 279 public Lean repositories that formalize software, only 20 (7.2%) run the original and an executable model on shared inputs; their auditor Diffo finds 148 distinct errors in 19 repositories across 34 public Lean models. Distinct from treating a Lean check as the step that certifies a proof, this concept requires separate evidence, such as differential testing, that the model's theorems hold of the program.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python makes a convenient differential harness: the hypothesis library generates shared inputs, calls the original function and an executable build of the model, for example a compiled Lean binary run through subprocess, and asserts equal outcomes. A failure shrinks to a minimal input, which is then checked against each proved theorem's statement. Running the harness once on a deliberately broken copy confirms that it can fail at all.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ originals often differ from mathematical models in fixed-width arithmetic: a Lean model over Int never overflows, while int32_t addition can. A differential test with RapidCheck or libFuzzer feeds boundary inputs such as INT32_MAX to the original and to an exported model, compares the results, and builds with -fsanitize=undefined so that a signed overflow, undefined behaviour in C++, is reported instead of hiding as agreement.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the original and the model can sit side by side as pure functions of the same type, and a property test in a test> watch generates inputs and asserts that they agree. Each definition is named by a hash of its content, so a harness that compares a function with a copy of itself is exposed when both sides carry the same hash, a cheap guard against tests that agree silently.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-ai-verified-proof",
      description: "AI-verified proof treats a Lean check as the step that certifies a proof; the transfer gap adds that a checked theorem about a program's model says nothing about the program itself until evidence, such as matching outcomes on shared inputs, shows that its statement holds of the program's outcomes.",
    },
    {
      type: "cross-reference",
      targetId: "logic-nonstandard-models-hoare-logic",
      description: "Hoare logic derives triples about a program from rules over its assertions; a triple proved about a formalized model of the code transfers to the running original at an input only when the original's outcome there satisfies the postcondition, which agreement with the model's outcome guarantees.",
    },
    {
      type: "analogy",
      targetId: "logic-local-completeness-abstract-interpretation",
      description: "Abstract interpretation is sound when its abstract results cover every concrete behaviour; proof transfer asks the analogous question of a formal model, whether what is proved of it holds of the original's concrete outcomes.",
    },
    {
      type: "cross-reference",
      targetId: "agent-artifact-source-origin-asymmetry",
      description: "Source-origin asymmetry finds that an LLM audits natural-language specifications reliably but misses faults living only in implementation behaviour; differential testing of model against original targets exactly such behaviour-level faults.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
