/**
 * Intrinsic Noise Circuit Identification -- electronics concept (arXiv 18-month scan 3 2025-2026, test-measurement wing).
 *
 * Source: arXiv:2612.08669 (2026).
 *
 * @module departments/electronics/concepts/test-measurement/intrinsic-noise-circuit-identification
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 121 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const intrinsicNoiseCircuitIdentification: RosettaConcept = {
  id: "elec-intrinsic-noise-circuit-identification",
  name: "Intrinsic Noise Circuit Identification",
  domain: 'electronics',
  description:
    "Device noise is a built-in test signal: Johnson noise (voltage spectral density 4*k*T*R) and shot noise (current spectral density 2*q*I) are white across a circuit's bandwidth and uncorrelated between separate devices, so they excite every stage at once. For a linear stage with input x and output y, H(f) = S_xy(f)/S_xx(f), provided noise added at the output is uncorrelated with the input. Inside a feedback loop that proviso fails, because output noise returns to the input and biases a two-node estimate; this is the classic difficulty of closed-loop identification. A non-invasive framework infers the structural connectivity and the internal transfer characteristics of analog circuits from voltage measurements, using only intrinsic device noise as excitation (arXiv 2612.08669, 2026). A broad class of transistor amplifiers admits a Linear Dynamic Influence Model (LDIM) representation; causal discovery reconstructs the interconnection, the network structure disentangles each stage's transfer function, including stages embedded within feedback loops, and hard and soft faults are localized from the same passive measurements, validated in Cadence Spectre simulations and on a hardware prototype. Distinct from built-in self-test, which injects a known stimulus and checks the response against tolerance, this needs no stimulus and resolves individual stages. Noise-excited identification suits analog circuits that cannot be opened or driven with a test signal in service.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elc-1.61-attitude-system-self-test",
      description: "Built-in self-test certifies electronics by injecting a known stimulus and comparing the response to tolerance; noise-excited identification reaches diagnosis passively and also resolves each internal stage.",
    },
    {
      type: "dependency",
      targetId: "elec-transistor-amplifiers",
      description: "The influence model rests on small-signal analysis of transistor amplifier stages, whose linearized gain and impedances define the inter-stage transfer functions that the noise-driven method identifies.",
    },
    {
      type: "dependency",
      targetId: "adaptive-systems-excitation-gramian-as-information-curvature",
      description: "An estimator learns only along directions its excitation has explored; broadband device noise in every stage supplies that persistent excitation without any external test signal.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
