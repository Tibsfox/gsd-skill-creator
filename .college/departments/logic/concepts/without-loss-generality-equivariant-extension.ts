/**
 * Without-Loss-of-Generality Equivariant Extension -- logic concept (November-2026 arXiv, Applied Logic wing).
 *
 * Source: arXiv:2611.17106 (2026).
 *
 * @module departments/logic/concepts/without-loss-generality-equivariant-extension
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 53 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const withoutLossGeneralityEquivariantExtension: RosettaConcept = {
  id: "logic-without-loss-generality-equivariant-extension",
  name: "Without-Loss-of-Generality Equivariant Extension",
  domain: 'logic',
  description:
    "'Without loss of generality' is a proof principle: when a problem has a symmetry, it is enough to treat one canonical representative of each class of symmetric cases. To make it exact, let a group act on the inputs and on the outputs, and let a canoniser send every input to a canonical one by a symmetry. A function is equivariant when transforming the input and then applying it gives the same result as applying it and then transforming the output. An equivariant function is fixed by its values on canonical inputs: any other value is found by canonising, applying the function and undoing the symmetry on the output. Kammar and Pretnar (arXiv 2611.17106, 2026) give a construction that extends any function from the canonical inputs to the whole domain and characterise the conditions on the canonisers which guarantee that it gives the unique equivariant extension. They adapt it to a dependently-typed setting, where it captures traditional symmetric w.l.o.g. arguments via the Curry-Howard correspondence, and extend it to algebraic data types. Distinct from decreasing-diagrams confluence, which certifies that diverging rewriting paths rejoin; this concept adds group symmetry, carrying definitions and proofs from canonical representatives to all inputs.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python writes the canoniser as a function returning both the canonical input and the group element used, for example sorted(xs) together with the permutation from numpy.argsort. A helper extend(f0, canonise, act_out, inverse) returns a function that computes c, g = canonise(x) and then act_out(inverse(g), f0(c)). A hypothesis property test checks equivariance, f(act_in(g, x)) == act_out(g, f(x)), over random inputs and group elements.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ expresses the pattern as a function template extend<F, Canon, Act> taking the function on canonical inputs, a canoniser returning a std::pair of canonical value and group element, and the output action. For the symmetric group the element is a std::vector<size_t> permutation obtained by sorting indices with std::sort; a test loops with std::next_permutation and asserts that the extended function commutes with every permutation.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison states the pattern as a pure higher-order function `extend : (c -> y) -> (x -> (g, c)) -> (g -> y -> y) -> (g -> g) -> x -> y`, taking the function on canonical inputs, the canoniser, the output action and the group inverse. Because definitions are pure and content-addressed, an equivariance law can sit beside it as a property test over generated inputs and permutations, and its result is cached until a dependency changes.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "logic-decreasing-diagrams-confluence",
      description: "Confluence guarantees that an object has at most one normal form; a canoniser likewise picks one representative per class of symmetric inputs, but the classes come from a group action and results are transported back along the symmetry.",
    },
    {
      type: "dependency",
      targetId: "log-formal-proof-systems",
      description: "A formal proof system derives conclusions by explicit rules; the equivariant extension turns the informal step 'without loss of generality' into such a rule, with the symmetry and the canoniser as stated premises.",
    },
    {
      type: "analogy",
      targetId: "logic-guarded-recursion",
      description: "Both are type-theoretic licences for a definition pattern: guarded recursion admits self-reference under a guard, and the equivariant extension admits giving a function or proof on canonical inputs only, each under stated conditions.",
    },
    {
      type: "analogy",
      targetId: "math-equivariant-hopf-wave-selection",
      description: "Equivariant Hopf theory studies oscillations born in systems whose equations commute with a group action; the same commuting condition, equivariance, is what a function extended from canonical inputs must satisfy here.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
