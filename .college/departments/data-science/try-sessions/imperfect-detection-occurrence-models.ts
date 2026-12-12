/**
 * Imperfect Detection Occurrence Models try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/imperfect-detection-occurrence-models
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const imperfectDetectionOccurrenceModelsSession: TrySessionDefinition = {
  id: "data-science-imperfect-detection-occurrence-models-first-steps",
  title: "Imperfect Detection: When a Record Is Not a Presence",
  description:
    "Work with one site and a few visits to see why a non-detection is not an absence, why one visit cannot separate occupancy from detection, and why false positives need an assumption that only a prior can supply for detection-only data.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take one site where the species is present with probability psi = 0.6 and, if present, is detected on a single visit with probability p = 0.5; assume no false positives. Compute the probability of a detection, then use Bayes' rule to find the probability the species is present given that the visit found nothing.",
      expectedOutcome:
        "P(detection) = 0.6 x 0.5 = 0.30, so P(no detection) = 0.70. P(present | no detection) = 0.6 x 0.5 / 0.70 = 0.30 / 0.70, about 0.43. A blank survey still leaves a 43% chance the species is there: a non-detection is not an absence.",
      hint: "The numerator is psi(1 - p): present but missed. The denominator adds the absent case, 1 - psi.",
      conceptsExplored: ["data-science-imperfect-detection-occurrence-models","data-probability-basics"],
    },
    {
      instruction:
        "Stay with one visit per site. Compute P(detection) for three different worlds: (psi, p) = (0.6, 0.5), (0.75, 0.4) and (0.3, 1.0). What can single-visit data, however many sites you survey, tell you about psi and p separately?",
      expectedOutcome:
        "All three give P(detection) = 0.30, since 0.6 x 0.5 = 0.75 x 0.4 = 0.3 x 1.0 = 0.30. With one visit and constant probabilities the data see only the product psi*p, so occupancy and detection are confounded: the single-visit (DN-1) design cannot separate them without further assumptions.",
      hint: "Any pair on the curve psi*p = 0.30 fits the data equally well; the likelihood has a flat ridge, not a peak.",
      conceptsExplored: ["data-science-imperfect-detection-occurrence-models","data-sampling-methods"],
    },
    {
      instruction:
        "Now visit every site twice, visits independent given presence. For (psi, p) = (0.6, 0.5) and (0.75, 0.4), compute the probability that a site has two detections, exactly one, and none. Then, for the first world, recover p from the ratio P(two)/P(exactly one) = p / (2(1 - p)) and psi from P(two) = psi p^2. Finally compute P(present | no detection on both visits).",
      expectedOutcome:
        "World (0.6, 0.5): P(two) = 0.15, P(exactly one) = 0.30, P(none) = 0.6 x 0.25 + 0.4 = 0.55. World (0.75, 0.4): P(two) = 0.12, P(exactly one) = 0.36, P(none) = 0.27 + 0.25 = 0.52. The worlds now differ. The ratio 0.15/0.30 = 0.5 gives p = 0.5, and psi = 0.15 / 0.25 = 0.6. P(present | two blanks) = 0.15 / 0.55, about 0.27, lower than the 0.43 after one blank.",
      hint: "Solve r = p / (2(1 - p)) for p: p = 2r / (1 + 2r). Repeat visits work because only present sites can produce mixed histories such as one detection out of two.",
      conceptsExplored: ["data-science-imperfect-detection-occurrence-models","data-science-repeated-judgment-intraclass-correlation"],
    },
    {
      instruction:
        "Allow false positives: a visit records the species with probability p11 = 0.5 where present and p10 = 0.1 where absent, with psi = 0.6. Compute P(record) for one visit and P(two records) for two visits. Then repeat with the mirror world psi = 0.4, p11 = 0.1, p10 = 0.5. Count unknowns against free frequencies for T = 2.",
      expectedOutcome:
        "Original: one visit 0.6 x 0.5 + 0.4 x 0.1 = 0.34; two records 0.6 x 0.25 + 0.4 x 0.01 = 0.154. Mirror: 0.4 x 0.1 + 0.6 x 0.5 = 0.34 and 0.4 x 0.01 + 0.6 x 0.25 = 0.154, identical. The likelihood is a mixture of two binomials, unchanged by swapping the components for every T, so only an assumption such as p11 > p10 says which component is 'present'. With T = 2 there are also three unknowns (psi, p11, p10) but only two free frequencies.",
      hint: "Write P(y records out of T) = psi Binom(y; T, p11) + (1 - psi) Binom(y; T, p10) and swap psi with 1 - psi and p11 with p10.",
      conceptsExplored: ["data-science-imperfect-detection-occurrence-models","data-science-debiased-inference-multiple-measurements"],
    },
    {
      instruction:
        "Suppose the data are detection-only: a list of places and dates where the species was recorded, with no log of the searches that found nothing. Which piece of information used in the last two steps is now missing, and what must supply the direction that the mirror-world symmetry left open?",
      expectedOutcome:
        "The recorded non-detections are gone, so zeros can no longer be told apart from places nobody searched, and repeat-visit patterns cannot calibrate detection. The label symmetry between 'present' and 'absent' still has to be broken by an assumption. The paper (arXiv 2606.26323) achieves identifiability of its detection-only model through prior distributions that express the natural belief that a species is more likely to be recorded where it is present than where it is absent.",
      hint: "In the mirror world the species is recorded more often where it is absent. A prior putting little weight on that ordering is what rules the mirror out.",
      conceptsExplored: ["data-science-imperfect-detection-occurrence-models","data-sampling-bias"],
    },
    {
      instruction:
        "Classify three data sets in the paper's terms and name the matching modelling tradition: (a) 50 ponds each visited three times, recording frog calls heard or not heard; (b) 200 plots each surveyed once; (c) citizen-science sightings with no record of unsuccessful searches. Say what is identified by the data in each case and what needs a prior.",
      expectedOutcome:
        "(a) is DN-3, traditional occupancy modelling: without false positives, psi and p are identified by the repeat visits. (b) is DN-1, species distribution modelling: with constant probabilities only psi*p is identified. (c) is DO, what the literature calls presence-only data, a name the paper argues is inaccurate (a gloss of our own on why: a record is a detection, and step 4 showed detections can be false positives). The paper argues all three are special cases of a single hierarchical observation process, and its DO model accounts for both false positive and false negative detection errors, with identifiability coming through a prior.",
      hint: "Ask of each design: were non-detections recorded, and was any site visited more than once?",
      conceptsExplored: ["data-science-imperfect-detection-occurrence-models","data-sampling-methods","data-data-quality"],
    },
  ],
};
