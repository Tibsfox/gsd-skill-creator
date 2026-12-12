/**
 * Measurement Uncertainty Budget -- electronics concept (arXiv 18-month scan 2025-2026, test-measurement wing).
 *
 * Source: arXiv:2606.09385 (2026).
 *
 * @module departments/electronics/concepts/test-measurement/measurement-uncertainty-budget
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 118 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const measurementUncertaintyBudget: RosettaConcept = {
  id: "elec-measurement-uncertainty-budget",
  name: "Measurement Uncertainty Budget",
  domain: 'electronics',
  description:
    "Measurement uncertainty is not error. Error is the difference between the measured value and the true value, which is never known exactly; uncertainty is a stated property of the result, the spread of values that could reasonably be attributed to the measured quantity. An uncertainty budget makes it explicit: list every contribution, express each as a standard uncertainty u_i, weight it by the sensitivity c_i of the result to that input, and combine. For uncorrelated inputs u_c = sqrt(sum of (c_i*u_i)^2), and an expanded uncertainty U = k*u_c is reported with its coverage factor k, commonly 2. When the measurement model is strongly nonlinear, Monte Carlo simulation propagates the input distributions through it instead. An introductory chapter (arXiv 2606.09385, 2026) outlines the distinction between error and uncertainty and presents standard methods for evaluating uncertainty, including the GUM framework, uncertainty budgets, and Monte Carlo simulation, illustrated with practical examples and industrial standards. Distinct from the strain-gauge noise budget, which root-sum-squares the noise sources of one amplifier chain; this adds the general statement of uncertainty as a property of any result, budgeted over all contributions. Accredited calibration certificates report uncertainties evaluated from such budgets.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elc-1.6-strain-gauge-noise-budget",
      description: "The strain-gauge noise budget root-sum-squares the noise terms of one amplifier chain; the uncertainty budget generalizes that sum to every contribution, including calibration and resolution, weighted by sensitivity.",
    },
    {
      type: "cross-reference",
      targetId: "elec-averaging-optimal-repetition-count",
      description: "Averaging repeated readings shrinks only the random, repeatability component of the budget; the systematic contributions it cannot reduce then set the floor on combined uncertainty.",
    },
    {
      type: "cross-reference",
      targetId: "elec-port-extension-de-embedding",
      description: "De-embedding moves a network analyzer's reference plane by applying a correction, and the imperfect knowledge of that correction is itself a contribution that the uncertainty budget must carry.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
