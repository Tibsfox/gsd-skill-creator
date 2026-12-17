import type { RosettaConcept } from '../../../rosetta-core/types.js';

export const goldenRatio: RosettaConcept = {
  id: 'math-golden-ratio',
  name: 'Golden Ratio',
  domain: 'mathematics',
  description: 'The golden ratio phi = (1 + sqrt 5)/2, about 1.618, is the proportion obtained when a whole is divided into two parts so that the whole relates to the larger part as the larger part relates to the smaller: (a + b)/a = a/b. ' +
    'Euclid\'s Elements calls this division in extreme and mean ratio. ' +
    'Writing the condition in terms of phi = a/b gives phi^2 = phi + 1, so 1/phi = phi - 1, about 0.618. ' +
    'Ratios of consecutive Fibonacci numbers (1, 1, 2, 3, 5, 8, 13, ...) converge to phi, and Binet\'s formula expresses each Fibonacci number through powers of phi. ' +
    'Its continued fraction is [1; 1, 1, 1, ...], all ones, which makes phi, in the precise sense of the Hurwitz theorem, one of the irrational numbers hardest to approximate by fractions. ' +
    'Geometrically, cutting a square from a golden rectangle leaves a smaller golden rectangle, and quarter-circle arcs drawn in the successive squares approximate the golden spiral, a logarithmic spiral; in a regular pentagon the ratio of a diagonal to a side is phi. ' +
    'Artists and architects have used the ratio as a proportioning system in composition, for example for canvas formats and layout grids, but many popular claims about its presence in famous buildings, paintings and the human body are overstated.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'math-ratios',
      description: 'The golden ratio is one particular proportion, (a + b)/a = a/b, so it rests on proportional reasoning with ratios.',
    },
    {
      type: 'cross-reference',
      targetId: 'art-composition-principles',
      description: 'Composition guides sometimes use the golden ratio and golden spiral as a proportioning system alongside the rule of thirds.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-fractal-geometry',
      description: 'A golden rectangle contains a smaller copy of itself once a square is removed, a simple case of self-similarity across scales.',
    },
  ],
  // Position: a concrete algebraic proportion, just above basic ratios
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.3,
    magnitude: Math.sqrt(0.5 ** 2 + 0.3 ** 2),
    angle: Math.atan2(0.3, 0.5),
  },
};
