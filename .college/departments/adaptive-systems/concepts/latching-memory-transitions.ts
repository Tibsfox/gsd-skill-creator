/**
 * Latching Memory Transitions -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2611.16999 (2026).
 *
 * @module departments/adaptive-systems/concepts/latching-memory-transitions
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 113 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const latchingMemoryTransitions: RosettaConcept = {
  id: "adaptive-systems-latching-memory-transitions",
  name: "Latching Memory Transitions",
  domain: 'adaptive-systems',
  description:
    "An attractor network stores memories as stable patterns, and slow adaptation, such as thresholds rising on units that stay active, can destabilize the current memory. Latching is the resulting spontaneous hop to another stored memory, as in free association and mind-wandering; what must the representation allow for such hops to be structured rather than random? Basu, Orientale Caputo, Metz and Treves apply dynamical mean-field theory to Potts associative networks with S active states per unit and slow adaptive thresholds, where S=1 can model a Hopfield-like network of binary units (arXiv 2611.16999, 2026). In the finite-load regime the sign and temporal evolution of an effective drive term distinguish high-latching (structured), low-latching (random) and non-latching regimes, and transitions only occur within certain ranges of the overlap between the two memories, so adaptation alone is not sufficient. With S=1 no unit can be active in both memories but in different Potts states, which strongly suppresses the structured transitions that exist for S>1. In the extensive-load regime, where non-condensed memories act through an effective memory kernel, latching trajectories change that kernel's effective timescale. Distinct from attractor bifurcation memory formation, which explains how learning creates and destroys memory attractors, this concept concerns moving between attractors that already exist.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a Potts network stores patterns as an integer numpy array xi[mu, i] with values 0 to S, where 0 means inactive. A short script computes the overlap of two memories as the fraction of units active in both and splits it into units in the same state and units in different active states; for S=1 the second count is always zero. A simulation then adds slowly rising thresholds and logs which memory the state visits next.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the state is a std::vector<std::array<double, S + 1>> of per-unit Potts activations with S a template parameter, and the couplings sit in a flat std::vector<double> indexed by unit pair and state pair. Each step computes fields, normalizes each unit's states with a softmax, and lets a per-unit, per-state threshold relax slowly; logging the overlap with every stored pattern exposes each latching transition.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a memory is a list of state symbols such as (a nil c b), with nil for an inactive unit, so comparing two memories is a mapcar over paired units that tags each as same, different or unshared. A (defun shared-different (m1 m2) ...) counts units active in both memories but in different states; for memories built from a single active symbol per unit that count is zero by construction, the binary case.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-attractor-bifurcation-memory-formation",
      description: "Attractor bifurcation memory formation explains how learning creates and destroys memory attractors, whereas latching takes the attractors as given and asks how slow adaptation carries activity from one existing attractor to another.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-multi-timescale-energy-sequence-memory",
      description: "Both move a memory network from one stored state to another through a slow process: there a slow modulatory population steps through stored sequences, while latching uses slow adaptive thresholds and memory overlap for spontaneous transitions.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-short-term-plasticity-trampoline-recall",
      description: "Trampoline recall concerns how short-term plasticity shapes recall of a single stored pattern, whereas latching concerns how slow threshold adaptation pushes the state out of one stored pattern and into another.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-hopfield-potential-game-equivalence",
      description: "The potential-game equivalence holds for symmetric binary Hopfield networks, whose stable configurations are pure-strategy Nash equilibria; latching shows that this binary case strongly suppresses the structured memory-to-memory transitions that multi-state Potts units allow.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
