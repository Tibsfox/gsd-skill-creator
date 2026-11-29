/**
 * Disturbance-Observer-Based Control -- electronics concept (October-2026 arXiv, stability wing).
 *
 * Source: arXiv:2610.30559, arXiv:2610.17498 (2026).
 *
 * @module departments/electronics/concepts/stability/disturbance-observer-based-control
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 105 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const disturbanceObserverBasedControl: RosettaConcept = {
  id: "elec-disturbance-observer-based-control",
  name: "Disturbance-Observer-Based Control",
  domain: 'electronics',
  description:
    "Disturbance-observer-based control treats model error and external disturbances as one unknown input d, estimates it and subtracts the estimate from the control input, so the controller needs only a simple nominal model. The classical disturbance observer (DOB) forms d_hat = Q(s)*(y/Pn(s) - u): the output y passes through the inverse of the nominal plant Pn, the applied input u is subtracted, and a low-pass Q-filter with time constant tau makes the inverse realizable and sets the rejection band. Smaller tau widens that band but passes more measurement noise, and tau must keep the loop internally stable for every plant in the uncertainty set. One paper proves that the complete admissible set of Q-filter bandwidths, parameterized by tau, is a finite union of open intervals under the standing assumptions (arXiv 2610.30559, 2026). Active disturbance rejection control instead uses an extended state observer; a second paper adds active input saturation and post-saturation low-pass filtering to enforce the bounded control input and input rate that existing stability analyses typically assume, so that the proposed system guarantees semi-global practical asymptotic stability (arXiv 2610.17498, 2026). Distinct from LQR-Kalman duality, whose Kalman filter estimates the state of a known model, this concept estimates and cancels the unknown disturbance itself. It is a staple of motion control and servo drives.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elec-lqr-kalman-duality",
      description: "An extended state observer is a state estimator whose model is augmented with the lumped disturbance as an extra state, so it reuses the observer structure taught there to estimate what the model omits.",
    },
    {
      type: "cross-reference",
      targetId: "elec-pid-anti-windup",
      description: "Anti-windup keeps an integrator consistent with a saturated actuator, and disturbance cancellation meets the same limit, because its stability analyses typically assume a bounded control input and input rate that the implementation must enforce.",
    },
    {
      type: "cross-reference",
      targetId: "elec-bode-sensitivity-integral-conservation",
      description: "With a matched nominal model the observer multiplies the disturbance response by 1 - Q, so the Q-filter shapes sensitivity directly, and the sensitivity integral limits how much rejection it can buy without amplification at other frequencies.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
