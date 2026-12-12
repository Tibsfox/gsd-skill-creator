/**
 * Bode Sensitivity Integral Conservation -- electronics concept (October-2026 arXiv, stability wing).
 *
 * Source: arXiv:2610.02719 (2026).
 *
 * @module departments/electronics/concepts/stability/bode-sensitivity-integral-conservation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 106 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const bodeSensitivityIntegralConservation: RosettaConcept = {
  id: "elec-bode-sensitivity-integral-conservation",
  name: "Bode Sensitivity Integral Conservation",
  domain: 'electronics',
  description:
    "Feedback cannot lower sensitivity at every frequency: the area under the logarithm of the sensitivity is conserved. For a loop gain L with sensitivity S = 1/(1 + L), Bode's sensitivity integral says that when the closed loop is stable and L has at least two more poles than zeros, the integral from 0 to infinity of ln|S(jw)| dw equals pi times the sum of the real parts of the open-loop right-half-plane poles, zero for a stable open loop. Attenuating disturbances in one band (|S| below 1) therefore amplifies them in another (|S| above 1), the waterbed effect; right-half-plane zeros add a further weighted integral constraint. One paper establishes a conservation law for power-system synchronization recovery: for a given system and its initial state, the logarithmic integral of the proposed recovery residual is fixed by the initial contraction rate and the right-half-plane (RHP) zero-pole structure, and a system-level extension recovers classical Bode-type sensitivity conservation as an LTI special case (arXiv 2610.02719, 2026). Distinct from the Bode-Fano bound, which budgets a passive matching network's reflection against bandwidth, this concept budgets a feedback loop's sensitivity. It tells a designer when retuning cannot help and the plant must change.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "elec-bode-fano-matching-bound",
      description: "Both are logarithmic-integral budgets over frequency that no design within its class can beat: Bode-Fano caps how well a passive network matches a reactive load, and the sensitivity integral caps the disturbance rejection of a feedback loop.",
    },
    {
      type: "dependency",
      targetId: "elec-feedback-stability",
      description: "Sensitivity 1/(1 + L) is built from the loop gain whose margins are taught there, and the peak of |S| that the integral forces is the reciprocal of the Nyquist curve's closest approach to -1.",
    },
    {
      type: "cross-reference",
      targetId: "elec-disturbance-observer-based-control",
      description: "A disturbance observer lowers sensitivity inside its Q-filter bandwidth, and the conservation law explains why, in a loop whose gain rolls off by two or more poles, that rejection is traded against amplification at other frequencies.",
    },
    {
      type: "cross-reference",
      targetId: "elec-feedback-noise-suppression-boundary",
      description: "Bode's sensitivity integral conserves the area under ln|S|, so attenuation in one band means amplification in another; the feedback noise suppression boundary notes that noise entering where the signal enters gets none of that attenuation.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
