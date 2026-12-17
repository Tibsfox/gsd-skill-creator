import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const problemTypes: RosettaConcept = {
  id: 'prob-problem-types',
  name: 'Types of Problems',
  domain: 'problem-solving',
  description:
    'Recognizing what kind of problem you face tells you which methods can work. ' +
    'Well-defined problems have a clear starting state, a clear goal and known permitted moves — solving an equation, a chess endgame. ' +
    'Ill-defined (ill-structured) problems leave the goal, constraints or methods open — design a better school, write a good essay — so part of the work is defining them (Herbert Simon analyzed the distinction in 1973). ' +
    'Optimization problems ask for the best feasible option, judged by an objective such as cost, time or distance — the shortest delivery route, the cheapest balanced diet. ' +
    'Decision problems ask which option to choose when outcomes are uncertain or criteria conflict, using criteria, probabilities and expected value (in computer science, a decision problem is a yes-or-no question). ' +
    'Puzzles are well-defined problems with a hidden but definite solution, often built so a habitual assumption blocks it — river crossings, Sudoku, matchstick problems. ' +
    'Other contrasts: routine versus non-routine (whether a known method exists) and convergent versus divergent (one correct answer or many acceptable ones). ' +
    'Classification is about fit, not labels: an algorithm suits a well-defined task, iteration with feedback suits an ill-defined one, and real problems often mix types, as when a design problem contains an optimization step.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'prob-problem-definition',
      description: 'Classifying a problem uses what definition establishes — whether the goal, the constraints and the success criteria are clear.',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-wicked-problems',
      description: 'Wicked problems are the far end of the ill-defined scale: no definitive formulation, no stopping rule and no test of correctness.',
    },
    {
      type: 'cross-reference',
      targetId: 'crit-decision-frameworks',
      description: 'Decision problems are handled with the tools described there — weighted criteria, expected value and pre-mortems.',
    },
  ],
  // Position: a practical taxonomy with everyday examples; early in the sequence
  complexPlanePosition: {
    real: 0.75,
    imaginary: 0.3,
    magnitude: Math.sqrt(0.75 ** 2 + 0.3 ** 2),
    angle: Math.atan2(0.3, 0.75),
  },
};
