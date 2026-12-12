/**
 * Feedback Noise Suppression Boundary -- electronics concept (arXiv 18-month scan 3 2025-2026, noise wing).
 *
 * Source: arXiv:2509.01850 (2025).
 *
 * @module departments/electronics/concepts/noise/feedback-noise-suppression-boundary
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 122 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const feedbackNoiseSuppressionBoundary: RosettaConcept = {
  id: "elec-feedback-noise-suppression-boundary",
  name: "Feedback Noise Suppression Boundary",
  domain: 'electronics',
  description:
    "Feedback does not suppress noise in general; it suppresses only sources whose path to the output runs through the loop's correction. With loop gain L, a fluctuation generated inside the element the loop senses and corrects acts like any disturbance and reaches the output divided by 1 + L. A source entering where the signal enters, or in a part the loop does not correct, looks like drive and passes at full size however large L becomes. An op-amp shows both: feedback reduces output-stage distortion by 1 + L, yet input-referred noise is amplified with the signal. A Thevenin-equivalent analysis of AC-biased transition-edge sensor bolometers shows that electrothermal feedback suppresses Johnson noise from the bolometer resistance but provides no suppression of Johnson noise from external series resistance; in the limit of high loop gain, the bolometer contribution vanishes while the parasitic contribution remains unsuppressed (arXiv 2509.01850, 2025). Distinct from the Bode sensitivity integral, which budgets how much a loop attenuates the disturbances it acts on across frequency, this decides which sources that attenuation applies to at all. Tracing each source's path to the output is the first step in the noise budget of any feedback-operated sensor, amplifier or regulator.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elec-bode-sensitivity-integral-conservation",
      description: "The sensitivity S = 1/(1 + L) sets how strongly the loop attenuates a source inside it at each frequency; the location rule decides which sources S applies to at all.",
    },
    {
      type: "dependency",
      targetId: "elec-feedback-stability",
      description: "Closed-loop gain A/(1 + A*beta) explains why feedback reduces errors generated inside the loop; the boundary rule extends that reasoning to noise and marks where the reduction stops.",
    },
    {
      type: "cross-reference",
      targetId: "elc-1.6-strain-gauge-noise-budget",
      description: "A noise budget like the strain-gauge bridge budget tallies each source's contribution; the boundary rule says to trace each source through any feedback loop first, since external sources get no loop reduction.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
