/**
 * Haus-Adler Noise Measure -- electronics concept (July-2026 arXiv, noise wing).
 *
 * Source: arXiv:2608.00223 (2026).
 *
 * @module departments/electronics/concepts/noise/haus-adler-noise-measure
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 87 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const hausAdlerNoiseMeasure: RosettaConcept = {
  id: "elec-haus-adler-noise-measure",
  name: "Haus-Adler Noise Measure",
  domain: 'electronics',
  description:
    "Noise measure is the figure of merit that ranks amplifier stages by their effect on the noise of a cascade, not by noise factor alone. The Friis formula F_total = F1 + (F2-1)/G1 + ... shows that the excess noise of a stage, F-1, is half the story: its available power gain G decides how much noise from later stages gets through. Haus and Adler folded both into M = (F-1)/(1-1/G). An endless cascade of identical stages has F_total = 1 + M, and for two stages with gain above unity F12 is below F21 exactly when M1 is below M2, so the stage with the lower noise measure, not the lower noise factor, belongs first. For large G, M approaches F-1. A recent article (arXiv 2608.00223, 2026) builds on noise measure as a system-aware metric, extends it with new linearity, dynamic range, power efficiency, and waste measures that are interpretable, computable, and cascadable, and introduces operating efficiency, unifying power efficiency, dynamic range, and data rate. Distinct from the Friis-cascade concepts, which total the noise of a given chain led by a high-gain stage, noise measure is the per-device number for ranking candidate stages when gain is modest. Low-noise amplifier designers rely on it at microwave and millimeter-wave frequencies, where gain is scarce.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elc-1.16-doppler-microwave-receiver",
      description: "That receiver applies the Friis cascade where parametric-amplifier gain is high enough to make later stages negligible; noise measure extends the same cascade arithmetic to rank stages when gain is modest.",
    },
    {
      type: "cross-reference",
      targetId: "elc-1.35-fairing-pattern-noise",
      description: "The link-budget concept writes the Friis cascade with each later stage contributing F - 1 divided by the preceding gain; noise measure sums that same series in closed form for identical stages.",
    },
    {
      type: "analogy",
      targetId: "elc-1.62-enc-cr-rc-shaping",
      description: "Equivalent noise charge collapses series and parallel noise into one number to minimize over shaping time; noise measure likewise collapses noise factor and gain into one number for ranking stages.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
