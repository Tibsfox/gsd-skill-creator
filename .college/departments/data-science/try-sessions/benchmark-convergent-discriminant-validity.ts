/**
 * Benchmark Convergent Discriminant Validity try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/benchmark-convergent-discriminant-validity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const benchmarkConvergentDiscriminantValiditySession: TrySessionDefinition = {
  id: "data-science-benchmark-convergent-discriminant-validity-first-steps",
  title: "Convergent and Discriminant Validity: Does the Benchmark Measure Its Name",
  description:
    "Rank five models on four toy benchmarks, compute six rank correlations by hand, and read from the pattern which benchmark does not measure what its label says.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Five models A to E are ranked (1 = best) on two benchmarks both labeled reasoning. R1 ranks them 1, 2, 3, 4, 5 and R2 ranks them 2, 1, 3, 5, 4. Compute Spearman's rho = 1 - 6 * (sum of squared rank differences) / (n(n^2 - 1)) with n = 5.",
      expectedOutcome:
        "The squared rank differences are 1, 1, 0, 1, 1, which sum to 4, and rho = 1 - 24/120 = 0.8. Two benchmarks with the same assigned concept order the models almost identically: that is convergent evidence.",
      hint: "With n = 5 the formula simplifies to rho = 1 - (sum of squared differences) / 20.",
      conceptsExplored: ["data-science-benchmark-convergent-discriminant-validity","data-correlation"],
    },
    {
      instruction:
        "Add two benchmarks both labeled safety. S1 ranks A to E as 3, 5, 2, 4, 1 and S2 ranks them 1, 3, 2, 5, 4. Compute rho for S1 with S2. Compare it with the reasoning pair.",
      expectedOutcome:
        "The squared differences are 4, 4, 0, 1, 9, sum 18, so rho = 1 - 18/20 = 0.1. The two safety benchmarks barely agree, against 0.8 for the reasoning pair. Convergent validity fails for the safety label: either the two measure different things or the concept is being defined differently by each.",
      hint: "A weak same-concept correlation does not say which of the two benchmarks is off, only that they cannot both measure one shared thing well.",
      conceptsExplored: ["data-science-benchmark-convergent-discriminant-validity","data-correlation"],
    },
    {
      instruction:
        "Compute the four cross-concept correlations: R1 with S1, R2 with S1, R1 with S2, R2 with S2. Then average them and compare with the two same-concept values.",
      expectedOutcome:
        "Sums of squared differences are 30, 28, 4 and 6, giving rho = -0.5, -0.4, 0.8 and 0.7; their mean is 0.15. Same-concept values are 0.8 (reasoning) and 0.1 (safety). R1 correlates with S2 exactly as strongly (0.8) as with its own partner R2, so the reasoning label does not discriminate from whatever S2 measures.",
      hint: "Discriminant validity is a comparison: same-concept correlations should exceed different-concept ones, not merely be positive.",
      conceptsExplored: ["data-science-benchmark-convergent-discriminant-validity"],
    },
    {
      instruction:
        "Look at S2 alone. Compare its correlation with the benchmark sharing its label (S1) against its average correlation with the two reasoning benchmarks. What does the pattern suggest S2 measures?",
      expectedOutcome:
        "S2 correlates 0.1 with S1 and on average (0.8 + 0.7)/2 = 0.75 with the reasoning benchmarks. It behaves like a third reasoning benchmark carrying a safety label. The correlations cannot prove what S2 measures, but they are evidence that it is not what the label says.",
      hint: "Ask which group S2 would be placed in by someone who saw only the correlation matrix and no labels.",
      conceptsExplored: ["data-science-benchmark-convergent-discriminant-validity","math-correlation-causation"],
    },
    {
      instruction:
        "Now suppose R1, R2 and S2 are all scored as multiple-choice accuracy, while S1 is a rating by a judge. Average the correlations among the three same-format benchmarks and the three correlations that involve S1. Offer a second explanation for the pattern in step 4.",
      expectedOutcome:
        "Same-format pairs: (0.8 + 0.8 + 0.7)/3 = 0.767. Pairs involving S1: (-0.5 - 0.4 + 0.1)/3 = -0.267. Shared score format predicts agreement better than shared concept does here, so S2 may track the reasoning benchmarks because of how it is scored, not only because of what it asks. Method is a rival explanation that the concept labels alone cannot rule out.",
      hint: "Two instruments can agree because they measure the same concept or because they are built the same way; a good design varies both.",
      conceptsExplored: ["data-science-benchmark-convergent-discriminant-validity"],
    },
    {
      instruction:
        "Match your toy results to the cited paper (arXiv 2609.08812), which applies the approach to 56 capability and safety benchmarks across 53 models. Which reported finding corresponds to each of steps 2, 3, 4 and 5?",
      expectedOutcome:
        "Step 2: correlations between model rankings on benchmarks with the same assigned safety concepts are often weak. Step 3: for assigned capability concepts, rankings are often as strongly correlated among benchmarks with the same assigned concept as between benchmarks with different assigned concepts. Step 4: some individual benchmarks correlate more strongly with benchmarks assigned a different concept than with their own; BBQ-accuracy correlates more strongly with benchmarks labeled reasoning than with benchmarks that share its assigned concept, bias. Step 5: in some cases, benchmarks that share design elements (e.g., score format) correlate more strongly than benchmarks with the same assigned concept.",
      hint: "The paper states its findings with hedges such as often and in some cases; the toy numbers illustrate the pattern and are not the paper's values.",
      conceptsExplored: ["data-science-benchmark-convergent-discriminant-validity","data-correlation"],
    },
  ],
};
