/**
 * Region of Attraction Estimation -- electronics concept (July-2026 arXiv, stability wing).
 *
 * Source: arXiv:2607.07231 (2026).
 *
 * @module departments/electronics/concepts/stability/region-of-attraction-estimation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 89 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const regionOfAttractionEstimation: RosettaConcept = {
  id: "elec-region-of-attraction-estimation",
  name: "Region of Attraction Estimation",
  domain: 'electronics',
  description:
    "The region of attraction (RoA) of an asymptotically stable equilibrium is the set of initial states from which the closed loop converges to it. Linearization only says a nonlinear loop is stable for small enough deviations; the RoA says how small. It is rarely computable exactly, so engineers certify an inner estimate with a Lyapunov function: if V(x) is positive definite and dV/dt is negative throughout the bounded sublevel set where V(x) is at most c, except at the equilibrium, that set is positively invariant and every trajectory inside converges, so it lies within the RoA. With a quadratic V = x^T*P*x from the linearized design the estimate is an ellipsoid, often much smaller than the true region. One paper (arXiv 2607.07231, 2026) combines a certified Lyapunov-based positively invariant set with a predecessor-based implicit representation on a two-wheeled inverted pendulum stabilized by a saturated linear quadratic regulator, showing a substantially enlarged certified operating region that matches the empirical closed-loop behavior, and analyzes the initial certified set's robust positive invariance under bounded additive input disturbances. Distinct from the circle criterion, a yes/no test of global stability over a sector of nonlinearities, RoA estimation asks how large the safe set is when stability is only local. It sizes the safe operating envelope of saturating-actuator loops.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elec-absolute-stability-circle-criterion",
      description: "The circle criterion certifies global stability for every nonlinearity in a sector using a quadratic Lyapunov function; when only local stability holds, sublevel sets of such a function bound the region of attraction instead.",
    },
    {
      type: "dependency",
      targetId: "elec-lqr-kalman-duality",
      description: "The Riccati solution P behind an LQR gain supplies the quadratic Lyapunov function V = x^T*P*x of the linear design, whose sublevel sets seed the estimate once the input saturates.",
    },
    {
      type: "cross-reference",
      targetId: "elec-pid-anti-windup",
      description: "Anti-windup shapes how a loop recovers after its actuator saturates, while region-of-attraction estimation answers the prior question of which initial states and disturbances the saturated loop can recover from at all.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
