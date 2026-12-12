/**
 * Graded Modal Types with Erasure try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/logic/try-sessions/graded-modal-types-erasure
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const gradedModalTypesErasureSession: TrySessionDefinition = {
  id: "logic-graded-modal-types-erasure-first-steps",
  title: "Grading Variable Use and Erasing What Is Unused",
  description:
    "Build a three-grade usage semiring by hand, compute grades for small terms, and check on one example that deleting a grade-zero argument leaves a natural-number result unchanged. Then read the cited soundness theorem with its conditions.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take three grades: 0 (not used), 1 (used once), w (used many times). Define addition by 0 + g = g, 1 + 1 = w and w + g = w, and multiplication by 0 * g = 0, 1 * g = g and w * w = w, both commutative. Fill in the 3 x 3 table for each and count how often each grade appears.",
      expectedOutcome:
        "In the addition table 0 appears 1 time (0 + 0), 1 appears 2 times (0 + 1 and 1 + 0) and w appears 6 times. In the multiplication table 0 appears 5 times (every product with a 0 factor), 1 appears 1 time (1 * 1) and w appears 3 times (1 * w, w * 1, w * w). Each table has 9 entries.",
      hint: "Zero is neutral for addition and absorbing for multiplication; one is neutral for multiplication.",
      conceptsExplored: ["logic-graded-modal-types-erasure"],
    },
    {
      instruction:
        "Check one instance of distributivity, w * (1 + 1) against w * 1 + w * 1, and one more, 0 * (1 + w) against 0 * 1 + 0 * w. Then grade the variable x in three function bodies over the natural numbers: x, x + x, and the constant 5, adding one use per occurrence.",
      expectedOutcome:
        "w * (1 + 1) = w * w = w and w * 1 + w * 1 = w + w = w, so they agree; 0 * (1 + w) = 0 * w = 0 and 0 * 1 + 0 * w = 0 + 0 = 0, so they agree. In the body x the grade of x is 1; in x + x it is 1 + 1 = w; in the constant 5 it is 0.",
      hint: "Addition of grades follows the two sides of a binary operation: each side contributes its own count of x.",
      conceptsExplored: ["logic-graded-modal-types-erasure","logic-canonical-proof-nets-linear-logic"],
    },
    {
      instruction:
        "When a function that uses its parameter at grade p is applied to an argument in which y has grade q, the application uses y at grade p * q. Let double = (fun x. x + x) and five = (fun x. 5). Compute the grade of y in double y, in double (y + y), in five y and in five (y + y).",
      expectedOutcome:
        "double has p = w and five has p = 0. In double y the grade of y is w * 1 = w; in double (y + y) it is w * w = w; in five y it is 0 * 1 = 0; in five (y + y) it is 0 * w = 0. However often the argument mentions y, a function at grade 0 makes the whole application not use y.",
      hint: "Take p from step 2 (the grade of x in each body) and q by counting y in the argument.",
      conceptsExplored: ["logic-graded-modal-types-erasure","logic-canonical-proof-nets-linear-logic"],
    },
    {
      instruction:
        "Coarsen to an erasure modality with two grades, 0 (erasable) and w (not erasable), by sending the old grade 1 to w. Write the 2 x 2 addition and multiplication tables and count the entries of each grade.",
      expectedOutcome:
        "Addition: 0 + 0 = 0 and the other 3 entries are w. Multiplication: w * w = w and the other 3 entries are 0. These agree with the three-grade tables of step 1 once 1 is read as w: for example 1 + 1 = w becomes w + w = w, and 0 * 1 = 0 becomes 0 * w = 0.",
      hint: "The erasure modality forgets how many times and keeps only whether.",
      conceptsExplored: ["logic-graded-modal-types-erasure"],
    },
    {
      instruction:
        "Let f = (fun n. fun x. x + 1), with n taken at grade 0 and x at grade w. Evaluate f 1024 4. Then extract: delete the grade-0 parameter and its argument, giving (fun x. x + 1) 4, and evaluate again. Finally try to mark n as grade 0 in g = (fun n. n + 1) and say what goes wrong.",
      expectedOutcome:
        "f 1024 4 evaluates to 4 + 1 = 5, and the extracted program (fun x. x + 1) 4 also evaluates to 5: the natural-number value is the same before and after, and 1024 was never needed. In g the body uses n once, so its grade is not 0 and the marking is rejected; deleting it anyway would leave n + 1 with no n, while g 3 should give 4.",
      hint: "The grade check comes first; extraction is only applied to programs whose annotations were verified.",
      conceptsExplored: ["logic-graded-modal-types-erasure"],
    },
    {
      instruction:
        "Read the soundness statement of arXiv 2603.29716 and write down every qualifier: for which modalities, for programs of which type, and under which three conditions the result extends to open programs. Say which part your check in step 5 illustrates.",
      expectedOutcome:
        "Extraction is proved sound for a certain class of modalities, in the sense that programs of natural number type have the same value before and after extraction. For open programs it holds as long as all variables in the context are erasable, the context is consistent, and erased matches are not allowed for weak Sigma-types. Step 5 illustrates the closed case on one program of natural number type; the paper proves it in general under those qualifiers, in a theory fully formalized in Agda.",
      hint: "The abstract's last two sentences carry the theorem and the open-program conditions.",
      conceptsExplored: ["logic-graded-modal-types-erasure"],
    },
  ],
};
