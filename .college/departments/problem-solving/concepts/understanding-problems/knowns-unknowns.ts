import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const knownsUnknowns: RosettaConcept = {
  id: 'prob-knowns-unknowns',
  name: 'Givens, Unknowns and Conditions',
  domain: 'problem-solving',
  description:
    'Constraints and Resources maps what cannot change and what is available, and Problem Representation asks Pólya\'s questions about the unknown, data and condition; this concept is the inventory that answers them before a method is chosen. ' +
    'A common layout in physics and engineering writes three lists first: Given (each quantity with its value and unit), Find (the unknown, with the unit the answer must have) and Constraints or assumptions. ' +
    'Givens are often hidden in the wording: "starts from rest" means an initial velocity of 0, "a dozen" means 12, "consecutive integers" means n and n + 1. ' +
    'Implicit constraints count as much as stated ones: counts of people are whole and lengths positive, ruling out answers the algebra allows. ' +
    'Then check the data: missing data are looked up, estimated or replaced by a stated assumption; an unused given is a distractor or a missed relation; contradictory data mean a misreading or an ill-posed problem. ' +
    'Counting helps: n unknowns generally need n independent equations, fewer leave a family of solutions, and more risk inconsistency. ' +
    'The unit of the unknown suggests how the givens combine, as metres per second points to a distance divided by a time. ' +
    'In planning, the same sorting separates known knowns, known unknowns to research, and unknown unknowns that call for safety margins.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'prob-constraints-resources',
      description: 'Constraints and resources map what cannot change and what is available; listing the givens, the unknown and the conditions completes that inventory.',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-problem-representation',
      description: 'Once givens, unknown and conditions are listed, representation arranges them in a diagram, table or equation that shows how they connect.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-variables-unknowns',
      description: 'Naming the unknown is the first step of algebra: a letter stands for the quantity to find, and the givens become the numbers around it.',
    },
    {
      type: 'cross-reference',
      targetId: 'sci-measurement-units',
      description: 'Writing each given with its unit enables dimensional analysis, which checks that the givens combine into the unit the unknown requires.',
    },
  ],
  // Position: a concrete checklist applied at the start of every problem
  complexPlanePosition: {
    real: 0.8,
    imaginary: 0.35,
    magnitude: Math.sqrt(0.8 ** 2 + 0.35 ** 2),
    angle: Math.atan2(0.35, 0.8),
  },
};
