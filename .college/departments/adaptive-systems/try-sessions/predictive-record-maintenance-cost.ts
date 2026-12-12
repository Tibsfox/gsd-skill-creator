/**
 * Predictive Record Maintenance Cost try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/predictive-record-maintenance-cost
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const predictiveRecordMaintenanceCostSession: TrySessionDefinition = {
  id: "adaptive-systems-predictive-record-maintenance-cost-first-steps",
  title: "Keeping a Record: The Price of Prediction from Rare Samples",
  description:
    "Estimate with a heuristic two-state picture why holding a predictive record between rare samples costs work growing like ln(gamma/f), then compare low-power scalings of predictive information against the bounds Dobrynin and Stroujkova establish (arXiv 2611.20248, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a two-state memory that copies a sensor sampled f times per second, in an environment that switches at rate gamma with f much smaller than gamma. In a heuristic picture, a new reading must be written within about 1/gamma, so the flip rate toward the sensor's value must be about gamma, while a false record should be rare over a gap of 1/f, so the flip rate away from it must be at most about f. For gamma/f = 100, what ratio of these two rates is needed?",
      expectedOutcome:
        "The rate toward the sensor's value must exceed the rate away from it by a factor of at least about 100. A fast response and a durable record are competing demands on the same pair of states.",
      hint: "The environment forgets its state on a time of order 1/gamma, so a slow write records stale information.",
      conceptsExplored: ["adaptive-systems-predictive-record-maintenance-cost"],
    },
    {
      instruction:
        "Local detailed balance ties a rate ratio to energy: if the sensor tilts the memory by an energy bias dE, the rate into the favoured state exceeds the reverse rate by exp(dE/kBT). Find the bias needed for a ratio of 100, in kBT and in joules at T = 298 K, where kBT ≈ 4.11 x 10^-21 J.",
      expectedOutcome:
        "dE = kBT ln 100 ≈ 4.61 kBT ≈ 1.89 x 10^-20 J. Each time the sensor changes, the tilt reverses and the memory relaxes down this bias, dissipating roughly dE, so the toy gives a cost of order kBT ln(gamma/f) per sensor change, the same scale the paper finds for retaining a finite fraction of the predictive information.",
      hint: "ln 100 = 2 ln 10 ≈ 4.605.",
      conceptsExplored: ["adaptive-systems-predictive-record-maintenance-cost"],
    },
    {
      instruction:
        "Make the sampling 100 times rarer, gamma/f = 10^4, and recompute. How does the cost per sensor change scale with how rare the samples are?",
      expectedOutcome:
        "kBT ln 10^4 ≈ 9.21 kBT ≈ 3.79 x 10^-20 J, twice the previous cost: every hundredfold reduction in sampling adds about 4.61 kBT, so the cost per change grows only logarithmically in gamma/f, but it never stops growing.",
      hint: "ln(10^4) = 2 ln(100).",
      conceptsExplored: ["adaptive-systems-predictive-record-maintenance-cost"],
    },
    {
      instruction:
        "Turn cost into power. With gamma/f = 100 and a sensor that changes 5 times per second, estimate the power. Then combine predictive information I proportional to f (the ideal observer) with power P proportional to f ln(gamma/f), assuming the sensor's change rate scales with f, and see how I depends on P.",
      expectedOutcome:
        "Power is about 5 x 4.61 ≈ 23 kBT per second, an order-of-magnitude estimate. Eliminating f gives I proportional to P/ln(gamma/f), and since f itself scales with P up to a logarithm, the denominator becomes the log of a reference power over P: the shape P/ln(P_ref/P) of the paper's universal low-power bound.",
      hint: "This is a consistency check on the shape, not the paper's proof; it carries no constants.",
      conceptsExplored: ["adaptive-systems-predictive-record-maintenance-cost"],
    },
    {
      instruction:
        "Compare low-power scalings. Measure P in units of P_ref, set every other constant to 1, and evaluate P/ln(1/P) and P^2 at P = 0.01 and P = 0.001. Then halve P from 0.01 to 0.005 and compare how each falls.",
      expectedOutcome:
        "At P = 0.01: 0.00217 versus 0.0001, about 22 times more. At P = 0.001: 0.000145 versus 0.000001, about 145 times more. Halving P multiplies P/ln(1/P) by about 0.43 but P^2 by 0.25. The constants are arbitrary, so only the trend counts: the ratio 1/(P ln(1/P)) grows without limit as power falls.",
      hint: "ln 100 ≈ 4.605, ln 200 ≈ 5.298, ln 1000 ≈ 6.908.",
      conceptsExplored: ["adaptive-systems-predictive-record-maintenance-cost"],
    },
    {
      instruction:
        "State the paper's architecture result with its conditions, and say what it means for a designer choosing the number of memory states.",
      expectedOutcome:
        "With bounded transition rates and readout from the memory alone, two-state memories are limited to P^2 scaling, whereas a three-state memory is sufficient to attain the optimal logarithmic scaling. The bound P/ln(P_ref/P) holds uniformly over any finite number of memory states and independently of network topology and memory relaxation times, so extra states can reach it but not beat it; step 5 shows how large the advantage of the third state becomes at low power.",
      hint: "Keep both qualifiers, bounded transition rates and readout from the memory alone, attached to the P^2 limit.",
      conceptsExplored: ["adaptive-systems-predictive-record-maintenance-cost"],
    },
    {
      instruction:
        "Place the result beside its neighbours, the thermodynamic lag-error bound and Landauer's erasure bound, and say what kind of cost each one prices.",
      expectedOutcome:
        "The lag-error bound concerns a system relaxing toward an input-set state and trades entropy production against memory time; Landauer's bound prices erasing information. This concept prices maintenance: keeping a predictive record useful between rare observations takes work of order kBT ln(gamma/f) per sensor change, a thermodynamic distinction between acquiring information and maintaining a useful record of a changing environment.",
      hint: "Ask of each bound whether it charges for computing, for erasing or for keeping.",
      conceptsExplored: ["adaptive-systems-predictive-record-maintenance-cost","adaptive-systems-thermodynamic-lag-error-bound","elec-landauer-erasure-bound"],
    },
  ],
};
