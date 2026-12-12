/**
 * Imperfect Information as Hyperproperty -- logic concept (arXiv 18-month scan 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2510.03952 (2025).
 *
 * @module departments/logic/concepts/imperfect-information-as-hyperproperty
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 65 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const imperfectInformationAsHyperproperty: RosettaConcept = {
  id: "logic-imperfect-information-as-hyperproperty",
  name: "Imperfect Information as Hyperproperty",
  domain: 'logic',
  description:
    "A trace property is a set of executions, and a system satisfies it when every one of its executions belongs to the set. A hyperproperty is a set of sets of executions: it judges how executions relate to one another, the form security policies commonly take, such as requiring that runs agreeing on public inputs agree on public outputs. An agent with imperfect information cannot observe the global state, so its strategy must choose the same action after histories it cannot tell apart: a condition on pairs of executions, hence a hyperproperty. Raven Beutner and Bernd Finkbeiner (arXiv 2510.03952, 2025) study strategy logic with imperfect information and Hyper Strategy Logic. Their main result is that both logics, restricted to formulas where no state formulas are nested within path formulas, are equivalent in the sense that instances of each can be encoded into instances of the other; the encoding from Hyper Strategy Logic into strategy logic with imperfect information constructs a self-composition of multi-agent systems and simulates hyperproperties using imperfect information. Distinct from the finite and infinite trace semantics of linear temporal logic, which judges one trace at a time, this adds properties relating several traces and shows imperfect information is one.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python represents a trace as a tuple of states and a system as a frozenset of traces. A trace property is checked with all(p(t) for t in traces); a hyperproperty needs itertools.product(traces, repeat=2), for instance testing that any two traces with equal observations carry equal actions. A short program enumerates every strategy of a two-state game and keeps those that pass the pairwise test, the uniform ones.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores a trace as std::vector<State> and a system as a std::set of traces. A trace property is a predicate under std::all_of; a hyperproperty over pairs is checked by two nested loops over the set. Self-composition makes the pair explicit: a struct holding two copies of the state steps both together, so a relation between two runs becomes an ordinary invariant of one run of the product system.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes a trace as a List State and a system as a List of traces. A trace property is a pure function Trace -> Boolean applied with List.all; a hyperproperty is a function on pairs, applied to every pair drawn from the list. An observation function State -> Obs gives indistinguishability by comparing mapped traces, and a strategy typed List Obs -> Action is uniform by construction.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "Linear temporal logic states properties of single infinite traces; a hyperproperty takes such trace-level statements and relates several traces of one system, which a set of individual traces cannot in general express.",
    },
    {
      type: "analogy",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Epistemic logic gives each agent an indistinguishability relation over possible worlds; imperfect information in strategy logic uses the same kind of relation over states to force equal choices where the agent cannot tell cases apart.",
    },
    {
      type: "cross-reference",
      targetId: "logic-strategic-ability-dynamic-action-grants",
      description: "Both concepts belong to the strategic logics that reason about what agents can achieve by their behaviour; here the strategies are limited by what an agent observes, not by its repertoire of actions.",
    },
    {
      type: "cross-reference",
      targetId: "logic-simplicial-models-distributed-knowledge",
      description: "Simplicial models take agents' local views as vertices and worlds as simplexes, so indistinguishability appears as an explicit relation with visible topology, while the hyperproperty reading makes one agent's indistinguishability an explicit relation among several executions of a system.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
