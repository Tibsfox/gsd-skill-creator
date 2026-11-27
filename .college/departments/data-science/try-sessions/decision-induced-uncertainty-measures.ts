/**
 * Decision-Induced Uncertainty Measures try-session (July-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/decision-induced-uncertainty-measures
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const decisionInducedUncertaintyMeasuresSession: TrySessionDefinition = {
  id: "data-science-decision-induced-uncertainty-measures-first-steps",
  title: "From a Loss Function to Entropy, Divergence and Information",
  description:
    "Derive uncertainty, discrepancy and dependence from three small decision problems on a binary outcome, then use them to choose an experiment and to split predictive uncertainty into aleatoric and epistemic parts.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let X be binary with P = (0.8, 0.2). Consider three decision problems: (a) guess the outcome and lose 1 if wrong; (b) quote probabilities q and lose -ln q(x), with natural logs so the unit is nats; (c) quote q and lose the Brier score, the sum over i of (1[x = i] - q_i)^2. For each, find the act with the smallest expected loss under P and the value of that smallest expected loss.",
      expectedOutcome:
        "(a) Guess outcome 1; expected loss 0.2. (b) Quote q = P; expected loss -0.8 ln 0.8 - 0.2 ln 0.2 = 0.5004 nats. (c) Quote q = P; expected loss 0.8(0.08) + 0.2(1.28) = 0.32. These minimal expected losses are the uncertainty of P under each problem: one minus the largest probability, Shannon entropy, and one minus the sum of squared probabilities. One distribution has three uncertainties because it faces three decisions.",
      hint: "Losses (b) and (c) are strictly proper: expected loss is minimised only by quoting the true distribution. Check (c) another way: 1 - (0.64 + 0.04) = 0.32.",
      conceptsExplored: ["data-science-decision-induced-uncertainty-measures","log-decision-making","data-science-prediction-calibration"],
    },
    {
      instruction:
        "Discrepancy. Someone believes Q = (0.4, 0.6) and takes the act that is best for Q, while outcomes actually follow P = (0.8, 0.2). For each of the three problems compute their expected loss under P, then subtract the uncertainty of P from step 1.",
      expectedOutcome:
        "(a) They guess outcome 2 and lose 0.8 on average; excess 0.8 - 0.2 = 0.6. (b) They quote Q; expected loss -0.8 ln 0.4 - 0.2 ln 0.6 = 0.8352, excess 0.3348 nats, the Kullback-Leibler divergence of Q from P. (c) They quote Q; expected loss 0.8(0.72) + 0.2(0.32) = 0.64, excess 0.32 = (0.8 - 0.4)^2 + (0.2 - 0.6)^2, the squared Euclidean distance. The excess is the discrepancy induced by the decision problem: never negative, and zero when Q leads to the same act as P.",
      hint: "Discrepancy = (expected loss under P of the act chosen for Q) - (uncertainty of P). For log loss this is the sum of p_i ln(p_i / q_i).",
      conceptsExplored: ["data-science-decision-induced-uncertainty-measures","math-bregman-projection"],
    },
    {
      instruction:
        "Dependence. Let X have prior (0.5, 0.5) and let a test result Y agree with X with probability 0.8. After seeing Y the posterior for X is (0.8, 0.2) or (0.2, 0.8), each with probability 0.5. For log loss and for Brier loss compute prior uncertainty minus expected posterior uncertainty. Then compute the expected discrepancy of the prior from the posterior, that is step 2 with the posterior as P and the prior as Q, and compare.",
      expectedOutcome:
        "Log loss: 0.6931 - 0.5004 = 0.1927 nats, the mutual information between X and Y. Brier loss: 0.5 - 0.32 = 0.18. The expected discrepancy of the prior from the posterior gives the same numbers: the Kullback-Leibler divergence of (0.5, 0.5) from (0.8, 0.2) is 0.1927 nats, and the squared distance is 0.09 + 0.09 = 0.18. Dependence can be computed from the uncertainty function or from the discrepancy function; within one decision problem they agree.",
      hint: "The posterior plays the role of P, the truth once Y is seen, and the prior the role of Q, the belief acted on without Y. By symmetry both posteriors have the same uncertainty and the prior has the same discrepancy from each, so each average needs only one calculation.",
      conceptsExplored: ["data-science-decision-induced-uncertainty-measures"],
    },
    {
      instruction:
        "Choose an experiment. With the same prior (0.5, 0.5), experiment A is the test from step 3. Experiment C reveals X exactly with probability 0.5 and otherwise returns nothing. For each of the three losses compute the expected posterior uncertainty under A and under C, and pick the experiment with the smaller value.",
      expectedOutcome:
        "0-1 loss: A gives 0.2 and C gives 0.5(0) + 0.5(0.5) = 0.25, so choose A. Log loss: A gives 0.5004 and C gives 0.5(0.6931) = 0.3466, so choose C. Brier loss: A gives 0.32 and C gives 0.25, so choose C. The best experiment depends on the decision the prediction will serve. Within one decision problem, minimising expected posterior uncertainty and maximising dependence always pick the same experiment, because the two differ only by the constant prior uncertainty (log-loss dependence: A 0.1927, C 0.3466).",
      hint: "Under C the posterior is certain half the time (uncertainty 0) and equal to the prior the other half. Dependence = prior uncertainty - expected posterior uncertainty, so ranking by one ranks by the other.",
      conceptsExplored: ["data-science-decision-induced-uncertainty-measures","log-decision-making"],
    },
    {
      instruction:
        "Split predictive uncertainty. Two equally weighted models predict a binary outcome with probabilities (0.9, 0.1) and (0.5, 0.5); their average is (0.7, 0.3). Define total uncertainty as the uncertainty of the average, aleatoric as the average of the member uncertainties, and epistemic as the difference. Compute all three under log loss and under Brier loss.",
      expectedOutcome:
        "Log loss: total 0.611, aleatoric 0.5(0.325 + 0.693) = 0.509, epistemic 0.102 nats. Brier loss: total 0.42, aleatoric 0.5(0.18 + 0.5) = 0.34, epistemic 0.08. The epistemic term is the dependence of step 3, now between the outcome and the identity of the model; it equals the average discrepancy of the mean from each member, with the member as P and the mean as Q (under Brier loss both members are 0.08 away). The split has the same form for every loss; only the numbers change.",
      hint: "With squared-error loss on a numeric outcome the same construction gives the law of total variance: variance of the mixture = average variance + variance of the means.",
      conceptsExplored: ["data-science-decision-induced-uncertainty-measures","data-science-epistemic-aleatoric-uncertainty"],
    },
    {
      instruction:
        "Connect to the cited papers. In two or three sentences, state what arXiv 2607.26077 establishes about the kind of functions you computed in steps 1 to 4, and what arXiv 2607.15196 says about where epistemic and aleatoric terms such as those in step 5 come from.",
      expectedOutcome:
        "You state something like: arXiv 2607.26077 shows that, associated with any decision problem, one may derive related functions measuring uncertainty, discrepancy and dependence of distributions; such coherent functions have special properties, each essentially determines the others, and for the Bayesian problem of choosing an experiment in order to make a subsequent prediction, coherent choice criteria may be based on any of them, with related functions yielding identical solutions. arXiv 2607.15196 treats uncertainty measures as consequences of modelling decisions: epistemic and aleatoric measures are derived by decomposing a subjective risk based on a strictly proper loss, and reverse cross entropy recovers the classic information-theoretic uncertainty terms.",
      hint: "Related functions are the uncertainty, discrepancy and dependence that come from the same decision problem. Step 4 showed that functions from different decision problems can rank experiments differently.",
      conceptsExplored: ["data-science-decision-induced-uncertainty-measures","data-science-epistemic-aleatoric-uncertainty"],
    },
  ],
};
