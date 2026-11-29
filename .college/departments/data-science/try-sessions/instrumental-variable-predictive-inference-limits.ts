/**
 * Instrumental Variable Predictive Inference Limits try-session (October-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/instrumental-variable-predictive-inference-limits
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const instrumentalVariablePredictiveInferenceLimitsSession: TrySessionDefinition = {
  id: "data-science-instrumental-variable-predictive-inference-limits-first-steps",
  title: "Prediction Sets When Outcomes Go Missing: How Far Distribution-Free Goes",
  description:
    "Climb the missingness ladder with small numbers: a conformal quantile when outcomes are missing completely at random, reweighting when they are missing at random, and worst-case bounds with and without an instrument when they are missing not at random.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Missing completely at random. Nine units have observed outcomes, and the absolute prediction errors on them of a model fitted on separate data are 0.5, 1.0, 1.2, 1.9, 2.3, 2.8, 3.1, 4.0 and 6.5. For a unit whose outcome is missing, build a split conformal interval at miscoverage alpha = 0.2: find k = ceil((n + 1)(1 - alpha)) and take the k-th smallest error as the half-width.",
      expectedOutcome:
        "With n = 9, k = ceil(10 x 0.8) = 8, and the 8th smallest error is 4.0, so the interval is the model's prediction plus or minus 4.0. It covers the missing outcome with probability at least 0.8 because, when missingness is completely at random, the missing unit's error is exchangeable with the 9 observed ones and is equally likely to fall in any of the 10 rank positions.",
      hint: "The errors are already sorted. Under exchangeability the k-th smallest of n scores covers the new score with probability at least k/(n + 1).",
      conceptsExplored: ["data-science-instrumental-variable-predictive-inference-limits","data-science-conformal-prediction"],
    },
    {
      instruction:
        "Missing at random. Two groups of 100 units each differ in how often the outcome is observed: 80 percent in group A and 40 percent in group B, and within a group missingness is unrelated to the outcome. Count the observed and missing units per group. Then weight each observed unit by (1 - p)/p, where p is its group's observation probability, and compare the weighted group totals with the missing counts.",
      expectedOutcome:
        "Observed: 80 from A and 40 from B, so group B is 40/120, one third, of the observed data. Missing: 20 from A and 60 from B, so group B is 60/80, three quarters, of the missing units. The weights are 0.2/0.8 = 0.25 for A and 0.6/0.4 = 1.5 for B, giving weighted totals 80 x 0.25 = 20 and 40 x 1.5 = 60, exactly the missing counts. Weighted conformal prediction takes its quantile from errors reweighted in this way, so the calibration sample again resembles the units being predicted.",
      hint: "The weight is the odds of being missing within the group. It is knowable here because missingness depends only on something you observe.",
      conceptsExplored: ["data-science-instrumental-variable-predictive-inference-limits","data-science-conformal-prediction","data-sampling-bias"],
    },
    {
      instruction:
        "Missing not at random. Suppose whether a wage is reported may depend on the wage itself, in a way nobody knows. Describe two worlds that produce exactly the same observed data but in which the unreported wages differ, and say what a prediction interval that must be valid in both worlds has to look like.",
      expectedOutcome:
        "World 1: unreported wages follow the same distribution as reported ones. World 2: every unreported wage is far larger than any reported one. The observed data look identical, so a distribution-free method behaves identically in both worlds. A finite interval that works in World 1 covers none of the missing wages in World 2, and World 2 can always be pushed beyond any finite interval, so only an unbounded set is valid in both. An unbounded set is uninformative, which is the sense in which inference is generally not possible without additional assumptions.",
      hint: "The data never show the missing outcomes, so a statement about them that the data alone support must hold for every way of filling them in.",
      conceptsExplored: ["data-science-instrumental-variable-predictive-inference-limits","data-sampling-bias"],
    },
    {
      instruction:
        "Quantify the worst case for a new unit drawn from the whole population. Let G(u) be the share of observed outcomes at or below u. If outcomes are observed with probability 0.8, the best guaranteed lower bound is P(Y <= u) >= 0.8 x G(u). What value of G(u) would a guaranteed 90 percent upper bound u need? Repeat with observation probability 0.95.",
      expectedOutcome:
        "With observation probability 0.8 you would need G(u) >= 0.9/0.8 = 1.125, which is impossible because G never exceeds 1, so no finite upper bound is guaranteed. With 0.95 you need G(u) >= 0.9/0.95, about 0.947, so the 94.7th percentile of the observed outcomes is a valid 90 percent upper bound. Without further assumptions the worst-case bound is informative only when the observation probability exceeds the coverage level asked for.",
      hint: "The worst case places every missing outcome above u, so the missing units contribute nothing to P(Y <= u).",
      conceptsExplored: ["data-science-instrumental-variable-predictive-inference-limits","data-confidence-intervals"],
    },
    {
      instruction:
        "Add an instrument under one textbook assumption: a randomized reminder Z changes how often the outcome is observed but does not change the outcome's distribution. Outcomes are observed with probability 0.5 when Z = 0 and 0.95 when Z = 1, with half the units at each value. Redo the step 4 calculation (a) pooling everyone and (b) using only the Z = 1 units, writing G1(u) for the share of their observed outcomes at or below u. Then repeat (b) supposing the reminder raised the probability only to 0.8.",
      expectedOutcome:
        "(a) The pooled observation probability is 0.5 x 0.5 + 0.5 x 0.95 = 0.725, which needs G(u) >= 0.9/0.725, about 1.24: impossible, so no finite bound. (b) Because the outcome distribution is the same at Z = 1 as overall, the Z = 1 units alone give P(Y <= u) >= 0.95 x G1(u), and the 94.7th percentile of the observed outcomes among Z = 1 units is a valid 90 percent upper bound. If the reminder reached only 0.8, the requirement is 1.125 again and the bound is lost. Under this assumption an instrument restores an informative answer only when it is strong enough.",
      hint: "The assumption that Z does not change the outcome lets you read the whole population's outcome distribution from the stratum where the least is missing.",
      conceptsExplored: ["data-science-instrumental-variable-predictive-inference-limits","data-science-invalid-instrument-plurality-identification","data-science-dynamic-treatment-regime-sharp-bounds"],
    },
    {
      instruction:
        "Connect the ladder to the cited paper. Read its abstract and state (a) what decides whether predictive inference with an instrumental variable is possible, (b) what happens on each side of that divide, and (c) what the practical method is built from. Note anything the abstract leaves undefined.",
      expectedOutcome:
        "(a) The possibility of instrumental-variable predictive inference is characterized by a parameter the authors refer to as the identification index (arXiv 2610.35605, 2026). (b) When the index is not sufficiently large, any distribution-free approach fails to provide informative inference; when it is sufficiently large, a practical method achieves informative predictive inference. (c) The method derives the efficient influence function of the identifying functional for sharp instrumental-variable bounds of the quantiles of the missing outcome, delivering a double robustness property in the coverage guarantee, and it is illustrated through simulations and two real-data applications, FES wages and NHANES III self-reported heights. The abstract does not define the identification index or say how large is sufficient, so the on-off behaviour in step 5 is a textbook illustration and not the paper's definition.",
      hint: "Steps 4 and 5 used known probabilities and one simple assumption about the instrument. The paper's own assumptions and the definition of its index are in the paper, not in the abstract.",
      conceptsExplored: ["data-science-instrumental-variable-predictive-inference-limits","data-science-conformal-prediction","data-science-sub-gaussian-confidence-interval-limits"],
    },
  ],
};
