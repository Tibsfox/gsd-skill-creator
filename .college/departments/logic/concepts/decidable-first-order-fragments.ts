/**
 * Decidable First-Order Fragments -- logic concept (August-2026 arXiv scan, Formal Logic wing).
 *
 * Source: arXiv:2608.02013 (2026).
 *
 * @module departments/logic/concepts/decidable-first-order-fragments
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 32 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const decidableFirstOrderFragments: RosettaConcept = {
  id: "logic-decidable-first-order-fragments",
  name: "Decidable First-Order Fragments",
  domain: 'logic',
  description:
    "A fragment of first-order logic is a set of formulas picked out by a syntactic restriction, and it is decidable when an algorithm can tell, for every sentence in it, whether some structure makes the sentence true. Satisfiability for full first-order logic is undecidable, so decidability has to be bought by giving up syntax. Two classic purchases are the two-variable fragment (FO2), whose formulas use only the variables x and y, and the guarded fragment (GF), where each quantifier is relativised by an atom containing every free variable of the quantified subformula. Basic modal logic translates into both, one reason modal and description logics are so often decidable. The triguarded fragment (arXiv 2608.02013, 2026) subsumes both by requiring guards only for subformulae with three or more free variables; when restricting the use of equality its satisfiability is N2ExpTime-complete, dropping to NExpTime-complete when the maximum predicate arity is fixed, it has the finite model property, and liberal use of equality leads to undecidability. Distinct from predicate logic, which covers quantifiers, completeness and incompleteness: this concept maps where, inside first-order syntax, satisfiability stops being decidable.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds a formula as nested tuples, such as ('exists', 'y', ('and', ('R', 'x', 'y'), ('P', 'y'))), and a recursive free_vars returns a frozenset per subformula. A tree walk tests at most two variable names for FO2, a covering guard atom at each quantifier for GF, and a guard only where three or more variables are free for the triguarded rule. itertools.product((0, 1), repeat=n*n) lists every relation on range(n).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ models the syntax tree as a std::variant of Atom, Not, And and Exists nodes held through std::unique_ptr, and std::visit computes each node's free variables as a std::bitset<64>. Where count() is 3 or more, the guard test checks that one atom's bitset covers the body's. For model search a binary relation on n elements is an n*n-bit std::uint64_t mask, so a loop over the 16 masks for n = 2 tests every two-element model.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares the syntax as a recursive type, type Formula = Atom Text [Text] | Not Formula | And Formula Formula | Exists Text Formula, and each fragment test as a pure function Formula -> Boolean by pattern matching, with free variables collected in a Set Text. Definitions are stored by content hash; inFO2, inGF and inTGF are three such definitions, and a test> watch pins that sample formulas passing inFO2 or inGF also pass inTGF.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "log-predicate-logic",
      description: "Each fragment is a syntactic subset of predicate logic, so the quantifiers, variables and predicates introduced there are the raw material that the two-variable and guarded restrictions cut down.",
    },
    {
      type: "dependency",
      targetId: "log-formal-proof-systems",
      description: "A complete proof system lets a machine enumerate proofs and so recognise unsatisfiable sentences; a fragment's finite model property supplies the matching search for models, and the two searches together decide satisfiability.",
    },
    {
      type: "cross-reference",
      targetId: "logic-deontic-logic",
      description: "Deontic logic adds an obligation operator that behaves as a modal box; translating box formulas into first-order syntax yields guarded, two-variable quantification, one standard explanation of why basic modal reasoning is decidable.",
    },
    {
      type: "analogy",
      targetId: "log-propositional-logic",
      description: "Propositional satisfiability is decided by checking finitely many truth assignments; a fragment whose satisfiable sentences always have models below a computable size bound recovers that kind of finite search inside first-order logic, at far higher cost.",
    },
    {
      type: "cross-reference",
      targetId: "logic-descriptive-complexity",
      description: "Decidable first-order fragments map where satisfiability stops being decidable inside first-order syntax, while descriptive complexity makes logic the measure, capturing a complexity class such as NP by the logic whose definable properties are exactly its problems.",
    },
    {
      type: "cross-reference",
      targetId: "logic-gaifman-locality-normal-form",
      description: "Decidable first-order fragments ask whether some structure makes a sentence true, which is undecidable for full first-order logic, while the Gaifman locality normal form works on a structure already given, reducing evaluation of a sentence to inspecting bounded-radius neighbourhoods.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
