import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const classificationPrinciples: RosettaConcept = {
  id: 'log-classification-principles',
  name: 'Classification, Sets and Venn Diagrams',
  domain: 'logic',
  description: 'Classification sorts objects into groups by shared properties: an object belongs to a group exactly when it has the group\'s defining property. ' +
    'A good classification uses one consistent criterion at each level, and its groups are mutually exclusive (no object in two groups) and jointly exhaustive (every object in some group). ' +
    'A collection defined this way is a set. Membership is written x ∈ A ("x is an element of A"); A is a subset of B (A ⊆ B) when every member of A is also a member of B, as every square is a rectangle. ' +
    'Classifications nest into hierarchies such as biological taxonomy, where each group is a subset of the one above. ' +
    'Venn diagrams, introduced by John Venn in 1880, draw sets as overlapping circles inside a box for the whole universe of discussion: the overlap is the intersection (members of both), the combined area is the union (members of either), and the region outside a circle is its complement. ' +
    'Categorical statements become set relations: "All A are B" says A ⊆ B, "No A are B" says the circles share nothing, and "Some A are B" says the overlap is not empty, so shading a diagram can test whether a syllogism is valid. ' +
    'Sorting by properties is where learners first meet "all", "some" and "none".',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-propositions-truth-values',
      description: 'Whether an object belongs to a class is a proposition with a truth value; a class collects exactly the objects for which that proposition is true.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-shape-properties',
      description: 'The quadrilateral hierarchy is a worked classification: squares are a subset of rectangles, which are a subset of parallelograms, sorted by side and angle properties.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-predicate-logic',
      description: 'Predicate logic writes "All A are B" as ∀x(A(x) → B(x)), the formal version of the subset relation a Venn diagram draws.',
    },
  ],
  // Position: hands-on sorting and diagrams; the most elementary entry in the wing
  complexPlanePosition: {
    real: 0.85,
    imaginary: 0.1,
    magnitude: Math.sqrt(0.85 ** 2 + 0.1 ** 2),
    angle: Math.atan2(0.1, 0.85),
  },
};
