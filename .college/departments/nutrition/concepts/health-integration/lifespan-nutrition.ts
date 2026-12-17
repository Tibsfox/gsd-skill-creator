import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const lifespanNutrition: RosettaConcept = {
  id: 'nutr-lifespan-nutrition',
  name: 'Nutrition Across the Lifespan',
  domain: 'nutrition',
  description: 'Nutrient needs change across life -- the same diet does not fit an infant, a teenager, a pregnant adult and an 80-year-old. ' +
    'Infancy: WHO recommends exclusive breastfeeding for about the first 6 months, then complementary foods alongside continued breastfeeding; iron-rich foods matter as the iron stores present at birth run down. ' +
    'Childhood and adolescence: rapid growth raises needs for energy, protein, calcium and iron; most bone mass is built by the end of adolescence, so calcium and vitamin D intake then has lasting effects. ' +
    'Pregnancy and lactation: energy needs rise modestly, mainly later in pregnancy; folic acid before conception and in early pregnancy lowers the risk of neural tube defects, and iron and iodine needs rise. ' +
    'Adulthood: the focus shifts to keeping a healthy dietary pattern and preventing chronic disease. ' +
    'Older adults: energy needs fall while many nutrient needs do not, so nutrient density matters more; enough protein plus resistance exercise helps counter age-related muscle loss (sarcopenia); vitamin B12 absorption often declines with lower stomach acid; thirst weakens, raising dehydration risk. ' +
    'Reference intakes are set per life stage (for example the Dietary Reference Intakes used in the US and Canada).',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'nutr-micronutrients',
      description: 'Life-stage needs are stated as changes in specific vitamins and minerals -- folate, iron, iodine, calcium, vitamin D, B12',
    },
    {
      type: 'dependency',
      targetId: 'nutr-macronutrients',
      description: 'Energy and protein needs by life stage build on what each macronutrient does',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-health-integration',
      description: 'How sleep, activity and stress interact with diet also changes with age',
    },
  ],
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.36 + 0.3025),
    angle: Math.atan2(0.55, 0.6),
  },
};
