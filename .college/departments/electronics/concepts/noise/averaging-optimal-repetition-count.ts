/**
 * Averaging Optimal Repetition Count -- electronics concept (September-2026 arXiv, noise wing).
 *
 * Source: arXiv:2609.09744 (2026).
 *
 * @module departments/electronics/concepts/noise/averaging-optimal-repetition-count
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 98 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const averagingOptimalRepetitionCount: RosettaConcept = {
  id: "elec-averaging-optimal-repetition-count",
  name: "Averaging Optimal Repetition Count",
  domain: 'electronics',
  description:
    "Averaging N repeats raises signal-to-noise ratio by sqrt(N) only if the signal amplitude does not depend on how long each repeat lasts. With uncorrelated noise whose size does not depend on repeat length, the gain over one measurement spanning the whole time T is sqrt(N)*A(T/N)/A(T), where A(t) is the amplitude the sensor reaches in time t. A first-order sensor has A(t) = 1 - exp(-t/tau), so shorter repeats capture less signal and at large N the gain falls as 1/sqrt(N). A recent analysis derives a closed-form SNR enhancement factor with a strict upper bound, non-monotonic in N with a maximum at an optimal repetition number; below a threshold set by the ratio of measurement time to response time, averaging yields no enhancement at all, and nanomechanical gas sensing with two receptor-analyte systems confirms the predictions (arXiv 2609.09744, 2026). Distinct from equivalent-noise-charge shaping, which balances two noise sources through shaping time for a fixed-size signal; this concept adds repeat-and-average, where the signal shrinks as each repeat shortens. In any fixed-time readout of a slow sensor, measurement time is a budget split between signal accumulation and averaging.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "elc-1.62-enc-cr-rc-shaping",
      description: "Both locate an interior optimum in a timing choice: shaping time balances series against parallel noise there, while repetition count here balances noise averaging against the signal lost in shorter repeats.",
    },
    {
      type: "cross-reference",
      targetId: "elc-1.29-dicke-radiometer-k-band",
      description: "The radiometer buys sensitivity with integration time for a signal of fixed size, whereas repetition averaging spends the same kind of time budget but shrinks the signal as the time is subdivided.",
    },
    {
      type: "dependency",
      targetId: "elec-passive-component-behavior",
      description: "The signal-attenuation term is the first-order exponential settling taught there as tau = RC, since a repeat shorter than a few time constants captures only part of the response.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
