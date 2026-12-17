import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const logicInProgramming: RosettaConcept = {
  id: 'log-logic-in-programming',
  name: 'Logic in Programming',
  domain: 'logic',
  description: 'Programs run on logic. A Boolean expression such as (age >= 18 && hasTicket) is a proposition that is either true or false; && is conjunction, || disjunction and ! negation. ' +
    'Most languages short-circuit: in A && B, B is not evaluated when A is false, so a guard like (x != 0 && y / x > 2) never divides by zero. ' +
    'De Morgan\'s laws simplify negated conditions: !(a && b) is equivalent to !a || !b. ' +
    'A conditional statement runs its branch when the condition is true, and a chain of if/else-if branches should cover every case exactly once, which a truth table can check. ' +
    'A loop invariant is a property that holds before a loop starts and is preserved by every iteration; when the loop ends, the invariant together with the negated loop condition gives the result. A variant, a non-negative quantity that decreases on every pass, shows that the loop terminates. ' +
    'Hoare logic (1969) makes this formal with triples {P} C {Q}: if precondition P holds and command C terminates, postcondition Q holds afterwards. ' +
    'Formal verification proves that a program meets its specification for every input, with proof assistants, model checkers or SAT/SMT solvers; testing checks only the inputs tried and, as Dijkstra put it, can show the presence of bugs but never their absence.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-propositional-logic',
      description: 'Boolean expressions are propositional formulas, and simplifying or checking a condition uses the equivalences and truth tables of propositional logic.',
    },
    {
      type: 'cross-reference',
      targetId: 'code-control-flow',
      description: 'Selection and iteration in control flow are where Boolean conditions decide which statements run and how many times a loop repeats.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-nonstandard-models-hoare-logic',
      description: 'The Hoare triples and invariant-driven loop rule introduced here are the axiomatic semantics whose unintended, nonstandard models that concept studies.',
    },
    {
      type: 'cross-reference',
      targetId: 'code-software-testing',
      description: 'Testing samples inputs while verification covers all of them; the two are complementary ways to gain confidence that code meets its specification.',
    },
  ],
  // Position: concrete code applications of propositional logic, up to invariants and verification
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.6 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.6),
  },
};
