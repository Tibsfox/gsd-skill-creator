/**
 * Formalization Proof Transfer Gap try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/formalization-proof-transfer-gap
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const formalizationProofTransferGapSession: TrySessionDefinition = {
  id: "logic-formalization-proof-transfer-gap-first-steps",
  title: "When the Verified Model Is Not the Program",
  description:
    "Prove a small fact about a model, watch it fail to transfer to fixed-width code, see how a weak theorem hides a discrepancy, and build the differential test that exposes both, then connect the exercise to Diffo's audit of public Lean formalizations.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "The original program computes square(x) = x*x in 8-bit unsigned arithmetic, so results wrap modulo 256; the model computes x*x over the natural numbers. The theorem 'square(x) >= x for every x' is proved about the model. A theorem transfers at an input when its statement holds of the original's outcome there. Check transfer at x = 3 and at x = 16.",
      expectedOutcome:
        "At x = 3 the original returns 9, and 9 >= 3, so the theorem transfers. At x = 16 the model returns 256 but the original returns 256 mod 256 = 0, and 0 >= 16 is false, so the theorem does not transfer there. The proof is valid, yet the program violates the proved statement.",
      hint: "The theorem is true of the model at every natural number; transfer is a separate question, asked input by input about the original.",
      conceptsExplored: ["logic-formalization-proof-transfer-gap","logic-ai-verified-proof"],
    },
    {
      instruction:
        "A binary search computes mid = (lo + hi) / 2. A model over unbounded integers proves lo <= mid <= hi whenever 0 <= lo <= hi. The original uses 32-bit two's-complement integers that wrap on overflow, as Java's int does. Compute mid in both for lo = 1,500,000,000 and hi = 2,000,000,000, then compute lo + (hi - lo) / 2 in 32 bits.",
      expectedOutcome:
        "The model gives mid = 1,750,000,000. In 32 bits lo + hi = 3,500,000,000 exceeds 2,147,483,647 and wraps to 3,500,000,000 - 4,294,967,296 = -794,967,296, so mid = -397,483,648, below lo: the proved bound fails to transfer. The rewritten form gives 1,500,000,000 + 250,000,000 = 1,750,000,000 in 32 bits, matching the model.",
      hint: "A model with unbounded integers is guaranteed to agree with the original on inputs where no intermediate value overflows; the rewritten form keeps every intermediate value between 0 and hi.",
      conceptsExplored: ["logic-formalization-proof-transfer-gap","logic-nonstandard-models-hoare-logic"],
    },
    {
      instruction:
        "Take a sorting routine whose only proved theorem is 'the output is sorted'. The model sorts correctly, but the original drops duplicate values. Run both on [3, 1, 3], check whether the theorem transfers, and then check the stronger statement 'the output is a sorted permutation of the input'.",
      expectedOutcome:
        "The model returns [1, 3, 3] and the original returns [1, 3]. The output [1, 3] is sorted, so the theorem transfers even though the outcomes differ: the discrepancy is invisible to it. The stronger statement fails on [1, 3], which is not a permutation of [3, 1, 3], so only a theorem that pins the outcome down closely enough rules this discrepancy out.",
      hint: "A transferred theorem shows that the original satisfies the statement, not that it agrees with the model; a weak specification leaves room for many wrong programs.",
      conceptsExplored: ["logic-formalization-proof-transfer-gap"],
    },
    {
      instruction:
        "Return to the 8-bit square. Run the original and the model on the shared inputs 0, 1, 2, 15, 16 and 255, list every input where their outcomes differ, and for each say whether the theorem 'square(x) >= x' transfers there.",
      expectedOutcome:
        "The original gives 0, 1, 4, 225, 0 and 1; the model gives 0, 1, 4, 225, 256 and 65,025. They differ at 16 and at 255, since 255 * 255 = 65,025 = 254 * 256 + 1. The theorem fails to transfer at both, because 0 >= 16 and 1 >= 255 are false.",
      hint: "Differential testing runs the original and an executable model on the same inputs and compares outcomes; each discrepancy is then classified against what was proved.",
      conceptsExplored: ["logic-formalization-proof-transfer-gap"],
    },
    {
      instruction:
        "A colleague's harness reports zero discrepancies between original and model on 10,000 random inputs. On inspection, both sides of its comparison call the model. Plant a known fault, a version of the original that differs from the model only at x = 16, run the harness on input 16, and say what a working harness must report and what this one reports.",
      expectedOutcome:
        "A working harness must report a discrepancy at x = 16. This one reports agreement, because it compares the model with itself, so its 10,000 agreements carry no evidence about the original: a harness has to be shown able to fail before its silence counts.",
      hint: "Agreement from a harness that never runs the original is silent agreement; checking the harness on a planted fault is the cheapest way to catch it.",
      conceptsExplored: ["logic-formalization-proof-transfer-gap"],
    },
    {
      instruction:
        "Connect the exercise to He, Zhao and Chen (arXiv 2612.15219, 2026). Their tool Diffo pairs every executable Lean definition, including every copy, with its counterpart, validates test harnesses against silent agreement, runs property-based differential testing and classifies discrepancies against proved theorems. Check the survey figure of 20 out of 279 against the stated 7.2%, and the split of 138 plus 10 errors against the stated 148.",
      expectedOutcome:
        "20 / 279 = 0.0717, which rounds to 7.2%: the share of 279 public Lean repositories formalizing software that run the original and an executable model on shared inputs. Across 34 public Lean models Diffo finds 148 distinct errors in 19 repositories, 138 in models and 10 across six originals, and 138 + 10 = 148; of 144 reported, maintainers have fixed 37 and confirmed six more so far.",
      hint: "The two previous steps are small versions of Diffo's differential testing and harness validation; without such evidence, 'verified in Lean' certifies the model, not the program.",
      conceptsExplored: ["logic-formalization-proof-transfer-gap","logic-ai-verified-proof"],
    },
  ],
};
