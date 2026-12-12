/**
 * Epistemic Uncertainty Regret Evaluation try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/epistemic-uncertainty-regret-evaluation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const epistemicUncertaintyRegretEvaluationSession: TrySessionDefinition = {
  id: "data-science-epistemic-uncertainty-regret-evaluation-first-steps",
  title: "Regret Evaluation: What Is an Epistemic Uncertainty Score Supposed to Find?",
  description:
    "Split the expected Brier loss of two inputs into aleatoric risk and regret by hand, watch risk and regret order the inputs oppositely, and see why the evaluation task must be stated.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "For a binary label with true probability eta = P(Y=1 | x) and a predicted probability p, the expected Brier loss is eta(1-p)^2 + (1-eta)p^2. Input A has eta = 0.5 and p = 0.5. Compute its expected loss, the loss of the Bayes-optimal prediction p = eta, and the difference.",
      expectedOutcome:
        "Expected loss 0.5(0.25) + 0.5(0.25) = 0.25. The Bayes-optimal prediction is also 0.5, with loss 0.25. Regret is 0: all of the risk at A is aleatoric, and no better model could lower it.",
      hint: "The expected Brier loss equals eta(1-eta) + (p-eta)^2; the first term is the Bayes risk and the second the regret.",
      conceptsExplored: ["data-science-epistemic-uncertainty-regret-evaluation","data-science-epistemic-aleatoric-uncertainty"],
    },
    {
      instruction:
        "Input B has eta = 0.9 and the model predicts p = 0.6. Compute the expected loss, the Bayes risk and the regret. Then order A and B by risk and by regret.",
      expectedOutcome:
        "Expected loss 0.9(0.16) + 0.1(0.36) = 0.144 + 0.036 = 0.18. Bayes risk 0.9(0.1) = 0.09. Regret 0.18 - 0.09 = 0.09 = (0.6 - 0.9)^2. By risk A (0.25) is above B (0.18); by regret B (0.09) is above A (0). The two quantities order the inputs oppositely.",
      hint: "Check the regret two ways: as a difference of losses and as the squared gap (p - eta)^2.",
      conceptsExplored: ["data-science-epistemic-uncertainty-regret-evaluation","data-science-epistemic-aleatoric-uncertainty"],
    },
    {
      instruction:
        "Selective prediction at 50% coverage: the model must abstain on one of A and B and answer the other. Compare abstaining on the higher-risk input with abstaining on the higher-regret input, reporting the risk and the regret of the answered input in each case.",
      expectedOutcome:
        "Abstain by risk: drop A, answer B, with risk 0.18 and regret 0.09. Abstain by regret: drop B, answer A, with risk 0.25 and regret 0. The risk score gives the lower answered risk and the regret score the lower answered regret; neither score wins both criteria.",
      hint: "Each rule is optimal for the quantity it sorts by.",
      conceptsExplored: ["data-science-epistemic-uncertainty-regret-evaluation","data-science-decision-induced-uncertainty-measures"],
    },
    {
      instruction:
        "Compute two common epistemic scores for a two-member ensemble. On input C the members predict P(Y=1) = 0.9 and 0.1; on input D both predict 0.5. For each input find the mutual information in bits (entropy of the mean prediction minus the mean of the member entropies) and the variance of the two predictions.",
      expectedOutcome:
        "C: mean prediction 0.5 with entropy 1 bit; each member has entropy about 0.469 bits; mutual information about 0.531 bits; variance 0.16. D: mean 0.5 with entropy 1 bit, member entropies 1 bit, mutual information 0, variance 0. Both inputs have the same total entropy, but only C is flagged as epistemically uncertain.",
      hint: "The binary entropy of 0.9 is -0.9 log2(0.9) - 0.1 log2(0.1), about 0.469.",
      conceptsExplored: ["data-science-epistemic-uncertainty-regret-evaluation","data-science-epistemic-aleatoric-uncertainty"],
    },
    {
      instruction:
        "For this exercise define a family of scores s_w = w * (aleatoric part) + (1 - w) * (regret), for w between 0 and 1. Using A (aleatoric 0.25, regret 0) and B (aleatoric 0.09, regret 0.09), find the weight at which the two inputs tie, and say which input ranks higher at w = 0 and at w = 0.5.",
      expectedOutcome:
        "s_w(A) = 0.25w and s_w(B) = 0.09 for every w, so they tie at w = 0.36. At w = 0 the score is the regret and B ranks higher (0.09 against 0). At w = 0.5 the score is half the risk and A ranks higher (0.125 against 0.09). One family of convex combinations contains both orderings.",
      hint: "For B the two parts are equal, so the weight cancels.",
      conceptsExplored: ["data-science-epistemic-uncertainty-regret-evaluation","data-science-decision-induced-uncertainty-measures"],
    },
    {
      instruction:
        "The regret in steps 1 and 2 needed the true eta, which a single label per input does not reveal. Suppose 10 annotators label an input and 9 choose class 1. What estimate of eta does that give, and what does the cited paper conclude from benchmarks built this way?",
      expectedOutcome:
        "The estimate is 9/10 = 0.9, which makes the regret of a prediction computable. The paper (arXiv 2607.14817) benchmarks standard methods on datasets with repeated human labels and finds the tasks rank the methods differently, including pairwise rank inversions; it proves the optimal selective-prediction score is a convex combination of the ground-truth aleatoric and epistemic uncertainties, and concludes that researchers must state the downstream decision an epistemic uncertainty estimate is meant to support.",
      hint: "Out-of-distribution detection, active learning, selective prediction and the regret task are different exams; a method can pass one and fail another.",
      conceptsExplored: ["data-science-epistemic-uncertainty-regret-evaluation","data-science-prediction-calibration"],
    },
  ],
};
