/**
 * Proximal Causal Inference Bridge Functions try-session (September-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/proximal-causal-inference-bridge-functions
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const proximalCausalInferenceBridgeFunctionsSession: TrySessionDefinition = {
  id: "data-science-proximal-causal-inference-bridge-functions-first-steps",
  title: "Proximal Bridge Functions: Balancing One Proxy With Weights on the Other",
  description:
    "Work a 1,280-unit discrete example by hand: see why adjusting for a single proxy leaves bias, solve the treatment bridge as two balance equations, and check that balance on the outcome proxy carries over to the hidden confounder.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A simulated study has 1,280 units, 480 of them treated (A = 1). Each unit has a binary treatment proxy Z, a binary outcome proxy W and an outcome Y; a hidden binary confounder U influences treatment, both proxies and the outcome, and the simulation's true mean potential outcome is E[Y(1)] = 2. In the treated arm the Y totals are 760 over the 280 units with Z = 1 and 360 over the 200 units with Z = 0. Compute the naive treated mean. Then compare the share of W = 1 among the treated (280 of 480) with its share in the whole population (640 of 1,280).",
      expectedOutcome:
        "The naive treated mean is 1,120 / 480, about 2.33, above the truth of 2. W = 1 makes up about 58.3% of the treated arm but 50% of the population, so the treated arm is not a fair sample of the population: whatever W is tracking is over-represented among the treated.",
      hint: "Add the two Y totals before dividing. An imbalance in an observed proxy is the visible trace of an imbalance in the confounder you cannot see.",
      conceptsExplored: ["data-science-proximal-causal-inference-bridge-functions","math-correlation-causation"],
    },
    {
      instruction:
        "Try the obvious fix: treat W as if it were the confounder. Among the treated, the 280 units with W = 1 have Y total 760 and the 200 units with W = 0 have Y total 360. Standardize by averaging the two within-W treated means with the population shares of W, 0.5 and 0.5.",
      expectedOutcome:
        "0.5 * (760 / 280) + 0.5 * (360 / 200) = 0.5 * 2.714 + 0.5 * 1.8, about 2.26. That is closer than 2.33 but still not 2. W is only a noisy copy of U, so conditioning on it removes part of the confounding and leaves the rest.",
      hint: "A proxy is not the confounder. Units with the same W can still differ in U, and within each level of W the treated remain richer in U = 1 than the population.",
      conceptsExplored: ["data-science-proximal-causal-inference-bridge-functions"],
    },
    {
      instruction:
        "Bring in the second proxy. The treated arm's joint counts are: Z = 1 and W = 1, 190; Z = 0 and W = 1, 90; Z = 1 and W = 0, 90; Z = 0 and W = 0, 110. Find a weight q(1) for treated units with Z = 1 and a weight q(0) for those with Z = 0 so that the weighted treated arm reproduces the population counts of W: 190 q(1) + 90 q(0) = 640 and 90 q(1) + 110 q(0) = 640.",
      expectedOutcome:
        "Subtracting the second equation from the first gives 100 q(1) - 20 q(0) = 0, so q(0) = 5 q(1); substituting gives 640 q(1) = 640, so q(1) = 1 and q(0) = 5. The weights depend only on Z yet balance W, and they sum to 280 * 1 + 200 * 5 = 1,280, the population size.",
      hint: "This is a balancing-weight problem in cross-proxy form: the weights are functions of one proxy and the balance targets are the distribution of the other.",
      conceptsExplored: ["data-science-proximal-causal-inference-bridge-functions"],
    },
    {
      instruction:
        "Apply the weights to the outcome. Using the Y totals by Z from step 1, compute (q(1) * 760 + q(0) * 360) / 1,280.",
      expectedOutcome:
        "(1 * 760 + 5 * 360) / 1,280 = 2,560 / 1,280 = 2, the true E[Y(1)]. Weights built from observed proxies alone, never from U, removed the bias that the naive mean (2.33) and the adjustment for W (2.26) both carried.",
      hint: "The estimator is the population average of treated-indicator times weight times outcome; untreated units contribute zero.",
      conceptsExplored: ["data-science-proximal-causal-inference-bridge-functions","data-science-causal-density-ratio"],
    },
    {
      instruction:
        "Now reveal the hidden confounder to see why it worked. Among the treated, units with U = 1 number 240 at Z = 1 and 80 at Z = 0; units with U = 0 number 40 at Z = 1 and 120 at Z = 0. Compute the weighted count of each level of U and compare it with the population, which has 640 units at each level.",
      expectedOutcome:
        "U = 1: 240 * 1 + 80 * 5 = 640. U = 0: 40 * 1 + 120 * 5 = 640. The weights were chosen to balance W only, yet they balance U exactly. The balance transfers because W is related to treatment and to Z only through U, and the distribution of W differs enough across the levels of U.",
      hint: "The cited paper names this transfer balance propagation: conditions under which balance on the outcome proxies implies balance on the unobserved confounders.",
      conceptsExplored: ["data-science-proximal-causal-inference-bridge-functions","data-science-d-separation"],
    },
    {
      instruction:
        "Rewrite the balance equations as the textbook treatment bridge equation: within the treated arm, the mean of q(Z) among units with W = w must equal 1 / P(A = 1 | W = w). Check both levels, using P(A = 1 | W = 1) = 280 / 640 and P(A = 1 | W = 0) = 200 / 640.",
      expectedOutcome:
        "W = 1: (190 * 1 + 90 * 5) / 280 = 640 / 280, about 2.29, which is 1 / (280 / 640). W = 0: (90 * 1 + 110 * 5) / 200 = 640 / 200 = 3.2, which is 1 / (200 / 640). Dividing each balance equation by the treated count at that level of W gives the bridge equation, so the two are one statement.",
      hint: "This equivalence is the paper's starting point: the defining equation of a treatment bridge function is already a balance condition, so estimating the bridge is a type of balancing weight estimation.",
      conceptsExplored: ["data-science-proximal-causal-inference-bridge-functions"],
    },
    {
      instruction:
        "Solve the other bridge. Find h(1) and h(0), a function of W, whose treated-arm totals within each level of Z match the Y totals: 190 h(1) + 90 h(0) = 760 for Z = 1 and 90 h(1) + 110 h(0) = 360 for Z = 0. Then average h(W) over the population shares of W, 0.5 and 0.5, and compare with step 4.",
      expectedOutcome:
        "h(1) = 4 and h(0) = 0, and 0.5 * 4 + 0.5 * 0 = 2: the outcome bridge reaches the same value as the weights. The paper shows that an outcome-weighted form exists for a large class of proximal estimators, including those that use an outcome bridge, and gives conditions under which common estimators are numerically equivalent.",
      hint: "A bridge is not a prediction: h(0) = 0 although every treated outcome in this simulation is 1 or 3. A second paper (arXiv 2609.22383) identifies an average effect with instruments through either an outcome bridge or a compliance bridge.",
      conceptsExplored: ["data-science-proximal-causal-inference-bridge-functions","data-science-invalid-instrument-plurality-identification"],
    },
  ],
};
