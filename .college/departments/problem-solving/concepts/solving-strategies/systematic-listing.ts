import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const systematicListing: RosettaConcept = {
  id: 'prob-systematic-listing',
  name: 'Systematic Listing',
  domain: 'problem-solving',
  description:
    'Systematic listing (making an organized list) enumerates every possibility in a planned order so none is missed or counted twice. ' +
    'The method: fix an order, hold all but one element constant, and step that element through its values before moving on — as an odometer counts. ' +
    'Tables, grids and tree diagrams give the list structure: each branch of a tree is a choice, each root-to-leaf path one complete possibility. ' +
    'Example: to make 25 cents from quarters, dimes and nickels, start with the most quarters and trade down — one quarter; two dimes and a nickel; one dime and three nickels; five nickels — 4 ways. ' +
    'An organized list also reveals counting rules: 3 shirts and 2 pairs of trousers give 3 × 2 = 6 outfits (the multiplication principle). ' +
    'Decide early whether order matters — AB and BA are two arrangements but one pair — or the list will contain duplicates. ' +
    'Mathematics uses the same idea in proof by cases; the four color theorem (Appel and Haken, 1976) was proved by a computer checking a large set of configurations. ' +
    'Limits: the number of cases grows explosively with size (combinatorial explosion), so large problems need pruning, symmetry or heuristics instead of a full list.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'prob-algorithmic-thinking',
      description: 'A systematic list is produced by a fixed procedure — an ordering rule followed step by step until every case has been generated.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-probability-foundations',
      description: 'A sample space is a systematic list of all possible outcomes; probabilities are then found by counting outcomes within it.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-logic-puzzles',
      description: 'Logic puzzles are solved by writing out all possibilities and eliminating those that break the clues — a systematic list followed by pruning.',
    },
  ],
  // Position: a concrete, procedural strategy taught early
  complexPlanePosition: {
    real: 0.75,
    imaginary: 0.3,
    magnitude: Math.sqrt(0.75 ** 2 + 0.3 ** 2),
    angle: Math.atan2(0.3, 0.75),
  },
};
