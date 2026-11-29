/**
 * Extreme-Value Causal Identification try-session (October-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/extreme-value-causal-identification
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const extremeValueCausalIdentificationSession: TrySessionDefinition = {
  id: "data-science-extreme-value-causal-identification-first-steps",
  title: "Reading a Causal Slope off the Extremes",
  description:
    "Build a small linear system with a hidden confounder, see regression fail, then find the two rays that extreme observations fall on and use a safeguard variable to keep the right one. The session ends with the light-tailed limit the cited paper reports.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write the system X = H + Ex, Y = 2 X + 3 H + Ey, S = H + Es, where H is unobserved and H, Ex, Ey, Es are independent. The causal effect of X on Y is 2. Assuming H and Ex have the same finite variance, compute the slope that regressing Y on X converges to.",
      expectedOutcome:
        "Cov(X, Y) = 2 Var(X) + 3 Var(H) and Var(X) = Var(H) + Var(Ex) = 2 Var(H), so the regression slope converges to 2 + 3/2 = 3.5, not 2. The hidden H raises X and Y together, and regression cannot separate that from the effect of X.",
      hint: "Cov(X, H) = Var(H), because Ex is independent of H.",
      conceptsExplored: ["data-science-extreme-value-causal-identification","data-correlation","math-correlation-causation"],
    },
    {
      instruction:
        "Learn how heavy-tailed sums get large. Let V have P(V above t) = t to the power -2 for t at least 1. Compare two ways a sum of two independent copies could reach about 100: one given term alone above 100, counted for either term as 2 P(V above 100), and both terms above 50, P(V above 50) squared. Then make the analogous comparison for standard normal terms: 2 P(Z above 6) against P(Z above 3) squared.",
      expectedOutcome:
        "For the power law, 2 times 0.0001 = 0.0002 against 0.0004 squared = 0.00000016: one big term is 1250 times more likely than two half-sized ones. For the normal, 2 times 9.87e-10 = 1.97e-9 against 0.00135 squared = 1.82e-6: two moderate terms are about 920 times more likely than one big one. Heavy-tailed extremes have a single culprit; Gaussian extremes are shared.",
      hint: "50 to the power -2 is 1/2500 = 0.0004. For the normal, P(Z above 3) is about 0.00135 and P(Z above 6) is about 9.87e-10.",
      conceptsExplored: ["data-science-extreme-value-causal-identification","math-tail-integral-moment-representation","data-normal-distribution"],
    },
    {
      instruction:
        "Trace each single culprit through the system of step 1. Case A: Ex = 100 and H = Ey = Es = 1. Case B: H = 100 and Ex = Ey = Es = 1. Compute X, Y, S and the ratio Y / X in each case.",
      expectedOutcome:
        "Case A: X = 101, Y = 202 + 3 + 1 = 206, S = 2, ratio 2.04. Case B: X = 101, Y = 202 + 300 + 1 = 503, S = 101, ratio 4.98. Both cases have the same extreme treatment value, but they lie on two different rays, one of slope 2 (the causal effect) and one of slope 5 (effect plus confounding), and only in case B is the safeguard S extreme.",
      hint: "As the big shock grows, the two ratios tend to exactly 2 and exactly 5.",
      conceptsExplored: ["data-science-extreme-value-causal-identification"],
    },
    {
      instruction:
        "Simulate it. Draw one million rows with H, Ex, Ey, Es from the power law of step 2 (in numpy, rng.pareto(2.0, n) + 1). Take the rows whose X is above its 0.999 quantile and look at their ratios Y / X. Then keep only those of these rows whose S is below the 0.9 quantile of S, and take the median ratio.",
      expectedOutcome:
        "About 1000 rows pass the X cut, and their ratios split roughly half and half into a cluster near 2.1 and a cluster near 4.96, the two rays of step 3. Requiring a non-extreme S leaves about 440 rows, give or take a few dozen, essentially all from the lower cluster, with a median ratio of about 2.09. The small excess over 2 is the ordinary-sized H and Ey divided by a large X; it shrinks as the X cut is raised.",
      hint: "Plot Y against X for the extreme rows before filtering: the two rays are visible by eye.",
      conceptsExplored: ["data-science-extreme-value-causal-identification"],
    },
    {
      instruction:
        "Repeat step 4 with standard normal noise in place of the power law, keeping every other line of the program unchanged.",
      expectedOutcome:
        "The ratios of the extreme rows no longer form two clusters; they spread around 3.5, the regression slope of step 1. After the safeguard filter the median ratio is about 3.2, still far from 2. With light tails an extreme X is typically built from a moderately large H and a moderately large Ex together, so there is no single culprit to screen out: the safeguard filter drops about two thirds of the extreme rows, but the rows that pass still carry a sizeable H, and the selection does not remove the confounding.",
      hint: "For normal noise with equal variances, the expected value of H given X = t is t / 2.",
      conceptsExplored: ["data-science-extreme-value-causal-identification","data-normal-distribution"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2610.34002 and name its parts in your toy system. What is the key assumption, what is a safeguard, what does the selection achieve, and what limitation is reported? Which familiar structures does the abstract say the framework contains?",
      expectedOutcome:
        "Key assumption: extreme propagation, meaning that when an unobserved confounder takes an extreme value, some observed variable in the system, called a safeguard, will become extreme with large probability; in the toy system S is a safeguard for H. Selecting extreme treatment observations while safeguards remain non-extreme makes confounding asymptotically negligible relative to the treatment; the authors call this certification, and it isolates the extremal ray whose slope equals the causal effect, the slope-2 ray of step 3. The framework includes valid-instrument and double-proxy structures as special cases, as well as confounded instruments that are invalid in most approaches that do not exploit heavy tails. The reported limitation is in light-tailed regimes, where cancellation can conceal extreme confounding from the safeguards; step 5 is your own illustration that light tails defeat the selection, not the paper's example. The abstract also reports recovering the ground-truth flow in a river discharge application.",
      hint: "The abstract also derives graphical conditions: they specify which latent confounders must be monitored by safeguards.",
      conceptsExplored: ["data-science-extreme-value-causal-identification","data-science-proximal-causal-inference-bridge-functions","data-science-invalid-instrument-plurality-identification"],
    },
  ],
};
