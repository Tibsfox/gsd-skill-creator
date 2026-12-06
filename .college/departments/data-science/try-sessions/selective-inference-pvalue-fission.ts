/**
 * Selective Inference P-Value Fission try-session (November-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/selective-inference-pvalue-fission
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const selectiveInferencePvalueFissionSession: TrySessionDefinition = {
  id: "data-science-selective-inference-pvalue-fission-first-steps",
  title: "P-Value Fission: Select on One Part, Infer on the Other",
  description:
    "A short simulation session: watch selection break a null p-value, repair it by conditioning, then by splitting a z-score into two independent halves, and weigh the power that splitting costs.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Simulate 1000 one-sided z-scores from N(0,1), so every null hypothesis is true, and compute p = 1 - Phi(z). Keep only the results with p at most 0.05. How many are kept, what is the average z among them, and what fraction of the kept results is significant at 0.05 if you test them again with the same p-values?",
      expectedOutcome:
        "About 50 are kept. Their z-scores average about 2.06 although every true effect is zero, and 100% of them pass the second test at 0.05, because the second test repeats the selection rule. This is the file drawer problem and the winner's curse in one table.",
      hint: "The mean of a standard normal above 1.645 is the normal density at 1.645 divided by 0.05, about 0.1031 / 0.05.",
      conceptsExplored: ["data-science-selective-inference-pvalue-fission","data-hypothesis-testing"],
    },
    {
      instruction:
        "Repair by conditioning. A null p-value is uniform on (0, 1); given that it is at most t it is uniform on (0, t), so p / t is a valid p-value conditional on selection. With t = 0.05, convert p = 0.04, p = 0.01 and p = 0.002, and find how small the original p must be to reject at level 0.05 after selection.",
      expectedOutcome:
        "The conditional p-values are 0.8, 0.2 and 0.04. Rejection after selection needs p at most 0.05 x 0.05 = 0.0025, so only p = 0.002 survives. Applied to the kept nulls of step 1, this rejects about 5% of them, as a level-0.05 test should.",
      hint: "This fix uses no extra randomness: it keeps the same p-value and changes the reference distribution.",
      conceptsExplored: ["data-science-selective-inference-pvalue-fission","data-hypothesis-testing"],
    },
    {
      instruction:
        "Repair by splitting, using the standard Gaussian construction (an illustration, not the paper's stated procedure). Take z = 2.8 and an independent noise draw w = 0.4 from N(0,1). Form z1 = (z + w)/sqrt(2) and z2 = (z - w)/sqrt(2), and convert each to a one-sided p-value. Then compute Cov(z + w, z - w) when z and w are independent with variance 1.",
      expectedOutcome:
        "The original p is about 0.0026. z1 = 3.2/1.414 is about 2.263 with p1 about 0.012, and z2 = 2.4/1.414 is about 1.697 with p2 about 0.045. The covariance is Var(z) - Var(w) = 1 - 1 = 0, and uncorrelated jointly normal variables are independent, so under the null p1 and p2 are independent uniforms.",
      hint: "Dividing by sqrt(2) restores unit variance: Var(z + w) = 2.",
      conceptsExplored: ["data-science-selective-inference-pvalue-fission"],
    },
    {
      instruction:
        "Rerun step 1 with the split. For each of the 1000 null z-scores draw its own w, form p1 and p2, keep the results with p1 at most 0.05, and test the kept ones with p2 at level 0.05. Plot a histogram of p2 among the kept results.",
      expectedOutcome:
        "About 50 are kept again, but now only about 5% of them (two or three) are rejected, and the histogram of p2 among the kept results is flat. Selection on p1 tells you nothing about p2 under the null, so p2 is still a valid p-value given selection.",
      hint: "Compare with step 1, where the kept p-values were all below 0.05 by construction.",
      conceptsExplored: ["data-science-selective-inference-pvalue-fission"],
    },
    {
      instruction:
        "Price the split. Suppose the true z-score has mean 3, so z is N(3,1). Find the mean of z1 and the probability of being selected (z1 above 1.645), and compare with selecting on the unsplit z. Then consider the unequal split z + g w and z - w/g with g = 0.5: check the covariance and find the share of information each part receives, 1/(1 + g^2) and g^2/(1 + g^2).",
      expectedOutcome:
        "z1 has mean 3/sqrt(2), about 2.12, so the selection probability is about 0.68 against about 0.91 for the unsplit z: splitting spends power. For the unequal split the covariance is 1 - g x (1/g) = 0 for any g, and g = 0.5 gives shares 0.8 for selection and 0.2 for inference, which sum to 1.",
      hint: "The shares are the squared means of the two parts after each is rescaled to unit variance, relative to the squared mean of z.",
      conceptsExplored: ["data-science-selective-inference-pvalue-fission"],
    },
    {
      instruction:
        "Sort the two repairs into randomized and non-randomized, and say why a split built from z-scores is only guaranteed to be independent under the null when all you hold is a p-value. Then read the abstract of arXiv 2611.07459 and list what the paper adds.",
      expectedOutcome:
        "Conditioning (step 2) is non-randomized; splitting (step 3) is randomized because it uses the draw w. A p-value converts to an exactly N(0,1) z-score only under the null, so that is where independence is assured. The paper gives a simple procedure to decompose a p-value into a selection component and an inference component independent under the null hypothesis; tests motivated by data thinning, fission and carving that control the Type 1 error rate conditional on selection using only the p-values rather than the full data; confidence intervals attaining the nominal conditional coverage with corresponding estimators; reported theoretical and empirical advantages over existing randomized and non-randomized approaches in the file drawer problem, the winner's curse and sequential testing; and an application to publicly-available p-values from the UK Biobank.",
      hint: "Working from p-values alone matters when the full data are not available and only published p-values are.",
      conceptsExplored: ["data-science-selective-inference-pvalue-fission","data-science-sequential-testing-by-betting"],
    },
  ],
};
