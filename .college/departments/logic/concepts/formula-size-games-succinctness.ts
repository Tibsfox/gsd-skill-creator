/**
 * Formula Size Games and Succinctness -- logic concept (November-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2611.41525 (2026).
 *
 * @module departments/logic/concepts/formula-size-games-succinctness
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 55 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const formulaSizeGamesSuccinctness: RosettaConcept = {
  id: "logic-formula-size-games-succinctness",
  name: "Formula Size Games and Succinctness",
  domain: 'logic',
  description:
    "Succinctness compares logics by how short a formula each needs to define a property, an axis separate from expressive power: two logics that define the same properties can differ exponentially in the size of the smallest defining formula. Size lower bounds come from formula-size games, model-comparison games on two sets of pointed structures: one player tries to assemble, within a budget, a formula true on the first set and false on the second, and a winning strategy for the opponent shows that no formula within the budget separates them. Pfau (arXiv 2611.41525, 2026) modifies the Hella-Vilander formula-size game for modal logic into the M-ON game, which captures the necessary number of modal operators, and shows an exponential succinctness gap between modal logic and its extension with bi-implication on structures with a transitive and reflexive accessibility relation, and with a symmetrical and reflexive one; for transitive and symmetrical relations the gap disappears. A version for computation tree logic shows bi-implication permits exponentially fewer temporal operators, and without it DAGs or circuits are exponentially more succinct than formulas for both logics. Distinct from descriptive complexity, which asks which logic can define a property at all; this measures how large the defining formula must be.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python writes a modal formula as nested tuples such as ('dia', ('iff', 'p', 'q')) and measures it twice: a recursive function counts occurrences in the tree, and collecting subterms into a set counts the DAG. A brute-force search with itertools then enumerates every formula up to a budget and tests it on two lists of pointed Kripke models stored as dicts, returning the least budget that separates the lists.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ models formulas as a std::variant of Atom, Not, And, Or, Iff, Dia and Box nodes held by std::shared_ptr, so shared subformulas form a DAG: an std::unordered_set of node pointers gives the DAG size and a recursive std::visit gives the tree size. A game solver memoises positions (bitmask of left models, bitmask of right models, remaining budget) in a std::map and reports which player wins.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares a data type Formula with constructors Atom, Not, And, Or, Iff, Dia and Box, and writes size and modalCount as pure functions by pattern matching. A recursive function separates takes a formula and two lists of pointed models and returns true when the formula holds on every model of the first list and fails on every model of the second; a test> watch compares p <-> q with its expansion.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-descriptive-complexity",
      description: "Descriptive complexity classifies a problem by the logic needed to state it at all; succinctness refines the comparison between logics of equal expressive power by asking how large the defining formula must be.",
    },
    {
      type: "analogy",
      targetId: "logic-gaifman-locality-normal-form",
      description: "Gaifman locality bounds what first-order logic can express, a tool for showing a property is not definable; formula-size games play the same role for length, showing a property is not definable within a size budget.",
    },
    {
      type: "cross-reference",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Epistemic logic evaluates its knowledge operator on possible-world models with an accessibility relation; formula-size games for modal logic are played on sets of such pointed structures, and the class of relations decides whether a gap appears.",
    },
    {
      type: "cross-reference",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "Linear temporal logic states properties of traces with operators such as always, eventually and until; the cited paper carries its operator-counting game to computation tree logic and counts temporal operators there.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
