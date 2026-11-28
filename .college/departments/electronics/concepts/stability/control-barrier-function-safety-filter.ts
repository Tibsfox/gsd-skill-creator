/**
 * Control Barrier Function Safety Filter -- electronics concept (September-2026 arXiv, stability wing).
 *
 * Source: arXiv:2609.12990 (2026).
 *
 * @module departments/electronics/concepts/stability/control-barrier-function-safety-filter
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 100 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const controlBarrierFunctionSafetyFilter: RosettaConcept = {
  id: "elec-control-barrier-function-safety-filter",
  name: "Control Barrier Function Safety Filter",
  domain: 'electronics',
  description:
    "A control barrier function h(x) defines the safe set h(x) >= 0, and a safety filter keeps the state inside by changing the control input minimally: it picks the u closest to the nominal u_nom subject to dh/dt >= -alpha*h with alpha > 0, the relative-degree-one limit on how fast h may decay. When the input first appears in a higher derivative of h, the same kind of limit is placed on a linear combination of h and its derivatives, whose coefficients form the barrier polynomial. The filter is inactive whenever u_nom already satisfies the condition, so the loop switches between a nominal and a filtered mode, and two individually stable modes can switch into instability unless, for instance, one quadratic Lyapunov function V = x'*P*x decreases in both. For linear systems with a single full-relative-degree affine constraint, a recent framework proves that, for a prescribed nominal controller, the two modes admit a strong common quadratic Lyapunov function if and only if the ratio of the nominal characteristic polynomial to the barrier polynomial is strongly strictly positive real (arXiv 2609.12990, 2026). Distinct from the circle criterion, which certifies one loop containing a sector-bounded nonlinearity; this concept adds an input override whose mode switching must itself be checked for stability. Wherever a hard state constraint wraps an existing controller, as in robotics and vehicle control, safety and stability must be designed together.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elec-absolute-stability-circle-criterion",
      description: "Both end in a positive-real frequency-domain test: the circle criterion certifies a loop with one sector-bounded nonlinearity, while here the test certifies a common quadratic Lyapunov function for the nominal and filtered modes.",
    },
    {
      type: "analogy",
      targetId: "elec-pid-anti-windup",
      description: "Both loops change mode when a limit engages, actuator saturation there and the safety override here, and in both the nominal controller must be designed for the input actually delivered.",
    },
    {
      type: "cross-reference",
      targetId: "elec-region-of-attraction-estimation",
      description: "Region-of-attraction estimation asks which initial states converge to an equilibrium, whereas a barrier function fixes a set the state must never leave and the filter enforces it by overriding the input.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
