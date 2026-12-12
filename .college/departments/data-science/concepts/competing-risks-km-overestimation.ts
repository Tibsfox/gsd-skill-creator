/**
 * Competing Risks KM Overestimation -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2611.14457 (2026).
 *
 * @module departments/data-science/concepts/competing-risks-km-overestimation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 128 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const competingRisksKmOverestimation: RosettaConcept = {
  id: "data-science-competing-risks-km-overestimation",
  name: "Competing Risks KM Overestimation",
  domain: 'data-science',
  description:
    "Competing risks arise when each subject can experience one of several mutually exclusive events, and the real-world risk of event k by time t is its cumulative incidence: the probability that event k, rather than a competing event, has occurred by t. Censoring the competing events and reporting one minus Kaplan-Meier treats those subjects as if they could still have event k later, so the naive risk is never below the Aalen-Johansen cumulative incidence estimate, and the naive curves for all causes can sum to more than the all-cause risk. Espuny-Pujol treats this overestimation as a statistical quantity in its own right (arXiv 2611.14457, 2026): competing event frequency alone is insufficient to characterise it, an event ordering theory describes how temporal event allocation influences it, a closed-form Total Overestimation Diagnostic (TOD) quantifies total KM overestimation directly from routine survival analysis output, and Product Limit Error Equivalence shows that inference for TOD reduces exactly to ordinary overall survival estimation. Distinct from target trial estimand specification, which fixes the estimand through a trial protocol before any estimator is chosen, this concept measures how far censoring a competing event lifts Kaplan-Meier risk above cumulative incidence.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python's lifelines makes the contrast concrete: KaplanMeierFitter fitted with competing events coded as censored gives the naive 1 - S(t), while AalenJohansenFitter fitted on the same durations and cause codes with event_of_interest=1 gives the cumulative incidence. Plotting both shows the naive curve above, and adding the naive curves over causes shows them exceeding the all-cause risk from an ordinary all-cause fit.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the cohort is a std::vector of {time, cause} structs sorted with std::sort. One pass over distinct event times with risk set n updates three accumulators: all-cause survival S *= 1 - d/n, the naive product for cause k *= 1 - d_k/n, and the cumulative incidence F_k += S_before * d_k/n. Printing them side by side shows the naive and cumulative-incidence curves part only after a competing event.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a cohort is an immutable List of records pairing a Nat time with a Cause, a sum type such as Event, Competing or Censored. A fold over the time-sorted list carries the risk set and the three estimates in a record. Because the cause is a type and not a numeric code, the naive estimator must explicitly map Competing to Censored, which makes the modelling choice visible and testable with test> watches.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-target-trial-estimand-specification",
      description: "A target trial protocol fixes the estimand, including its outcome and end of follow-up, before any estimator is chosen; this concept measures how far a Kaplan-Meier answer that censors the competing event sits above the real-world cumulative incidence when that choice is left implicit.",
    },
    {
      type: "dependency",
      targetId: "data-probability-basics",
      description: "The addition rule for mutually exclusive events makes cause-specific cumulative incidences sum to the all-cause risk, a constraint that one-minus-Kaplan-Meier curves computed cause by cause, with the other causes censored, can violate.",
    },
    {
      type: "analogy",
      targetId: "data-science-support-restriction-joint-outcome-identification",
      description: "Potential-outcome data fix each marginal law but not the joint; competing-risks data likewise fix the cumulative incidences but not the risk in a world without the competing event unless latent event times are assumed independent.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-claim-design-guarantee-alignment",
      description: "Reporting one minus Kaplan-Meier as the real-world probability of an event is a claim that the censoring analysis does not license; the cumulative incidence is the estimator aligned with that claim.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
