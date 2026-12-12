/**
 * Diversity Metric Axiom Audit try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/diversity-metric-axiom-audit
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const diversityMetricAxiomAuditSession: TrySessionDefinition = {
  id: "data-science-diversity-metric-axiom-audit-first-steps",
  title: "Auditing a Diversity Metric Before Trusting It",
  description:
    "Take four simple diversity metrics on a one-trait community, state the properties a diversity measure must have, and find by hand which metric breaks which property. Then compare your table with the audit reported in the cited paper.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A community has two species with trait values 0 and 10 (one trait, distance = absolute difference). Compute four metrics: richness (number of species), range (max minus min), sum of pairwise distances, and mean pairwise distance.",
      expectedOutcome:
        "Richness = 2, range = 10, sum of pairwise distances = 10, mean pairwise distance = 10. There is one pair, so the sum and the mean coincide.",
      hint: "With n species there are n(n-1)/2 pairs.",
      conceptsExplored: ["data-science-diversity-metric-axiom-audit","data-measures-of-spread"],
    },
    {
      instruction:
        "State set monotonicity: adding a novel species should increase diversity. Add a species with trait value 5 and recompute all four metrics. Which metrics violate the property?",
      expectedOutcome:
        "Richness = 3 (up), range = 10 (unchanged), sum = 5 + 5 + 10 = 20 (up), mean pairwise distance = 20/3, about 6.67 (down from 10). Range and mean pairwise distance violate set monotonicity: one ignores the new species and the other reports a loss of diversity when a species was gained.",
      hint: "The three pairs are (0,5), (5,10) and (0,10).",
      conceptsExplored: ["data-science-diversity-metric-axiom-audit","data-measures-of-spread"],
    },
    {
      instruction:
        "State distance monotonicity: the increase should grow with the newcomer's dissimilarity. Starting again from {0, 10}, add a species at 12, and separately a species at 20. Compare the gain in richness and in the sum of pairwise distances.",
      expectedOutcome:
        "Richness rises by 1 in both cases, so it violates distance monotonicity. The sum goes from 10 to 10 + 12 + 2 = 24 with the species at 12 and to 10 + 20 + 10 = 40 with the species at 20: gains of 14 and 30, so the sum respects the property here.",
      hint: "For the sum, the gain is the new value minus 10; for richness, it is the new value minus 2.",
      conceptsExplored: ["data-science-diversity-metric-axiom-audit"],
    },
    {
      instruction:
        "State the redundancy requirement: adding a perfectly redundant species should not increase diversity. Starting from {0, 10}, add a second species with trait value 0 and recompute the four metrics.",
      expectedOutcome:
        "Richness = 3 (up from 2) and the sum = 0 + 10 + 10 = 20 (up from 10), so both increase on a redundant addition and fail. Range stays 10 and passes. Mean pairwise distance falls to 20/3, about 6.67; it does not increase, but it reports a change when nothing functional changed.",
      hint: "The duplicate is at distance 0 from its twin and distance 10 from the other species.",
      conceptsExplored: ["data-science-diversity-metric-axiom-audit"],
    },
    {
      instruction:
        "Test loss of a rare, functionally extreme species. Species at traits 0, 10 and 20 have relative abundances 0.495, 0.495 and 0.01. Compute the abundance-weighted pairwise distance Q = sum over pairs of p_i * p_j * d_ij. Remove the species at 20, renormalize to 0.5 and 0.5, and recompute Q and the range.",
      expectedOutcome:
        "Before: 0.495*0.495*10 + 0.495*0.01*20 + 0.495*0.01*10 = 2.45025 + 0.099 + 0.0495 = 2.59875. After: 0.5*0.5*10 = 2.5. Q falls by about 3.8% while the range of traits present halves from 20 to 10. An abundance-weighted metric barely registers the loss of the extreme species.",
      hint: "A species with abundance 0.01 enters every one of its pair terms multiplied by 0.01.",
      conceptsExplored: ["data-science-diversity-metric-axiom-audit"],
    },
    {
      instruction:
        "Collect one failure per metric from steps 2 to 4 for the four metrics: richness, range, sum of pairwise distances and mean pairwise distance. Does any metric come through with no failure? Then compare with the audit reported in arXiv 2506.17839.",
      expectedOutcome:
        "None comes through clean: richness fails distance monotonicity and redundancy, range fails set monotonicity, the sum fails redundancy, and mean pairwise distance fails set monotonicity. The paper reports the same pattern at scale for metrics in real use: of fifteen widely used functional diversity metrics, none fully satisfy all the established requirements and all fail in at least one of six synthetic ecosystem scenarios; almost all violate set monotonicity and distance monotonicity, and the abstract adds that metrics fail to decline when rare, functionally extreme species are lost and even increase when a perfectly redundant species is added.",
      hint: "The four toy metrics here are our own illustrations; the abstract does not name the fifteen metrics it tested.",
      conceptsExplored: ["data-science-diversity-metric-axiom-audit","data-science-plasmode-benchmark-validity-limits"],
    },
  ],
};
