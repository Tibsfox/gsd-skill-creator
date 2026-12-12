/**
 * Dynamically Constructed Predictability -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2604.01088 (2026).
 *
 * @module departments/adaptive-systems/concepts/dynamically-constructed-predictability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 50 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const dynamicallyConstructedPredictability: RosettaConcept = {
  id: "adaptive-systems-dynamically-constructed-predictability",
  name: "Dynamically Constructed Predictability",
  domain: 'adaptive-systems',
  description:
    "A deterministic rule fixes the future from the initial state, yet fixing is not the same as being able to read it. Chaos and computational irreducibility are the familiar obstacles. A third applies to non-chaotic systems: the outcome may be legible only through collective variables, such as a winding number that counts how a pattern wraps around a loop, and in a disordered start those variables are not yet well defined. They are built by the dynamics, so predictability starts absent and grows as they form. The paper (arXiv 2604.01088, 2026) shows this in a generalized cellular automaton whose disordered lattices evolved into static configurations, rectilinear waves, or spiral waves: machine-learning models did no better than randomly guessing fates from initial configurations, while a geometric recoding of cell states revealed self-organizing vortices, non-contractible-loop strings, and a winding field. Static and rectilinear-wave fates became progressively predictable, whereas spiral-wave fate became accurately predictable only near wave formation. Distinct from the Lorenz predictability limit, which attributes lost forecast skill to exponential divergence of nearby states in a chaotic flow; this adds a non-chaotic case where forecast skill begins at chance and rises as self-organized entities appear.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores the lattice as a NumPy array of cyclic states and steps it with np.roll for periodic neighbours. A winding number along a row is the sum of neighbour differences wrapped by ((d + k//2) % k) - k//2, divided by k. A short program evolves a random lattice, records the winding of every row and column at each step, and fits sklearn's LogisticRegression at each time to show accuracy on the final fate rising as the run proceeds.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the lattice in a flat std::vector<uint8_t> with index arithmetic modulo the width for periodic boundaries and swaps two buffers per step. A function winding(row) accumulates wrapped differences in an int and divides by the number of states; a second pass over 2 by 2 plaquettes counts vortices. The program prints, per time step, the vortex count and the row windings, the quantities whose settling makes the fate readable.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a ring of cells is a list and the wrapped difference is a small function (wrap-diff a b) that reduces (- b a) to the residue modulo k nearest zero. The winding number is (/ (reduce #'+ (mapcar #'wrap-diff ring (rotate ring))) k), where rotate moves the first cell to the end to close the loop. Stepping the automaton is a mapcar over each cell with its two neighbours; iterating and printing the winding shows it deciding between a static and a travelling fate.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lorenz-predictability-limit",
      description: "The Lorenz limit has forecast skill decay over time because nearby states diverge in a chaotic flow; here there is no chaos, and skill rises over time as legible collective variables form.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-koopman-generator-edmd-approximation",
      description: "Both hold that a system is easy or hard to forecast depending on the observables used to describe it: Koopman methods choose functions of the state, here the dynamics construct them.",
    },
    {
      type: "cross-reference",
      targetId: "math-ultradiscretisation-cellular-automata",
      description: "Both relate a cellular automaton to another description through a change of variables: ultradiscretisation substitutes x = exp(X/eps) to build integer automata from difference equations, while here a geometric recoding of cell states exposes the topological entities that make fates legible.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equation-discovery-attractor-equivalence",
      description: "Both mark a gap between a deterministic system and what data about it can settle: there several equation sets generate one attractor, here an initial state fixes a fate that machine-learning models could not read from it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
