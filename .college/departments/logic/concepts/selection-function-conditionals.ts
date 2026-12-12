/**
 * Selection Function Conditionals -- logic concept (August-2026 arXiv scan, Formal Logic wing).
 *
 * Source: arXiv:2608.07387 (2026).
 *
 * @module departments/logic/concepts/selection-function-conditionals
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 35 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const selectionFunctionConditionals: RosettaConcept = {
  id: "logic-selection-function-conditionals",
  name: "Selection Function Conditionals",
  domain: 'logic',
  description:
    "Stalnaker's semantics reads the conditional 'if A then C' through possible worlds instead of a truth table. A model supplies a set of worlds and a selection function which, given a proposition (the set of worlds where A holds) and a world w, returns the A-world most similar to w, and returns w itself whenever A already holds there. The conditional is true at w exactly when C is true at the selected world. Because that depends on which world is selected, not only on the truth values of A and C at w, the connective is not truth-functional: modus ponens remains valid, strengthening the antecedent fails, and a false antecedent no longer makes every conditional true. The logical problem of conditionals asks for an axiomatization of this semantics. A 2026 result (arXiv 2608.07387, 2026) notes that the sentential form is recursively axiomatizable and proves that its enrichment with first-order quantifiers is not, by showing how to interpret arithmetic in the logic. Distinct from logical connectives, which teaches the truth-functional material conditional, this concept gives the world-based reading of 'if' and the limit on axiomatizing it.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python models a proposition as a frozenset of worlds and similarity as a dict mapping each world to a list of worlds ranked by closeness, itself first. select(A, w) returns the first ranked world in A, or None when A is empty, and cond(A, C) is the frozenset of worlds whose selected world is None or lies in C. itertools.combinations enumerates every proposition, so a short loop finds a counterexample to strengthening the antecedent.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ packs a proposition over N worlds into a std::bitset<N>, so conjunction and negation are single bitwise operations. The similarity ranking is a std::array of world indices for each base world; selection scans it for the first set bit and returns an empty std::optional for an impossible antecedent. Two nested loops over all 2^N bit patterns then test whether a schema such as modus ponens holds at every world of the model.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes worlds as a sum type, type World = W0 | W1 | W2, and a proposition as a Set World. The selection function is a pure value, select : Set World -> World -> Optional World, and conditional : Set World -> Set World -> Set World collects the worlds whose selected world satisfies the consequent. Because definitions are content-addressed, two models that differ only in their ranking share every other definition.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "log-logical-connectives",
      description: "Logical connectives gives the material conditional, false only when the antecedent is true and the consequent false; the selection-function conditional keeps the other connectives truth-functional and replaces that one table with a closest-world evaluation.",
    },
    {
      type: "dependency",
      targetId: "log-predicate-logic",
      description: "Predicate logic supplies the first-order quantifiers whose addition to the selection-function semantics removes recursive axiomatizability, whereas first-order logic with truth-functional connectives has a complete proof system by the completeness theorem of 1930.",
    },
    {
      type: "cross-reference",
      targetId: "log-formal-proof-systems",
      description: "Axiomatizing a semantics means finding a formal proof system that is sound and complete for it; the logical problem of conditionals asks for exactly that, and the quantified case shows such a system need not exist.",
    },
    {
      type: "analogy",
      targetId: "logic-deontic-logic",
      description: "Standard deontic logic evaluates obligation over the deontically ideal accessible worlds, while the selection-function conditional evaluates its consequent at the single antecedent world closest to the current one; both replace truth tables with possible-world models.",
    },
    {
      type: "cross-reference",
      targetId: "logic-shared-history-ultrametric-world-similarity",
      description: "Stalnaker's selection function picks the most similar antecedent world, giving a logic recursively axiomatizable in sentential form but not with quantifiers; the shared-history ultrametric measures similarity by shared history and axiomatizes a sound and complete multi-modal logic of it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
