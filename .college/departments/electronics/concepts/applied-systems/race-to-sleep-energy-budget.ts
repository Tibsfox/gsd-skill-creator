/**
 * Race-to-Sleep Energy Budget -- electronics concept (October-2026 arXiv, applied-systems wing).
 *
 * Source: arXiv:2610.14714 (2026).
 *
 * @module departments/electronics/concepts/applied-systems/race-to-sleep-energy-budget
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 107 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const raceToSleepEnergyBudget: RosettaConcept = {
  id: "elec-race-to-sleep-energy-budget",
  name: "Race-to-Sleep Energy Budget",
  domain: 'electronics',
  description:
    "The energy a node spends on a task is the power it draws multiplied by the time it stays awake, E = P*t, so the lowest-power part is not necessarily the lowest-energy one. Battery life is set by energy: a node that repeats a task every period T draws on average (E_task + P_sleep*t_sleep)/T. Race to sleep follows: a more capable part that draws more power but finishes sooner spends less energy per task whenever its speed-up exceeds its power ratio, provided the whole board then sleeps deeply enough to keep the idle term small. A comparison of the STM32N6, which pairs a fast core with a neural accelerator, against the low-power Apollo4 Plus (arXiv 2610.14714, 2026) tests the rule: although the STM32N6 draws 1.9x more power, it completes an observation (capture, storage, on-board detection, and a LoRa transmission) 9.9x faster and so uses 5.2x less energy. Distinct from clock gating, which cuts the switching power of idle logic inside a chip, this concept budgets energy per task at board level, trading higher active power for a shorter awake time followed by deep sleep. Energy-per-task budgeting sets battery life in duty-cycled sensor nodes, wearables and data loggers.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "elec-clock-gating-dynamic-power",
      description: "Clock gating stops idle registers from toggling to cut switching power inside a chip; race to sleep applies the same refusal to pay for idle time at board level, budgeting energy per task.",
    },
    {
      type: "dependency",
      targetId: "elec-microcontroller-interfacing",
      description: "The node is built around a microcontroller and its serial peripherals; the energy budget adds what that concept leaves out, how long processor and interfaces stay awake per task and what the board draws asleep.",
    },
    {
      type: "dependency",
      targetId: "elec-ohms-law-fundamentals",
      description: "Starts from the power relation P = V*I of circuit fundamentals and multiplies it by the awake time, turning a power figure into the energy per task that a battery budget is counted in.",
    },
    {
      type: "analogy",
      targetId: "elec-modulation-energy-crossover-distance",
      description: "Race to sleep counts energy as power times awake time, so a faster part drawing 1.9x more power used 5.2x less energy; the modulation energy crossover distance likewise totals energy per bit from fixed circuit and distance-dependent radiated parts.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
