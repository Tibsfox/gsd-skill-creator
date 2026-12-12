/**
 * Computation as System-Machine Map -- logic concept (arXiv 18-month scan 3 2025-2026, Applied Logic wing).
 *
 * Source: arXiv:2509.15855 (2025).
 *
 * @module departments/logic/concepts/computation-as-system-machine-map
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 83 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const computationAsSystemMachineMap: RosettaConcept = {
  id: "logic-computation-as-system-machine-map",
  name: "Computation as System-Machine Map",
  domain: 'logic',
  description:
    "A dynamical system computes only relative to a map that reads its states as states of an abstract machine. A standard test is a commuting square: decoding the system's next state must give the same machine state as decoding its current state and taking one machine step, on every system state, not only along one observed run. States sharing a label must all move to states sharing a label, or no machine dynamics is defined. A device whose output is high only when both inputs are high computes AND when high reads as 1 and OR when high reads as 0. Wolpert and Korbel (arXiv 2509.15855, 2025) survey systems whose computation has been studied and introduce a very broadly applicable framework defining the computation a system performs in terms of maps between its evolution and the evolution of an abstract computational machine, contrasting designed computers, whose input, output and intermediate logical variables are identified by construction, with natural ones such as the brain. Distinct from graded information processing capacity, which measures how much of each input-history function the best linear readout of a driven system's state reproduces, this concept asks which computation a system performs at all.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores a finite dynamical system as a dict from each state to its successor, such as the 4-cycle {0:1, 1:2, 2:3, 3:0}, a two-state machine the same way ({'E':'O', 'O':'E'}), and a candidate decoding as a third dict. One all() expression checks the square dec[f[s]] == step[dec[s]] on every state, and itertools.product enumerates all 16 decodings to find the 2 that commute.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds the successor table and the decoding as std::array<uint8_t, N> and the machine step as a small lookup array. A loop over all N states checks step[dec[s]] == dec[next[s]], and an outer loop over all 2^N bit patterns, one bit per state read as a two-valued label, counts the decodings that commute or tests whether a partition of the states into blocks is consistent.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes the system and the machine as pure functions, next : Nat -> Nat and step : Label -> Label over a user-defined type Label = E | O, with the decoding as a third function. A fold over the finite list of states compares step (dec s) with dec (next s), and a test> watch expression built with check records the result, so a decoding claim lives in the codebase as a tested, content-addressed definition.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-graded-information-processing-capacity",
      description: "Graded information processing capacity measures how much of each input-history function the best linear readout of a driven system's state reproduces; this concept asks the prior question of which abstract machine the system's evolution maps onto at all.",
    },
    {
      type: "analogy",
      targetId: "logic-local-completeness-abstract-interpretation",
      description: "Abstract interpretation relates concrete program states to abstract properties through a map that must account for every concrete step; reading a physical system as a machine uses the same kind of map between two transition systems.",
    },
    {
      type: "analogy",
      targetId: "logic-formalization-proof-transfer-gap",
      description: "A proof about a formal model transfers to the program only where the model's outcome matches the original's; likewise a system runs a machine's computation only on the states where the decoding map tracks its evolution.",
    },
    {
      type: "cross-reference",
      targetId: "elec-landauer-erasure-bound",
      description: "The Landauer bound ties logically irreversible operations to heat dissipated by a physical device, which presupposes a fixed reading of physical states as logical states, the map this concept makes explicit.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
