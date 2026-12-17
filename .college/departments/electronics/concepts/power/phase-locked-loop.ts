import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const phaseLockedLoop: RosettaConcept = {
  id: 'elec-phase-locked-loop',
  name: 'Phase-Locked Loops',
  domain: 'electronics',
  description: 'A phase-locked loop (PLL) makes a voltage-controlled oscillator (VCO) follow the phase of a reference. A phase detector measures the phase difference, a loop filter shapes it, and the VCO converts the result to frequency; because phase is the integral of frequency, the VCO adds an integrator, 1/s, to the loop. ' +
    'Linearized near lock, a second-order loop is described by its natural frequency omega_n and damping ratio zeta, and its phase error settles in roughly 4/(zeta*omega_n). ' +
    'A type-II loop, whose active proportional-integral filter adds a second integrator, follows a phase or frequency step with zero steady-state phase error and a frequency ramp, such as a changing Doppler shift, with a constant error equal to the ramp rate divided by omega_n^2. When that error nears the edge of the phase detector\'s range the loop slips cycles and loses lock, so the trackable rate is of order omega_n^2. ' +
    'The loop noise bandwidth B_L = (omega_n/2)*(zeta + 1/(4*zeta)) sets how much input noise reaches the VCO phase: a narrow loop gives low jitter but tracks slowly. ' +
    'Costas and squaring loops recover the carrier of suppressed-carrier signals such as BPSK, which contain no carrier component to lock to. ' +
    'PLLs track carriers, recover clocks from data, demodulate FM and, with a divider in the feedback path, synthesize f_out = N*f_ref.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-feedback-stability',
      description: 'A PLL is a feedback loop acting on phase, so its natural frequency, damping and stability follow from loop-gain and phase-margin analysis.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-oscillators',
      description: 'The VCO is a voltage-tuned oscillator; inside the loop bandwidth the loop gives it the low phase noise of the reference.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-noise-figure',
      description: 'The loop noise bandwidth B_L is the noise-equivalent bandwidth of the closed-loop phase transfer function.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-pid-anti-windup',
      description: 'The active loop filter is a proportional-integral controller, and its integrator is what removes the steady-state phase error after a frequency step.',
    },
  ],
  // Position: abstract phase-domain control loop above basic feedback stability
  complexPlanePosition: {
    real: 0.44,
    imaginary: 0.62,
    magnitude: Math.sqrt(0.44 ** 2 + 0.62 ** 2),
    angle: Math.atan2(0.62, 0.44),
  },
};
