/**
 * Digital Predistortion PA Linearization -- electronics concept (July-2026 arXiv, analog-systems wing).
 *
 * Source: arXiv:2607.15441 (2026).
 *
 * @module departments/electronics/concepts/analog-systems/digital-predistortion-pa-linearization
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 86 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const digitalPredistortionPaLinearization: RosettaConcept = {
  id: "elec-digital-predistortion-pa-linearization",
  name: "Digital Predistortion PA Linearization",
  domain: 'electronics',
  description:
    "Digital predistortion (DPD) linearizes a power amplifier by placing an approximate inverse of its nonlinearity ahead of it in the digital baseband. An efficient amplifier runs near saturation, where gain compresses and phase shifts with the envelope (AM/AM and AM/PM distortion); the predistorter applies the complementary expansion so the cascade behaves as a constant gain. Because bias networks, matching, and device heating make the output depend on past samples, the model needs memory. The classic memory polynomial is y(n) = sum over k, m of a_km*x(n-m)*|x(n-m)|^(k-1); the generalized form adds cross terms between signal and delayed envelopes. Both are linear in their coefficients, so least squares fits them from captured amplifier data. Linearization quality trades against predistorter computation, which grows with bandwidth. One study (arXiv 2607.15441, 2026) proposes a feature-selection neural-network predistorter whose inputs are chosen offline with LASSO and MRMR, and on measured wideband FR3 power amplifier datasets demonstrates up to 30% reduction in computational complexity while maintaining comparable linearization performance. Distinct from the Doherty concept, an analog architecture for back-off efficiency that names predistortion only as its companion, this concept is the digital linearizer itself. DPD is standard practice in cellular base-station transmitters.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elec-doherty-power-amplifier",
      description: "The Doherty amplifier buys back-off efficiency with a nonlinear Class-C peaking stage, and digital predistortion is the linearizer it is paired with to meet adjacent-channel leakage limits.",
    },
    {
      type: "analogy",
      targetId: "elec-feedback-linearization",
      description: "Both cancel a modeled nonlinearity with its inverse so the remainder looks linear; feedback linearization does it inside a state-feedback loop, predistortion in the forward signal path, and each is only as good as its model.",
    },
    {
      type: "dependency",
      targetId: "elec-data-conversion-dsp",
      description: "The predistorter is a discrete-time nonlinear filter running ahead of the transmit DAC and trained from ADC captures of the amplifier output, so sampling and converter fundamentals underlie it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
