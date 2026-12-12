/**
 * Learner Confidence Axioms try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/learner-confidence-axioms
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const learnerConfidenceAxiomsSession: TrySessionDefinition = {
  id: "data-science-learner-confidence-axioms-first-steps",
  title: "Learning with Confidence: How Far to Move Is Not How Likely",
  description:
    "Use one scalar update rule to see a learning rate, a running mean and a Kalman gain as settings of the same dial, then separate that dial from probability and connect it to the cited axiomatization.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Your belief about a quantity is 10 and a report arrives saying 20. Use the illustrative rule new = old + c * (report - old), where c between 0 and 1 is your confidence in the report. Compute the new belief for c = 0, c = 0.5 and c = 1.",
      expectedOutcome:
        "c = 0 gives 10 (the report is ignored), c = 0.5 gives 15, c = 1 gives 20 (the report replaces the belief). The report and its content are identical in all three cases; only the trust placed in it differs. This linear rule is a classroom illustration, not the paper's construction.",
      hint: "Notice that nothing in the calculation asked how probable the value 20 was.",
      conceptsExplored: ["data-science-learner-confidence-axioms"],
    },
    {
      instruction:
        "Observe 4, then 8, then 9, starting with no prior belief, and use confidence c = 1/n for the n-th observation. Track the belief after each step and compare with the ordinary mean.",
      expectedOutcome:
        "After the first observation (c = 1) the belief is 4. After the second (c = 1/2): 4 + 0.5 * (8 - 4) = 6. After the third (c = 1/3): 6 + (9 - 6)/3 = 7, which equals (4 + 8 + 9)/3. The running mean is the rule with a confidence that shrinks as evidence accumulates.",
      hint: "Each new observation is one voice among n, so it earns a 1/n share of the belief.",
      conceptsExplored: ["data-science-learner-confidence-axioms","data-measures-of-center"],
    },
    {
      instruction:
        "Let the belief be a Gaussian with mean 10 and variance P = 4, and the observation 20 carry Gaussian noise of variance R. The scalar Kalman gain is K = P / (P + R); the new mean is 10 + K * (20 - 10) and the new variance is (1 - K) * P. Compute all three for R = 4, R = 1 and R = 36.",
      expectedOutcome:
        "R = 4: K = 0.5, mean 15, variance 2. R = 1: K = 0.8, mean 18, variance 0.8. R = 36: K = 0.1, mean 11, variance 3.6. The gain is the confidence dial of step 1, here set by how noisy the observation is relative to the current belief.",
      hint: "A precise instrument (small R) earns a gain near 1; a noisy one earns a gain near 0.",
      conceptsExplored: ["data-science-learner-confidence-axioms","data-normal-distribution"],
    },
    {
      instruction:
        "Treat c as a learning rate. With rate 0.5, apply the step-1 update twice toward the same report (10 toward 20). Find the single confidence that gives the same result. Then find the fraction of the gap closed by 10 passes at rate 0.1.",
      expectedOutcome:
        "Two half steps: 10 to 15 to 17.5, the same as one step with c = 0.75, because the remaining gap multiplies: 1 - (1 - 0.5)^2 = 0.75. Ten passes at 0.1 close 1 - 0.9^10 = 0.651 of the gap, giving 16.51. For this rule confidences do not add on the 0-to-1 scale, but -ln(1 - c) does: 0.693 + 0.693 = 1.386 = -ln(0.25). Rate and number of passes are two ways of expressing one amount of trust.",
      hint: "Track the fraction of the gap that remains after each step instead of the fraction closed.",
      conceptsExplored: ["data-science-learner-confidence-axioms"],
    },
    {
      instruction:
        "Separate confidence from probability. A hypothesis H has prior 0.2; evidence E has probability 0.9 if H is true and 0.3 if it is false. Compute the posterior of H by Bayes' rule. Then say which number in the problem would change if you only half trusted the source that reported E.",
      expectedOutcome:
        "Posterior = 0.2 * 0.9 / (0.2 * 0.9 + 0.8 * 0.3) = 0.18 / 0.42 = 0.429. None of the given numbers changes if the source is half trusted: 0.9 and 0.3 are likelihoods, statements about how well each hypothesis predicts E, and 0.2 is a probability of H. How much to trust the report of E is a further quantity the problem never stated, and Bayes' rule as applied here treats the report as fully trusted.",
      hint: "Likelihood answers 'how expected was this under each hypothesis'. Confidence answers 'how much should this move me'.",
      conceptsExplored: ["data-science-learner-confidence-axioms","data-probability-basics","stat-conditional-probability"],
    },
    {
      instruction:
        "Connect the steps to the cited paper (arXiv 2508.11037). Which familiar quantities does it say the notion of confidence captures, what does it prove about measuring confidence, and where does it place Bayes Rule?",
      expectedOutcome:
        "The paper says learner's confidence captures learning rates and number of training epochs, Shafer's weight of evidence, and Kalman gain; you worked with a Kalman gain in step 3 and with rate and passes in step 4. It formally axiomatizes what it means to learn with confidence, gives two canonical ways of measuring confidence on a continuum, and proves that confidence can always be represented in this way. It characterizes Bayes Rule as the special case of an optimizing learner whose loss representation is a linear expectation. This session does not reproduce the paper's two measures; the two scales of step 4 are a classroom illustration only.",
      hint: "Keep apart what you computed with the classroom rule and what the paper claims; the paper's axioms are more general than one linear update.",
      conceptsExplored: ["data-science-learner-confidence-axioms","data-science-robust-bayes-contamination-inference"],
    },
  ],
};
