/**
 * Cycle-Averaged Conversion Efficiency -- electronics concept (October-2026 arXiv, power wing).
 *
 * Source: arXiv:2610.33300 (2026).
 *
 * @module departments/electronics/concepts/power/cycle-averaged-conversion-efficiency
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 109 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const cycleAveragedConversionEfficiency: RosettaConcept = {
  id: "elec-cycle-averaged-conversion-efficiency",
  name: "Cycle-Averaged Conversion Efficiency",
  domain: 'electronics',
  description:
    "A converter's efficiency is a curve over load: fixed loss dominates at light load and conduction loss rises as I^2*R. Under a swinging load, the efficiency that counts is energy delivered over energy drawn across one load cycle, sum(P_i*t_i)/sum(P_i*t_i/eta_i), not the curve's value at average load. Where the loss curve bends upward, average loss over a swing exceeds loss at the average load, so average-load ratings are optimistic. An energy based, cycle averaged method applied along a 240 V AC to 400 V DC to 51 V DC rack power path (arXiv 2610.33300, 2026) finds that for a 1 Hz, 50% duty-cycle load swinging between 5 kW and 510 W, conversion efficiency falls to 95.97%, compared with 96.82% at the equivalent constant average load, a relative loss of 0.88% (0.85 percentage points); when 51/48V to 1V point of load conversion to the chip rail is included, the relative loss grows to 1.66% (89.45% vs. 90.96%, 1.51 points). Distinct from power supply design, which quotes switching efficiency as a single 85-95% figure, this concept defines efficiency under a varying load as a cycle energy ratio whose penalty grows with each load-dependent stage. Cycle-averaged efficiency is the right figure for pulsed loads such as GPU racks and radio transmitters.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elec-power-supply-design",
      description: "Power supply design gives the converter topologies and quotes switching efficiency as one 85-95% figure; this concept replaces that number with a load-dependent curve and says how to average it over a swinging load.",
    },
    {
      type: "analogy",
      targetId: "elec-doherty-power-amplifier",
      description: "The Doherty amplifier exists because high-crest-factor waveforms spend most of their time at back-off, where peak efficiency misleads; converters under swinging loads face the same gap between rated-point and time-weighted efficiency.",
    },
    {
      type: "cross-reference",
      targetId: "elec-wide-bandgap-power-devices",
      description: "Wide-bandgap devices lower the loss in each cascaded stage from grid to load; the cycle-averaged view adds that each stage's efficiency still varies with load, so GaN based stages also pay a penalty under a swinging load.",
    },
    {
      type: "analogy",
      targetId: "elec-race-to-sleep-energy-budget",
      description: "Both judge a system by energy over its duty cycle instead of power at one operating point: race to sleep for how long the load stays awake, cycle averaging for the converters that feed it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
