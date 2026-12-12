/**
 * Specification Agreement Band try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/specification-agreement-band
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const specificationAgreementBandSession: TrySessionDefinition = {
  id: "data-science-specification-agreement-band-first-steps",
  title: "Specification Agreement Band: How Much Do Analyses Really Disagree?",
  description:
    "Compute the shortest-interval width for a few specification effects, see how sampling noise and selection inflate apparent disagreement, and bound the width from simultaneous intervals before reading the paper's headline.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Four specifications of one analysis have population effects 200, 700, 900 and 1600 dollars, each with weight 1/4. Find the width of the smallest interval containing weight at least 1/2, at least 3/4, and all of the weight.",
      expectedOutcome:
        "Weight 1/2 needs two effects; the closest pair is 700 and 900, width 200. Weight 3/4 needs three; 200 to 900 gives 700, beating 700 to 1600 at 900. All four give the full range, 1400. The width never decreases as the required weight rises.",
      hint: "After sorting, the shortest interval always covers a run of neighbouring effects, so slide a window over the sorted list.",
      conceptsExplored: ["data-science-specification-agreement-band","data-measures-of-spread"],
    },
    {
      instruction:
        "Keep the effects but give them weights 0.1, 0.2, 0.2 and 0.5 (the 1600 specification counts most). Recompute the width for weight at least 0.5 and at least 0.6. Then take three equal-weight effects 200, 400 and 600 and find the width for weight at least 2/3: which subset achieves it?",
      expectedOutcome:
        "With the uneven weights, the 1600 specification alone carries 0.5, so the width is 0; at 0.6 the cheapest cover is 900 and 1600, width 700. In the three-effect case both {200, 400} and {400, 600} give width 200: the width is well defined although the optimal subset is not unique, and no specification served as a reference.",
      hint: "The estimand is a number about the whole collection, not a choice of winning specification.",
      conceptsExplored: ["data-science-specification-agreement-band"],
    },
    {
      instruction:
        "Now suppose all four specifications share the same population effect, 800, but each estimate has standard error 100. What full range should you expect to see in the estimates if their errors are independent? What if every pair of errors has correlation 0.75, as happens when the specifications reuse the same data?",
      expectedOutcome:
        "The expected range of 4 independent standard normals is about 2.059, so about 206 dollars of apparent disagreement appears with zero real disagreement. With correlation 0.75 each difference has standard deviation 100 x sqrt(2 x 0.25), and the expected range scales by sqrt(0.25) = 0.5, to about 103 dollars. Shared data make contrasts between specifications more precise than separate intervals suggest.",
      hint: "Write each error as sqrt(rho) times a shared term plus sqrt(1 - rho) times its own term; the shared term cancels in every difference.",
      conceptsExplored: ["data-science-specification-agreement-band","data-normal-distribution"],
    },
    {
      instruction:
        "In the identical-effects case, an analyst picks the largest of the four independent estimates and reports an ordinary 95 percent interval, estimate plus or minus 1.96 x 100, for that specification. How often does this interval miss the true effect?",
      expectedOutcome:
        "The interval lies wholly above 800 whenever the maximum exceeds 800 + 196 = 996, which has probability 1 - 0.975^4, about 0.096; it lies wholly below 800 only if all four estimates fall under 604, which is negligible. So it misses about 9.6 percent of the time instead of 5: pointwise intervals on selected extremes undercover.",
      hint: "The maximum is below a threshold only when all four estimates are.",
      conceptsExplored: ["data-science-specification-agreement-band","data-science-selective-inference-pvalue-fission","data-confidence-intervals"],
    },
    {
      instruction:
        "Return to estimates 200, 700, 900 and 1600 with standard error 100 and equal weights. Bonferroni intervals at joint level 95 percent use z of about 2.50 (0.05/8 in each tail), so each half-width is 250. Every configuration of effects inside these four intervals is plausible together. Find the smallest full range and the smallest half-weight width any such configuration allows.",
      expectedOutcome:
        "The intervals are [-50, 450], [450, 950], [650, 1150] and [1350, 1850]. The full range is at least 1350 - 450 = 900. For half weight, the second and third intervals overlap from 650 to 950, so the smallest width is 0: these data cannot rule out exact agreement of two specifications, although the point estimate of that width is 200.",
      hint: "For a fixed subset, the smallest possible spread is the largest lower end minus the smallest upper end, or 0 if that is negative.",
      conceptsExplored: ["data-science-specification-agreement-band","data-confidence-intervals"],
    },
    {
      instruction:
        "Now find the largest values inside the same intervals. For the full range, push the extremes apart. For the half-weight width you must maximize the smallest gap between neighbours: try placing the effects at -50, x, 1150 and 1850 and choose x in [450, 950].",
      expectedOutcome:
        "The full range can reach 1850 - (-50) = 1900, so its band is [900, 1900] around the estimate 1400. For half weight, the gaps are x + 50, 1150 - x and 700; x = 550 balances the first two at 600, so the largest half-weight width is 600 and its band is [0, 600]. Raising x widens one pair while narrowing the next: subsets compete within one configuration.",
      hint: "This competition among subsets is what makes the upper endpoint harder than the lower one.",
      conceptsExplored: ["data-science-specification-agreement-band"],
    },
    {
      instruction:
        "Connect to Chatterjee (arXiv 2611.40373, 2026). Using the abstract, say how the two endpoints are computed, what the bands do not require, what the simulations show, and what the earnings application found.",
      expectedOutcome:
        "The lower endpoint is determined by shortest paths and a weighted maximum-flow problem, and the sharp upper endpoint is characterized via linear programs; it must account for competing subsets within a common feasible configuration. The bands require neither a reference analysis nor a unique optimal subset; simulations illustrate the advantage of paired contrasts and the failure of selected pointwise intervals. In experimental earnings data, the nominal band supports agreement on at least half of the outcome definitions within 1,000 dollars, although the estimated full range is 1,395 dollars.",
      hint: "As in your worked example, a wide full range and close agreement among half the specifications can hold at once.",
      conceptsExplored: ["data-science-specification-agreement-band","data-science-identification-multiplicity-triangulation","data-science-multiverse-decision-importance"],
    },
  ],
};
