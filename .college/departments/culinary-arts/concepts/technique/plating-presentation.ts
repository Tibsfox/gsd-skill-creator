import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const platingPresentation: RosettaConcept = {
  id: 'cook-plating-presentation',
  name: 'Plating and Presentation',
  domain: 'culinary-arts',
  description: 'Plating is the arrangement of food on the plate so that a dish looks appealing, is easy to eat and reaches the diner as the cook intended. ' +
    'The plate is the frame: its size, shape and color set off the food, and a clean rim keeps the arrangement tidy. ' +
    'Common principles come from visual composition: a focal point, usually the main item; height, built by stacking or leaning components; groupings in odd numbers, which look more natural than even ones; contrast of color, shape and texture; and deliberate negative space so the plate does not look crowded. ' +
    'Garnishes should be edible and belong to the dish, echoing an ingredient or adding a needed accent rather than decorating at random. ' +
    'Layouts range from the classic clock-face arrangement, with the protein at about six o\'clock nearest the diner and the starch and vegetables behind it, to free-form and natural styles that scatter components, repeat a garnish motif at several sizes, or use branching herb sprigs and leaves to echo shapes found in nature. ' +
    'Presentation changes how food is perceived, affecting expected flavor and apparent portion size. ' +
    'It must never cost the dish its temperature, so plates are warmed or chilled and assembled quickly, nor its food safety, so hand-placed items are handled with clean tools or gloves.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'art-composition-principles',
      description: 'Plating applies visual composition, including focal point, balance, contrast and negative space, to food on a plate.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-fractal-geometry',
      description: 'Natural-style plating repeats garnish motifs at several sizes and uses branching herb sprigs, informal instances of self-similar form.',
    },
    {
      type: 'cross-reference',
      targetId: 'cook-temperature-danger-zone',
      description: 'Plating must be quick enough that hot food stays hot and cold food stays cold, keeping assembled components out of the danger zone.',
    },
  ],
  // Position: hands-on finishing technique with an aesthetic layer
  complexPlanePosition: {
    real: 0.8,
    imaginary: 0.1,
    magnitude: Math.sqrt(0.8 ** 2 + 0.1 ** 2),
    angle: Math.atan2(0.1, 0.8),
  },
};
