/**
 * LTL Finite-Infinite Trace Semantics -- logic concept (August-2026 arXiv scan, Formal Logic wing).
 *
 * Source: arXiv:2608.23096, arXiv:2608.02454 (2026).
 *
 * @module departments/logic/concepts/ltl-finite-infinite-trace-semantics
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 30 * 2 * Math.PI / 61;
const radius = 0.85;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const ltlFiniteInfiniteTraceSemantics: RosettaConcept = {
  id: "logic-ltl-finite-infinite-trace-semantics",
  name: "LTL Finite-Infinite Trace Semantics",
  domain: 'logic',
  description:
    "Linear temporal logic (LTL) states properties of infinite traces, sequences of states, with operators such as always (G), eventually (F) and until (U). A monitor sees only a finite prefix. A prefix is definitive for a property when no further observation can change the answer: a bad prefix refutes it, a good prefix establishes it, and the three-valued LTL3 reports false, true or inconclusive. A safety property is one whose every violation has a bad prefix, a liveness property has no bad prefix, and every linear-time property is the intersection of one of each. The Infinite, in Finite Time (arXiv 2608.23096, 2026) enriches LTL semantics with definitive prefixes to give an inductive semantics for LTL3, shows that the semantics of LTL and of LTL3 are isomorphic and that formula progression is sound and complete up to finite traces with respect to its semantics, and arranges monitorability classes into a hierarchy, all mechanised in Isabelle/HOL. A second paper (arXiv 2608.02454, 2026) gives the first translation from LTL to LTLf+, which lifts finite-trace LTLf to infinite traces. Distinct from many-valued logic, which tabulates extra truth values for static propositions; this adds what a finite observation settles about infinite behaviour.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python represents a formula as nested tuples such as ('U', 'p', 'q') and a trace prefix as a list of sets of atom names. A recursive progress(phi, state) rewrites the formula after each observed state and simplifies against True and False; a loop over the prefix reports true or false when the residue collapses to a constant. Any other residue is inconclusive only if it is neither valid nor unsatisfiable, a separate check. itertools.product lists every length-3 prefix.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ models a formula as a std::variant of node structs held through std::shared_ptr and writes progression as a std::visit that returns a simplified formula. A monitor for one fixed property is smaller: a deterministic transition table indexed by state and by the bitmask of atoms that hold, each state labelled with an enum class Verdict of True, False or Inconclusive. The Spot library provides LTL parsing and translation to automata.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares the syntax as a sum type, type Ltl = Atom Text | Not Ltl | And Ltl Ltl | Or Ltl Ltl | Next Ltl | Always Ltl | Eventually Ltl | Until Ltl Ltl | Top | Bottom, and progression as a pure pattern-matching function from a Set of Text and an Ltl to an Ltl. Monitoring a prefix is a left fold of that function over a list of states, and a three-constructor Verdict type names the outcome.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-many-valued-logic",
      description: "LTL3 takes the idea of a third truth value, but its inconclusive verdict means the observed prefix has not settled the property, and it is not computed connective by connective from Kleene's tables.",
    },
    {
      type: "dependency",
      targetId: "log-propositional-logic",
      description: "LTL extends propositional logic: each state of a trace is a truth assignment to the atomic propositions, and the temporal operators quantify over the positions of that sequence of assignments.",
    },
    {
      type: "cross-reference",
      targetId: "logic-interval-algebra-temporal-retrieval",
      description: "Both reason formally about time, but interval algebra relates time intervals to one another, whereas trace semantics judges an unbounded sequence of states against a property from a finite observed prefix.",
    },
    {
      type: "cross-reference",
      targetId: "agent-trace-corpus-behavior-automaton",
      description: "That concept compresses observed agent traces into a finite-state machine used for online runtime monitoring; this one supplies the semantics of what verdict a monitor may soundly issue after a finite prefix.",
    },
    {
      type: "cross-reference",
      targetId: "logic-kamp-temporal-expressive-completeness",
      description: "Trace semantics writes every linear-time property as the intersection of a safety and a liveness property, while Kamp temporal expressive completeness uses Gabbay's separation theorem to split every formula with until and since into pure-past, present and pure-future parts.",
    },
    {
      type: "cross-reference",
      targetId: "logic-imperfect-information-as-hyperproperty",
      description: "LTL trace semantics states properties of infinite traces, judged from finite prefixes; imperfect information, read as a hyperproperty, is instead a condition on pairs of executions: a strategy must choose the same action after histories the agent cannot tell apart.",
    },
    {
      type: "cross-reference",
      targetId: "logic-strategic-ability-dynamic-action-grants",
      description: "LTL trace semantics asks what a finite prefix settles about a property of an infinite trace; strategic ability with dynamic action grants asks instead what coalitions can enforce in a game whose available actions can be granted and revoked.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
