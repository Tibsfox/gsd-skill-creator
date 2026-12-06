/**
 * Propositional Dynamic Logic Program Costs -- logic concept (November-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2611.02971 (2026).
 *
 * @module departments/logic/concepts/propositional-dynamic-logic-program-costs
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 52 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const propositionalDynamicLogicProgramCosts: RosettaConcept = {
  id: "logic-propositional-dynamic-logic-program-costs",
  name: "Propositional Dynamic Logic Program Costs",
  domain: 'logic',
  description:
    "Propositional dynamic logic (PDL) is a modal logic of programs. Each program a has its own modalities: <a>P says that some execution of a ends in a state where P holds, and [a]P says that every execution does. Programs are built from atomic steps by non-deterministic choice, sequential composition, iteration and tests, and each construct has a reduction axiom, such as <a;b>P being equivalent to <a><b>P. PDL is decidable: Fischer-Ladner filtration collapses any model of a formula to a finite one whose size the formula bounds. Manoorkar and Poiger (arXiv 2611.02971, 2026) introduce NPDL, a resource-aware variant in which programs correspond to transition systems weighted by extended natural numbers and formulas express which properties are reachable by program executions within specific cost constraints. They establish the validity of the reduction axioms for the four constructs in the weighted setting, prove decidability and completeness by an adapted filtration, and give upper and lower complexity bounds using translations between standard PDL and NPDL. Distinct from Hoare logic, which reasons about a program through a precondition and a postcondition; this concept makes programs modal operators and adds cost bounds to reachability.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores each atomic program as a numpy matrix of step costs between states, with numpy.inf where no transition exists. In the min-plus reading, choice is numpy.minimum, sequence is a min-plus matrix product, a test is a diagonal of zeros and infinities, and iteration is the Floyd-Warshall shortest-path closure. A short script answers whether a program reaches a goal state within budget n by comparing the least cost with n.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ represents a weighted program as a std::vector<std::vector<uint32_t>> cost matrix, with UINT32_MAX standing for infinity and a saturating add to avoid overflow. Operator overloads give choice as element-wise std::min and sequence as a min-plus product; iteration squares the matrix joined with the zero-cost identity until it stops changing. The program prints the least cost between two states and tests it against a budget.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares `type Prog = Atom Text | Choice Prog Prog | Seq Prog Prog | Star Prog | Test Formula` and `type Cost = Finite Nat | Infinite` with pure `plus` and `least` functions. An interpreter `cost : Prog -> State -> State -> Cost` is structural recursion over the program, computing iteration as a fixed point over the finite state list; the bounded-reachability check compares the result with a Nat budget and needs no abilities.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-nonstandard-models-hoare-logic",
      description: "A Hoare triple {P} C {Q} corresponds to the dynamic-logic formula P -> [C]Q, so dynamic logic turns the triple's program into a modality that can be nested, negated and, with costs, bounded by a budget.",
    },
    {
      type: "analogy",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Both index modal operators by actions: dynamic epistemic logic uses announcements that change what agents know, while propositional dynamic logic uses programs built by choice, sequence, iteration and test that change the state.",
    },
    {
      type: "cross-reference",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "Linear temporal logic describes one trace with operators such as always and eventually, whereas dynamic logic names the programs whose executions it quantifies over; its iteration modality expresses reachability much as eventually does along a trace.",
    },
    {
      type: "cross-reference",
      targetId: "logic-decidable-first-order-fragments",
      description: "Both concern logics whose satisfiability an algorithm can decide: first-order fragments earn this by a syntactic restriction, and dynamic logic by filtration, which collapses any model of a formula to a finite one of bounded size.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
