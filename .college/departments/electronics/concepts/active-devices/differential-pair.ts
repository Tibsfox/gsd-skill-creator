import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const differentialPair: RosettaConcept = {
  id: 'elec-differential-pair',
  name: 'Differential Pair & Common-Mode Rejection',
  domain: 'electronics',
  description: 'A differential pair is two matched transistors whose emitters (or sources) share a node fed by a tail current source I_EE. ' +
    'The pair steers the tail current between its collectors according to the input difference, I_C1 - I_C2 = I_EE*tanh(V_id/(2*V_T)) for bipolar devices, so it is linear only for differences of a few tens of millivolts. ' +
    'For small signals the differential gain taken between the two collectors is A_d = g_m*R_C, with g_m = I_C/V_T for each device, and half that for a single-ended output. ' +
    'A signal common to both inputs moves the shared emitter node and changes the tail current only through the tail source\'s output resistance R_EE, so the single-ended common-mode gain is about -R_C/(2*R_EE) and the single-ended common-mode rejection ratio, (A_d/2)/A_cm, is about g_m*R_EE. ' +
    'A cascoded or emitter-degenerated tail source raises R_EE and with it CMRR, close matching keeps common-mode signals from converting into differential ones, and parasitic capacitance at the tail node lowers its impedance at high frequency, so CMRR falls with frequency. ' +
    'Mismatch also produces an input offset voltage, which drifts with temperature, and the input common-mode range, set by keeping every transistor and the tail source in its active region, limits how far the inputs can move together, as during fast common-mode transients.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-transistor-amplifiers',
      description: 'Each half of the pair is a common-emitter stage, and the differential gain uses the same transconductance g_m = I_C/V_T.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-opamp-configurations',
      description: 'The differential pair is the input stage of nearly every op-amp, so its CMRR, offset and common-mode range become the op-amp\'s input specifications.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-instrumentation-amplifier',
      description: 'An instrumentation amplifier builds high CMRR and resistor-set gain on matched differential input stages.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-isolator-common-mode-transient-immunity',
      description: 'Fast common-mode transients coupled through parasitic capacitance test the same common-mode range and rejection.',
    },
  ],
  // Position: concrete two-transistor stage, a step past the single transistor amplifier
  complexPlanePosition: {
    real: 0.72,
    imaginary: 0.38,
    magnitude: Math.sqrt(0.72 ** 2 + 0.38 ** 2),
    angle: Math.atan2(0.38, 0.72),
  },
};
