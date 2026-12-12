/**
 * Epistemic Transfer Tool-Removal Estimands try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/epistemic-transfer-tool-removal-estimands
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const epistemicTransferToolRemovalEstimandsSession: TrySessionDefinition = {
  id: "data-science-epistemic-transfer-tool-removal-estimands-first-steps",
  title: "Two Questions About an Assistive Tool: What It Adds Now and What It Leaves Behind",
  description:
    "Compute a transfer contrast and a removal contrast from a small randomized study, put intervals on them, and see why only the pair, read against a stated comparator, can say what assistance does to later independent judgment.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Two randomized practice arms take a delayed test on 20 novel, held-out claims under the same access regime (no tool available). Arm A practised with the tool and averages 14 of 20 correct; arm N had no additional practice and averages 13 of 20. Compute the transfer contrast as the difference in delayed accuracy, A minus N, and say what it compares.",
      expectedOutcome:
        "14/20 = 0.70 and 13/20 = 0.65, so the transfer contrast is +0.05, five percentage points. It compares practice conditions on delayed performance with novel items, and its meaning is relative to the comparator arm N: against a different comparator the same arm A could show a different contrast.",
      hint: "Held-out claims matter: items seen in practice would let memory of specific answers pass for transferable skill.",
      conceptsExplored: ["data-science-epistemic-transfer-tool-removal-estimands","data-science-target-trial-estimand-specification"],
    },
    {
      instruction:
        "Right after practice, arm A answers one block of fresh claims with the tool and one without it, scoring 0.85 with and 0.68 without. Compute the removal contrast, with minus without. Is it the amount of skill arm A lost by practising with the tool?",
      expectedOutcome:
        "0.85 - 0.68 = 0.17, seventeen percentage points. It is not lost skill: it measures what having the tool available adds right now. A loss of skill would show up as lower unassisted performance after assisted practice than after a comparator practice condition, which is a comparison across arms, not within one.",
      hint: "Ask what the contrast would be for someone who never used the tool before: it could be just as large.",
      conceptsExplored: ["data-science-epistemic-transfer-tool-removal-estimands"],
    },
    {
      instruction:
        "Arm N runs the same two blocks and scores 0.84 with the tool and 0.66 without. Compute its removal contrast and compare both arms. Also compare the two arms on unassisted immediate accuracy. What does a large removal contrast in both arms say about dependence?",
      expectedOutcome:
        "Arm N: 0.84 - 0.66 = 0.18, almost the same as arm A's 0.17, so the removal contrast reflects the tool's current value, not something assisted practice created. Unassisted, arm A scores 0.68 against arm N's 0.66, so there is no sign here that assisted practice reduced independent ability: a large removal contrast coexists with a small positive transfer contrast.",
      hint: "Write the two arms as a 2 by 2 table (arm by tool access) and read the rows and the columns separately: one direction compares practice arms, the other is availability.",
      conceptsExplored: ["data-science-epistemic-transfer-tool-removal-estimands","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Put uncertainty on the transfer contrast. Participant-level delayed accuracy has standard deviation 0.15 in each arm and each arm has 50 participants. Compute the standard error of the difference in means and a 95% interval around +0.05. The contrast is not significant: does that show assisted practice left no lasting benefit?",
      expectedOutcome:
        "SE = sqrt(0.15^2/50 + 0.15^2/50) = sqrt(0.0009) = 0.03, so the interval is 0.05 +/- 1.96 x 0.03 = (-0.0088, 0.1088). It includes 0, but it also includes gains of about 11 points. Failing to reject no transfer is not evidence of no transfer; with an equivalence margin of +/-0.05 the interval is not inside the margin, so the honest verdict is unresolved.",
      hint: "Equivalence needs a margin fixed before the data and an interval that lies wholly inside it; a p-value above 0.05 delivers neither.",
      conceptsExplored: ["data-science-epistemic-transfer-tool-removal-estimands","data-hypothesis-testing","data-confidence-intervals"],
    },
    {
      instruction:
        "Repeat with 200 participants per arm, same standard deviation and same +0.05 difference. Then use a simple illustrative rule of your own: interval wholly above 0 means gain, wholly below 0 means penalty, wholly inside +/-0.05 means equivalence, anything else unresolved. Which verdict do you reach, and what is it relative to?",
      expectedOutcome:
        "SE = sqrt(0.045/200) = sqrt(0.000225) = 0.015, interval 0.05 +/- 0.0294 = (0.0206, 0.0794). It lies wholly above 0, so the rule says gain: a relative capability gain over the no-additional-practice comparator, not over every possible way of practising. The removal contrast is still needed alongside it, because it says how much of present performance depends on the tool being there.",
      hint: "This rule is a simplified teaching device, not a published decision table; a full reading uses ETE and TRC together against a stated comparator.",
      conceptsExplored: ["data-science-epistemic-transfer-tool-removal-estimands","data-confidence-intervals"],
    },
    {
      instruction:
        "Suppose every participant took the assisted block first and the unassisted block second, on claims drawn from the same pool. Explain how this ordering could distort the removal contrast, and how the design should change. Then connect to the cited paper (arXiv 2608.08882, 2026).",
      expectedOutcome:
        "With a fixed order the unassisted block follows a block where the tool supplied evidence, so learning from that block (or fatigue) is mixed into the with-versus-without gap; counterbalancing order and using separate held-out claims removes the confound. The paper reports that an uncertain delayed interface contrast and an ordered assisted-unassisted probe cannot establish a clean transfer profile, and its protocol includes answer-first and evidence-first interfaces, active practice, a no-additional-practice comparator and held-out claims, and specifies how to account for learning opportunities introduced by assessment and to handle attrition and uncertainty.",
      hint: "The paper's closing demand: when independent judgment matters, evaluate both what assistance contributes now and what prior use changes later.",
      conceptsExplored: ["data-science-epistemic-transfer-tool-removal-estimands","data-science-target-trial-estimand-specification"],
    },
  ],
};
