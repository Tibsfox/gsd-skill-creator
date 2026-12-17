import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const loadLineAnalysis: RosettaConcept = {
  id: 'elec-load-line-analysis',
  name: 'Load-Line Analysis & BJT Bias Stability',
  domain: 'electronics',
  description: 'A nonlinear device in a resistive circuit settles where its own I-V curve meets the straight load line set by the rest of the circuit, at the quiescent point (Q-point). ' +
    'For a common-emitter stage the DC load line I_C = (V_CC - V_CE)/R_C runs from cutoff (V_CE = V_CC) to saturation (I_C = V_CC/R_C), and the Q-point lies where it crosses the collector curve for the applied base current. ' +
    'The same construction locates the operating point of a diode or Zener with its series resistor, or of a JFET or vacuum tube with its load resistor. ' +
    'A Q-point near the middle of the line allows the largest symmetric signal swing, and it must lie below the maximum-dissipation hyperbola P = I_C*V_CE and inside the safe operating area. ' +
    'Fixed bias, I_C = beta*(V_CC - V_BE)/R_B, makes the Q-point follow beta; emitter-stabilized and voltage-divider bias, analyzed with the divider\'s Thevenin equivalent V_TH and R_TH, add an emitter resistor R_E whose voltage opposes any change in I_C. ' +
    'The stability factor S = dI_C/dI_CBO = (1 + beta)/(1 + beta*R_E/(R_E + R_TH)) falls from beta + 1 for fixed bias toward 1 + R_TH/R_E for a stiff divider, so the Q-point no longer follows beta spread, the -2 mV/°C drift of V_BE, or leakage current that roughly doubles every 10 °C.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-transistor-amplifiers',
      description: 'Load-line analysis sets the DC bias point that the small-signal transistor models linearize around, so it builds on how BJT collector current depends on base drive.',
    },
    {
      type: 'dependency',
      targetId: 'elec-diode-rectification',
      description: 'The same graphical method intersects a diode or Zener I-V curve with its series-resistor line to find where the junction actually operates.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-bjt-switching',
      description: 'Cutoff and saturation are the two ends of the load line; a switching transistor is driven between them instead of being biased in the middle.',
    },
  ],
  // Position: concrete graphical bias design, a step past the basic transistor amplifier
  complexPlanePosition: {
    real: 0.74,
    imaginary: 0.34,
    magnitude: Math.sqrt(0.74 ** 2 + 0.34 ** 2),
    angle: Math.atan2(0.34, 0.74),
  },
};
