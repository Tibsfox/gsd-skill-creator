/**
 * Predictive Record Maintenance Cost -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2611.20248 (2026).
 *
 * @module departments/adaptive-systems/concepts/predictive-record-maintenance-cost
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 101 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const predictiveRecordMaintenanceCost: RosettaConcept = {
  id: "adaptive-systems-predictive-record-maintenance-cost",
  name: "Predictive Record Maintenance Cost",
  domain: 'adaptive-systems',
  description:
    "A memory predicting a switching environment from occasional samples must acquire information at each sample and keep that record useful through the long intervals between samples, where false records can arise. Resisting false changes while still accepting genuine new observations quickly makes maintenance costly in itself. Andrey V. Dobrynin and Anastasia Stroujkova (arXiv 2611.20248, 2026) consider autonomous chemical memories driven by a sample-and-hold sensor observing an environment that switches at rate gamma, with sampling frequency f<<gamma. An ideal observer with access to the full observation history can retain predictive information proportional to f, but retaining a finite fraction of it in an autonomous physical memory requires work of order kBT ln(gamma/f) per sensor change. They establish a universal low-power bound: predictive information grows at most as P/ln(P_ref/P) with power budget P, independently of network topology and memory relaxation times. With bounded transition rates and readout from the memory alone, two-state memories are limited to P^2 scaling, whereas a three-state memory is sufficient to attain the optimal logarithmic scaling. Distinct from the thermodynamic lag-error bound, which trades dissipation against memory time in tracking an input, this concept prices keeping a predictive record between sparse observations.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy builds the rate matrix of a small Markov memory whose rates depend on the sensor state, and scipy.linalg.expm propagates the joint sensor-memory distribution between samples. Mutual information between memory state and future environment state, computed from the joint table, gives predictive information; summing each net flux times the log of its forward-to-backward rate ratio gives dissipated power in kBT units.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, a struct holds the memory's states and a rate table indexed by sensor state; a Gillespie loop with std::mt19937 and std::exponential_distribution simulates samples and memory jumps, counting false records, memory flips with no sensor change, and summing the work per jump. Running a two-state and a three-state table at equal power compares the predictive information each architecture obtains.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, a memory architecture is data: an association list from (state sensor) pairs to rates, so two-state and three-state memories are two lists fed to the same functions. One function gives a transition's dissipated work as kBT times the log of its forward-to-backward rate ratio, and a mapcar over gamma/f values from 10 to 10000 shows the per-change cost growing only logarithmically.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-thermodynamic-lag-error-bound",
      description: "The lag-error bound treats a system relaxing toward an input-set state, trading entropy production against memory time; record maintenance adds a separate cost for keeping a predictive record intact between rare observations.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dissipation-buys-information-reliability",
      description: "In Langevin dynamics the average short-time predictability does not depend on thermodynamic or kinetic features, so what dissipation buys there is reliability; for a memory fed by rare samples, work is needed just to retain a useful record.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-local-rule-many-body-memory",
      description: "A many-body memory keeps information about its initial state for long times through a local non-equilibrium rule that corrects errors; a predictive chemical memory likewise spends work to suppress false records between observations.",
    },
    {
      type: "cross-reference",
      targetId: "elec-landauer-erasure-bound",
      description: "Landauer's bound prices erasing information with a lower bound on dissipated heat; record maintenance prices keeping a predictive record current, with work of order kBT ln(gamma/f) per sensor change that grows as sampling becomes rarer.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
