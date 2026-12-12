/**
 * Nonstandard Models Hoare Logic -- logic concept (August-2026 arXiv scan, Applied Logic wing).
 *
 * Source: arXiv:2608.22998 (2026).
 *
 * @module departments/logic/concepts/nonstandard-models-hoare-logic
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 36 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const nonstandardModelsHoareLogic: RosettaConcept = {
  id: "logic-nonstandard-models-hoare-logic",
  name: "Nonstandard Models Hoare Logic",
  domain: 'logic',
  description:
    "A Hoare triple {P} C {Q} states that if assertion P holds before program C runs and C terminates, then Q holds afterwards. Hoare logic derives triples by rules: an assignment axiom, rules for sequencing and branching, and a loop rule driven by an invariant. Axiomatic semantics takes these rules as the definition of what the language means. A model of a set of axioms is any structure that satisfies them, and axioms may have unintended models: first-order axioms for the natural numbers are satisfied by nonstandard structures containing elements larger than every numeral. Patrick Cousot (arXiv 2608.22998, 2026) shows that, similar to Skolem's nonstandard models of Peano's naturals, axiomatic semantics based on Hoare logic has nonstandard models and so does not specify a unique, well-defined, and formal operational semantics of programming languages. The paper proposes additional proof obligations that are always satisfied for standard trace models, so Hoare logic proofs are unchanged for these standard models. Distinct from formal proof systems, which defines axioms, inference rules, soundness and completeness, this concept covers Hoare logic and the fact that a set of rules can be satisfied by unintended models.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python represents a state as a dict, an assertion as a predicate on states, and a command as a tree of Assign, Seq, If and While dataclasses. An interpreter returns the list of final states, and check(P, C, Q) tests a triple over a bounded grid of initial states. Swapping in a loop interpreter that returns no final state shows the same derivable triples still pass; the z3 solver can discharge an invariant's verification conditions.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ models commands as a std::variant of Assign, Seq, If and While nodes and a state as a std::map from variable names to integers. The interpreter returns a std::optional state, empty when a step bound runs out, and takes the loop semantics as a template policy. std::all_of over a grid of initial states checks a triple {P} C {Q} under the standard policy and under a nonstandard one, showing which triples can tell the two apart.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares type Cmd = Skip | Assign Text Expr | Seq Cmd Cmd | If BExpr Cmd Cmd | While BExpr Cmd and leaves the meaning of a loop to an ability whose handler decides what While does. Running one program under two handlers gives two models of the same rules, and a pure function checks a triple against a List of initial states under either. The program's hash is identical in both runs; only the handler differs.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "log-formal-proof-systems",
      description: "Hoare logic is a formal proof system whose theorems are triples about programs; this concept adds the model-theoretic side, that the same axioms and rules can be satisfied by interpretations other than the intended execution model.",
    },
    {
      type: "dependency",
      targetId: "log-predicate-logic",
      description: "Hoare assertions are first-order formulas over program variables, and first-order axioms of arithmetic are the classic case of nonstandard models, so predicate logic supplies both the assertion language and the precedent for unintended models.",
    },
    {
      type: "cross-reference",
      targetId: "logic-local-completeness-abstract-interpretation",
      description: "Abstract interpretation measures a program analysis for soundness and completeness against a concrete semantics taken as given; nonstandard models of Hoare logic question whether proof rules alone determine that concrete semantics in the first place.",
    },
    {
      type: "cross-reference",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "Both concern which traces a specification constrains: temporal properties are defined on infinite traces but monitored on finite prefixes, and a partial-correctness triple speaks only about terminating runs, leaving other behaviour open to different trace models.",
    },
    {
      type: "cross-reference",
      targetId: "logic-propositional-dynamic-logic-program-costs",
      description: "A Hoare triple states that if one assertion holds before a program runs and terminates, another holds afterwards; propositional dynamic logic with program costs gives each program its own modalities and expresses which properties executions reach within cost constraints.",
    },
    {
      type: "cross-reference",
      targetId: "logic-infinitesimal-timestep-temporal-verification",
      description: "Nonstandard models of Hoare logic find that Hoare-based axiomatic semantics fixes no unique operational semantics; infinitesimal timestep temporal verification uses nonstandard analysis on purpose, carrying a broad class of temporal properties from discrete-time traces to smoothed continuous-time ones.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
