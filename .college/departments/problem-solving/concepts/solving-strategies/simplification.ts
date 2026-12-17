import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const simplification: RosettaConcept = {
  id: 'prob-simplification',
  name: 'Solving a Simpler Problem',
  domain: 'problem-solving',
  description:
    'Heuristics names solving a simpler version first as one rule of thumb; as a method it sets aside a problem that is too hard, solves a related easier one, and uses what that solution reveals. ' +
    'Pólya\'s How to Solve It calls the easier one an auxiliary problem: a special case, one part of the problem, or the problem with a condition dropped. ' +
    'Common simplifications are smaller numbers, fewer objects or dimensions (a plane before space), special or extreme cases, and idealizations such as ignoring friction before restoring it. ' +
    'A powerful sequence is specialize, find a pattern, generalize: 2, 3, 4 and 5 people make 1, 3, 6 and 10 handshakes, suggesting n(n - 1)/2, and noticing that each of n people shakes n - 1 hands, each handshake counted twice, explains it. ' +
    'A pattern from small cases is a conjecture, not a proof: joining every pair of n points on a circle gives at most 1, 2, 4, 8 and 16 regions for n = 1 to 5, but 31, not 32, for n = 6. ' +
    'A simplification helps only if it keeps the essential difficulty; one that removes it teaches nothing about the original. ' +
    'Debugging uses the same idea: a minimal reproducible example strips a failing program to the smallest case that still fails.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'prob-heuristics',
      description: 'Heuristics lists solving a simpler version first; this concept develops it into specializing, relaxing conditions and generalizing from small cases.',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-decomposition',
      description: 'Decomposition splits a problem into parts that must all be solved; simplification solves an easier version of the whole and carries the insight back.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-pattern-recognition',
      description: 'Small cases produce the sequence in which a rule is sought, as handshake counts 1, 3, 6 and 10 reveal the triangular numbers.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-proof-techniques',
      description: 'A pattern found from simpler cases is only a conjecture; mathematical induction is the standard way to prove that it holds for every n.',
    },
  ],
  // Position: a general strategy that ends in generalization and proof; intermediate
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.6 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.6),
  },
};
