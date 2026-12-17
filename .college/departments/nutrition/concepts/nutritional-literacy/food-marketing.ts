import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const foodMarketing: RosettaConcept = {
  id: 'nutr-food-marketing',
  name: 'Food Marketing and Health Claims',
  domain: 'nutrition',
  description: 'Food marketing shapes what people believe is healthy -- recognising its techniques is part of nutritional literacy. ' +
    'Health halo: one positive cue ("organic", "low-fat", "gluten-free", "natural") leads shoppers to judge the whole product healthier than its nutrient content supports, and can lead them to eat more of it. ' +
    'Front-of-package claims: nutrient content claims ("low sodium") have regulated definitions; looser wording ("made with whole grains", "wholesome") may not. Check the nutrition facts panel and ingredient list. ' +
    '"Natural" and "superfood": in the US, "natural" has no formal FDA definition for most foods, and "superfood" is a marketing term with no regulatory meaning. ' +
    'Supplements: under US law (DSHEA, 1994) supplements can carry structure/function claims ("supports immune health") without FDA pre-approval, alongside a disclaimer that the FDA has not evaluated the statement. ' +
    'Selective science: marketing cites single favourable studies, industry-funded research, or results in cells and animals as if they showed health outcomes in people. ' +
    'Marketing to children: characters, games and toy tie-ins are concentrated on high-sugar, high-salt products; many countries restrict it. ' +
    'Placement and price: end-of-aisle displays, checkout placement and multi-buy offers steer purchases independently of nutrition. ' +
    'Literacy habit: ask who is making the claim, what exactly is claimed, and what the label and the evidence say.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'nutr-reading-food-labels',
      description: 'Seeing through a claim means checking it against the label -- the nutrition facts panel and ingredient list are the reference',
    },
    {
      type: 'cross-reference',
      targetId: 'crit-advertising-persuasion',
      description: 'Food advertising applies the general persuasion techniques -- halo effects, social proof, scarcity -- to health',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-nutrition-research-literacy',
      description: 'Marketing often cites research; judging whether a cited study supports the claim takes research literacy',
    },
  ],
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.45,
    magnitude: Math.sqrt(0.36 + 0.2025),
    angle: Math.atan2(0.45, 0.6),
  },
};
