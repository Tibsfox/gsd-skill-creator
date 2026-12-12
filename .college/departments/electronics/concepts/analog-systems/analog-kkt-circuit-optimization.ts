/**
 * Analog KKT Circuit Optimization -- electronics concept (arXiv 18-month scan 2025-2026, analog-systems wing).
 *
 * Source: arXiv:2604.19100 (2026).
 *
 * @module departments/electronics/concepts/analog-systems/analog-kkt-circuit-optimization
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 119 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const analogKktCircuitOptimization: RosettaConcept = {
  id: "elec-analog-kkt-circuit-optimization",
  name: "Analog KKT Circuit Optimization",
  domain: 'electronics',
  description:
    "An analog circuit can solve a constrained optimization problem by settling to it. Represent each variable as a capacitor voltage and drive each capacitor with a current proportional to the negative gradient of the Lagrangian, C*dv/dt = -dL/dv; the circuit comes to rest only where that gradient is zero, the stationarity part of the Karush-Kuhn-Tucker (KKT) conditions. An inequality constraint needs a one-sided element: its multiplier must be nonnegative and vanish when the constraint is inactive, which a diode supplies by conducting only on violation. Op-amp integrators and summers form the dynamics, analog multipliers the products in nonlinear terms. An automated toolchain (arXiv 2604.19100, 2026) synthesizes such circuits from AMPL or MPS descriptions into SPICE netlists for nonlinear objectives with linear and quadratic constraints, with projected settling time depending on circuit parameters, gain-bandwidth product, and slew-rate limits of the op-amps. It generates circuits with up to 10,000 variables, up to a 1,000X increase in solvable problem size over prior analog hardware demonstrations, and in simulation they converge to optimal solutions with more than a 200X speedup compared to IPOPT. Distinct from op-amp configurations, which teach the integrator and summing amplifier as single blocks; this adds composing them into a circuit whose equilibrium satisfies the KKT conditions. The same principle underlies the classical analog computer.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elec-opamp-configurations",
      description: "The integrator and summing amplifier taught there are the building blocks here: each capacitor-voltage variable is an integrator state and each gradient term is a weighted sum into it.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "That concept reads an iterative optimization algorithm as a feedback loop around the gradient; here the feedback loop is a physical continuous-time circuit whose equilibrium is the optimum.",
    },
    {
      type: "cross-reference",
      targetId: "elec-feedback-stability",
      description: "The optimizer is a multi-loop feedback circuit, so finite op-amp gain-bandwidth adds phase lag that limits how fast the loops can be made before the settling toward the optimum rings or oscillates.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
