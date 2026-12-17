import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const workingBackwards: RosettaConcept = {
  id: 'prob-working-backwards',
  name: 'Working Backwards',
  domain: 'problem-solving',
  description:
    'Heuristics lists working backwards as a rule of thumb; as a method it starts at the goal, asks what state must come just before it, and repeats until the chain reaches the givens, then reads the solution forwards. ' +
    'Pappus of Alexandria (4th century CE) called the backward search analysis and the forward reconstruction synthesis; Pólya taught the method in How to Solve It (1945). ' +
    'Undoing operations: if a number is tripled and 5 is added to give 26, subtract 5 and divide by 3 (the inverse operations in reverse order) to get 7. ' +
    'A water lily that doubles daily and covers a pond on day 30 covered half of it on day 29, one step back from the goal. ' +
    'In a game where players take 1, 2 or 3 counters and taking the last one wins, working back from zero shows the positions to leave an opponent are multiples of 4; game theory calls this backward induction. ' +
    'Planners schedule back from a deadline, and rule-based programs chain backward from a goal to the facts supporting it. ' +
    'It suits problems with one clearly specified goal and steps that reverse uniquely, especially when fewer paths lead into the goal than out of the start; with a vague goal or many possible predecessors, forward search is usually better.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'prob-heuristics',
      description: 'Heuristics names working backwards among its rules of thumb; this concept develops it into a method with steps, examples and limits.',
    },
    {
      type: 'dependency',
      targetId: 'prob-problem-representation',
      description: 'Searching back from the goal needs the problem space represented first: a precise goal state and operators that can be run in reverse.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-equations-expressions',
      description: 'Solving an equation works backwards: inverse operations undo what was done to the unknown, in the reverse of the order they were applied.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-proof-techniques',
      description: 'Proofs are often found by working back from the statement to be proved and then written forwards from the hypotheses, Pappus\'s analysis and synthesis.',
    },
  ],
  // Position: a named strategy needing a clear goal and reversible steps; intermediate
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.65 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.65),
  },
};
