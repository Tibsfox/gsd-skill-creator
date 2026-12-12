/**
 * Calibration Guarantees Not Belief States try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/calibration-guarantees-not-belief-states
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const calibrationGuaranteesNotBeliefStatesSession: TrySessionDefinition = {
  id: "data-science-calibration-guarantees-not-belief-states-first-steps",
  title: "Coverage Is Not Belief: Where Calibration Guarantees Stop",
  description:
    "Work small cases showing that a calibrated set's guarantee is a property of the procedure averaged over data and design, not a probability you can condition on, combine or bet with.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Split conformal with n = 9 calibration scores 0.2, 0.5, 0.7, 0.9, 1.1, 1.4, 1.8, 2.3, 3.0 and alpha = 0.1. Find the rank ceil((n + 1)(1 - alpha)) and the threshold q, and say exactly what the coverage probability is taken over.",
      expectedOutcome:
        "ceil(10 x 0.9) = 9, so q is the 9th smallest score, 3.0, and the set holds every y whose score is at most 3.0. Under exchangeability with no ties the coverage probability is 9/10 = 0.9, taken over the joint draw of the calibration scores and the test point, not over the next outcome given these nine numbers.",
      hint: "With no ties the test score is equally likely to take any of the 10 positions among the 10 exchangeable scores.",
      conceptsExplored: ["data-science-calibration-guarantees-not-belief-states","data-science-conformal-prediction"],
    },
    {
      instruction:
        "Two observations are drawn independently and uniformly from (theta - 1/2, theta + 1/2). Show that the interval [min, max] covers theta with probability 1/2. Then suppose the observed range max - min is 0.6.",
      expectedOutcome:
        "The interval misses theta only when both points fall on the same side of theta, each case with probability 1/4, so coverage is 1 - 1/4 - 1/4 = 1/2. With range 0.6, theta is at least max - 1/2 and at most min + 1/2, which puts it inside [min, max] for certain. The 1/2 is a long-run rate of the procedure; read as a belief about this interval after seeing the data it is plainly wrong.",
      hint: "When the range is at least 1/2, max - 1/2 is at least min and min + 1/2 is at most max.",
      conceptsExplored: ["data-science-calibration-guarantees-not-belief-states","data-confidence-intervals"],
    },
    {
      instruction:
        "In the same example the range is at least 1/2 with probability 1/4. Find the coverage among samples whose range is below 1/2.",
      expectedOutcome:
        "Overall coverage 1/2 = (1/4)(1) + (3/4)c, so c = 1/3. A guarantee averaged over all samples splits into very different rates on subsets you can recognize from the data, which is why a coverage level does not behave like a conditional probability given what you saw.",
      hint: "For two independent uniforms on an interval of length 1, P(|U1 - U2| >= d) = (1 - d)^2.",
      conceptsExplored: ["data-science-calibration-guarantees-not-belief-states"],
    },
    {
      instruction:
        "Let Y given X be Normal(0, 1) in region A and Normal(0, 9), standard deviation 3, in region B, with score |y| and a calibration set so large that q is the population 0.9 quantile of |Y|. Find q when P(B) = 0 and when P(B) = 0.5, and in the second case the coverage inside each region.",
      expectedOutcome:
        "With P(B) = 0, q = 1.645, the 0.95 quantile of a standard normal. With P(B) = 0.5, q solves 0.5 P(|Z| <= q) + 0.5 P(|Z| <= q/3) = 0.9, giving q of about 3.85, with coverage about 0.9999 in A and about 0.80 in B. The set at a point in A widened from about 1.645 to about 3.85 either side of 0 while Y given X stayed fixed: the conformal set depends on the marginal design P(X), which a predictive that conditions on X = x with P(Y|X) known would ignore.",
      hint: "Solve the coverage equation by bisection on q with a normal CDF; the average coverage is 0.9 under both designs.",
      conceptsExplored: ["data-science-calibration-guarantees-not-belief-states","data-science-conformal-prediction"],
    },
    {
      instruction:
        "A bookie posts a price of 0.6 for a ticket paying 1 if event A happens and 0.6 for a ticket paying 1 if A does not, and will buy or sell at those prices. Construct a sure gain. Then state conglomerability: if P(E | B_i) >= k for every cell B_i of a partition, then P(E) >= k.",
      expectedOutcome:
        "Sell the bookie both tickets for 1.2 in total; exactly one pays 1, so you gain 0.2 whatever happens, because the prices break P(A) + P(not A) = 1. A nonconglomerable assignment has every cell-conditional probability at least k while the unconditional one is below k; the paper shows any finitely additive sequential extension preserving rank calibration is nonconglomerable, implying countable Dutch-book vulnerabilities.",
      hint: "For a countably additive probability, P(E) = sum of P(E | B_i) P(B_i) over a countable partition, which is at least k; failure needs a merely finitely additive assignment.",
      conceptsExplored: ["data-science-calibration-guarantees-not-belief-states"],
    },
    {
      instruction:
        "Two stages each report a valid 90% interval for their own parameter. What is guaranteed for both covering at once? Now an analyst runs 10 stage analyses and carries forward only the most striking interval.",
      expectedOutcome:
        "The union bound gives joint coverage at least 1 - 0.1 - 0.1 = 0.8, and nothing better follows without knowing how the stages depend on each other. The selected interval has no guaranteed 0.9 coverage at all, because the guarantee was stated for an interval fixed before looking. The paper's prediction-powered message matches: bias-corrected, proxy-rectified estimators can be valid as confidence devices while failing to define transportable belief states across stages, shifts, or adaptive selection.",
      hint: "A posterior has an update rule, conditioning on the next stage's data; a coverage statement comes with no such rule.",
      conceptsExplored: ["data-science-calibration-guarantees-not-belief-states","data-science-prediction-powered-inference"],
    },
    {
      instruction:
        "Collect the paper's separations and its information result, and state what you may and may not do with a conformal set downstream.",
      expectedOutcome:
        "You list that canonical conformal constructions violate conditional extensionality; that finitely additive sequential extensions preserving rank calibration are nonconglomerable; that rank-calibrated updates cannot be realized as regular conditionals of any countably additive exchangeable law on Y^infty; that conformal and Bayesian kernels coincide only on a Baire-meagre subset of predictive laws; and that rank- and proxy-based reductions are generically Blackwell-deficient relative to full-data experiments, with positive Le Cam deficiency for suitable losses. Use the set as a coverage statement, not as a posterior to update, compose or optimize decisions against (arXiv 2512.23308, 2025).",
      hint: "The paper's summary: finite-sample calibration guarantees do not by themselves supply composable semantics for sequential updating or downstream decision-making.",
      conceptsExplored: ["data-science-calibration-guarantees-not-belief-states","data-science-single-predictor-conformal-coverage"],
    },
  ],
};
