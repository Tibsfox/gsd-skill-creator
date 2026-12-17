import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const softwareTesting: RosettaConcept = {
  id: 'code-software-testing',
  name: 'Software Testing and Code Coverage',
  domain: 'coding',
  description: 'Testing checks that code meets its specification by running it on chosen inputs and comparing the results with expected values taken from that specification. ' +
    'Unit tests check one function or module in isolation, often with stubs or mocks in place of its collaborators; integration tests check that parts work together; end-to-end tests drive the whole system as a user would; and regression tests keep a fixed bug fixed. ' +
    'Good test cases cover typical values, boundaries (empty input, zero, the largest allowed size) and invalid input. ' +
    'In test-driven development the test is written first and fails, then just enough code is written to make it pass, and the code is refactored with the test as a safety net. ' +
    'Code coverage measures how much of the program the tests execute. ' +
    'Statement coverage is the fraction of statements run at least once; branch coverage requires every decision to take both its true and its false outcome, which is stronger; path coverage asks for every route through the code. ' +
    'Coverage shows what is untested, since a line that never ran has never been checked, but it does not prove correctness: a test can execute a line without asserting anything about its result. ' +
    'As Edsger Dijkstra put it, testing can show the presence of bugs but never their absence.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'code-control-flow',
      description: 'Branch and path coverage are defined over the if/else and loop decisions of control flow, so test cases are designed against those paths.',
    },
    {
      type: 'dependency',
      targetId: 'code-debugging-strategies',
      description: 'A failing test is a reliable reproduction of a bug, the first step of debugging, and the same test then guards the fix as a regression test.',
    },
    {
      type: 'analogy',
      targetId: 'agent-skill-coverage-metric',
      description: 'Skill coverage transposes statement and branch coverage onto skill clauses and trajectories, keeping the rule that unexercised means untested, not correct.',
    },
  ],
  // Position: concrete practice, with coverage adding a measurement layer above debugging
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.65 ** 2 + 0.5 ** 2),
    angle: Math.atan2(0.5, 0.65),
  },
};
