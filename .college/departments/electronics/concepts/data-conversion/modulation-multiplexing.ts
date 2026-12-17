import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const modulationMultiplexing: RosettaConcept = {
  id: 'elec-modulation-multiplexing',
  name: 'Modulation & Multiplexing: FM, PCM and TDM',
  domain: 'electronics',
  description:
    'Frequency modulation (FM) varies the carrier frequency in proportion to the message. ' +
    'With peak deviation delta_f and highest message frequency f_m the modulation index is beta = delta_f/f_m, and Carson\'s rule B = 2*(delta_f + f_m) estimates the bandwidth holding about 98 % of the signal power. ' +
    'Above a threshold carrier-to-noise ratio (CNR), roughly 10 dB, FM trades bandwidth for noise performance: for a tone the post-detection SNR is about 3*beta^2*(beta + 1) times the CNR in the Carson bandwidth, a gain that grows with beta, while below threshold the output degrades abruptly. ' +
    'Pulse-code modulation (PCM) samples a signal, quantizes each sample and encodes it as an N-bit word. ' +
    'A commutator interleaves many channels into time-division-multiplexed (TDM) frames marked by a synchronization word; a channel\'s sample rate is the frame rate times its slots per frame, and it must exceed twice the channel\'s bandwidth (the Nyquist criterion). ' +
    'A receiver recovers bits by filtering and slicing. ' +
    'The matched filter, whose impulse response is the time-reversed pulse, maximizes SNR at the sampling instant; for rectangular pulses a low-pass filter with bandwidth near 0.7 times the bit rate comes within about 1 dB of it. ' +
    'Each sample is then compared with a decision threshold, and the opening of the eye diagram shows the remaining margin against noise and intersymbol interference.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-data-conversion-dsp',
      description: 'PCM rests on the sampling theorem and N-bit quantization described there; each commutated channel must still be sampled above twice its bandwidth.',
    },
    {
      type: 'dependency',
      targetId: 'elec-signal-ac-analysis',
      description: 'Occupied bandwidth, filtering and post-detection SNR are frequency-domain quantities, with noise power kTB growing with bandwidth.',
    },
    {
      type: 'cross-reference',
      targetId: 'data-signal-detection-theory',
      description: 'Slicing each received bit against a threshold is a yes/no decision in noise, where moving the threshold trades one kind of bit error against the other.',
    },
  ],
  // Position: system-level signal formats that combine sampling, spectra and noise
  complexPlanePosition: {
    real: 0.52,
    imaginary: 0.50,
    magnitude: Math.sqrt(0.52 ** 2 + 0.50 ** 2),
    angle: Math.atan2(0.50, 0.52),
  },
};
