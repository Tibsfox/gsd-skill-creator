/**
 * Descriptive Complexity -- logic concept (September-2026 arXiv, Applied Logic wing).
 *
 * Source: arXiv:2609.18261 (2026).
 *
 * @module departments/logic/concepts/descriptive-complexity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 40 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const descriptiveComplexity: RosettaConcept = {
  id: "logic-descriptive-complexity",
  name: "Descriptive Complexity",
  domain: 'logic',
  description:
    "Descriptive complexity measures a decision problem by the logic needed to state it, not by the time or memory needed to decide it. A problem is a property of finite structures that does not depend on how the elements are named, and a logic captures a complexity class when the properties it defines are exactly the problems in the class. Fagin's theorem is the founding case: existential second-order logic defines exactly the NP properties. Membership then becomes a defining formula, and hardness is transferred by reductions that are themselves first-order definable. The paper (arXiv 2609.18261, 2026) builds a Lean library on these principles. It proves 73 completeness results, on 68 problems or problem families, over 14 different classes; relations between the classes established inside the logic and not by machine simulation, among them NL = coNL and the Abiteboul-Vianu theorem; and unconditional lower bounds, among them FO(≤) ⊊ FO(≤, TC). Distinct from decidable first-order fragments, which asks whether, and at what cost, satisfiability can be decided for a syntactic fragment: this turns logic into the measure, a class being the set of properties a logic can define.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python represents a finite structure as a universe range(n) plus relations stored as sets of tuples, and a first-order sentence as nested any() and all() calls, so a sentence with k nested quantifiers costs about n**k checks. An existential second-order sentence adds an outer loop from itertools.product over candidate relations, the counterpart of an NP machine's guess. A short script decides 3-colourability of K3 and K4 this way.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores a binary relation on n elements as a std::vector of std::bitset rows, so an atomic test is a bit lookup and each quantifier a loop over the universe. Transitive closure is Warshall's algorithm: for each k and i, or row k into row i whenever bit k of row i is set. A least fixed point is a do-while loop that reapplies the defining formula until no bit changes, and the program prints the reachability pairs added at each stage.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison models a structure as a value holding a universe size and relations as sets of Nat pairs, and a formula as a recursive type with constructors such as Exists, Forall, Rel and TC, interpreted by a pure eval function. A first-order reduction is then plain data: a formula defining the target relation from the source one, applied by a function from structures to structures, so composing two reductions is function composition.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-decidable-first-order-fragments",
      description: "Decidable fragments ask whether, and at what cost, an algorithm can decide if a sentence of a given syntax has any model; descriptive complexity fixes the finite model as input and asks which logic defines a class of problems.",
    },
    {
      type: "dependency",
      targetId: "log-predicate-logic",
      description: "Descriptive complexity builds on predicate logic's quantifiers and relations, evaluating sentences on finite structures and extending first-order logic with second-order quantifiers, transitive closure and fixed-point operators.",
    },
    {
      type: "cross-reference",
      targetId: "logic-gaifman-locality-normal-form",
      description: "Gaifman locality says first-order sentences express only local properties, a standard route to showing that graph connectivity is not first-order definable and so that operators such as transitive closure add real power.",
    },
    {
      type: "analogy",
      targetId: "logic-algorithmic-information-conservation",
      description: "Kolmogorov complexity measures a string by the length of its shortest program; descriptive complexity measures a problem by the logical resources needed to define it, so both replace running cost with description cost.",
    },
    {
      type: "cross-reference",
      targetId: "logic-formula-size-games-succinctness",
      description: "Descriptive complexity says a logic captures a complexity class when the properties it defines are exactly the class's problems, whereas formula size games and succinctness use model-comparison games to prove lower bounds on the size of the smallest formula defining a property.",
    },
    {
      type: "cross-reference",
      targetId: "logic-primitive-recursion-time-bound-characterization",
      description: "Descriptive complexity measures problems by the logic needed to state them rather than by time, capturing NP via Fagin's theorem; the primitive recursion time-bound characterization instead uses a running-time bound to show satisfiability and every NP problem are primitive recursive.",
    },
    {
      type: "analogy",
      targetId: "logic-type-system-polynomial-time-characterization",
      description: "Descriptive complexity's founding case is Fagin's theorem, existential second-order logic defining exactly the NP properties; a polynomial-time type system matches its class exactly by typing: every well-typed program runs in polynomial time, and some such program solves each polynomial-time problem.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
