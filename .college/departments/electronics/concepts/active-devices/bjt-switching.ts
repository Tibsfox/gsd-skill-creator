import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const bjtSwitching: RosettaConcept = {
  id: 'elec-bjt-switching',
  name: 'Transistor Switches & Inductive Loads',
  domain: 'electronics',
  description:
    'A bipolar transistor used as a switch is driven between cut-off, where almost no collector current flows, and saturation, where both junctions are forward biased and V_CE(sat) is a few tenths of a volt (about 0.2 V for a small silicon transistor). ' +
    'Overdriving the base with well more current than I_C/beta, typically a forced beta I_C/I_B near 10, keeps it saturated despite spread in beta and temperature. ' +
    'A saturated common-emitter stage also serves as a level translator between a logic signal and another supply. ' +
    'Leaving saturation takes a storage time while excess base charge is removed, so a harder-driven switch turns off more slowly. ' +
    'During transitions the transistor carries current and voltage together, and this dissipation must stay inside the safe operating area, beyond which secondary breakdown can destroy it. ' +
    'Relay and solenoid coils are inductive loads: current rises toward V/R with time constant L/R, so pull-in latency adds the L/R rise and armature travel, and release latency adds the transistor storage time, and a relay pulls in at a higher current than it drops out at. ' +
    'Interrupting the coil current makes V = L*di/dt drive the collector far above the supply unless a flyback (freewheeling) diode across the coil carries the current, clamping the collector one diode drop above the supply at the cost of slower decay and later release.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-transistor-amplifiers',
      description: 'Starts from the active-region relation I_C = beta*I_B and drives the transistor past it into saturation, where the load sets the collector current instead.',
    },
    {
      type: 'dependency',
      targetId: 'elec-passive-component-behavior',
      description: 'The coil current\'s L/R rise and the turn-off voltage kick both follow from the inductor law V = L*di/dt.',
    },
    {
      type: 'dependency',
      targetId: 'elec-diode-rectification',
      description: 'The flyback diode is an ordinary rectifier placed across the coil, reverse biased in normal operation and conducting only when the coil voltage reverses.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-load-line-analysis',
      description: 'A switch works at the two ends of the load line, cut-off and saturation, instead of at a mid-line Q-point chosen for linear amplification.',
    },
  ],
  // Position: a concrete device application, just above the transistor-amplifier basics
  complexPlanePosition: {
    real: 0.78,
    imaginary: 0.32,
    magnitude: Math.sqrt(0.78 ** 2 + 0.32 ** 2),
    angle: Math.atan2(0.32, 0.78),
  },
};
