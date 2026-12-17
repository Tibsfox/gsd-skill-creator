import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const problemRepresentation: RosettaConcept = {
  id: 'prob-problem-representation',
  name: 'Problem Representation',
  domain: 'problem-solving',
  description:
    'Problem representation is building an accurate mental model of a problem before trying to solve it. ' +
    'Pólya\'s first step in How to Solve It (1945) is to understand the problem: what is the unknown, what are the data, what is the condition? ' +
    'Restating the problem in your own words tests understanding — a gap in the restatement marks a gap in the model. ' +
    'External representations make structure visible: a diagram for spatial relations, a table for combinations, a graph for change over time, an equation once quantities are named. ' +
    'Newell and Simon described a representation as a problem space — an initial state, a goal state, the operators that move between states, and the constraints on them. ' +
    'Representation changes difficulty: structurally identical versions of the Tower of Hanoi took up to sixteen times as long to solve in some presentations, and the mutilated checkerboard puzzle becomes easy once each domino is seen as covering one black and one white square. ' +
    'Experts represent problems by deep structure: physics experts sorted problems by principles such as conservation of energy, novices by surface features such as inclined planes (Chi, Feltovich and Glaser, 1981). ' +
    'Check the model against the original statement before solving — a wrong representation yields a correct answer to the wrong problem.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'prob-problem-definition',
      description: 'A representation models the problem that definition has identified — the root problem has to be chosen before it can be modeled.',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-heuristics',
      description: 'Drawing a diagram and solving a simpler version are heuristics that work by changing how the problem is represented.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-variables-unknowns',
      description: 'Naming unknown quantities as variables turns a worded problem into equations, an algebraic representation that can be manipulated.',
    },
  ],
  // Position: a concrete first step using diagrams, tables and restatement
  complexPlanePosition: {
    real: 0.8,
    imaginary: 0.2,
    magnitude: Math.sqrt(0.8 ** 2 + 0.2 ** 2),
    angle: Math.atan2(0.2, 0.8),
  },
};
