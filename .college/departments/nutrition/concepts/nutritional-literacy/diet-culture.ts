import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const dietCulture: RosettaConcept = {
  id: 'nutr-diet-culture',
  name: 'Diet Culture and Body Weight Science',
  domain: 'nutrition',
  description: 'Diet culture equates thinness with health and moral worth and treats weight loss as the route to health; nutritional literacy weighs it against the evidence. ' +
    'Weight-centric framework: makes weight loss the goal and sorts people by body mass index (kg/m²; WHO: 25-29.9 overweight, 30 or more obese), a cheap screen that ignores muscle and fat distribution; waist circumference adds information on visceral fat. ' +
    'Health-centric framework: targets behaviors -- diet quality, activity, sleep -- regardless of weight; these can improve blood pressure, blood lipids and fitness even when weight is unchanged. ' +
    'Body weight science: weight is regulated by biology and environment, and twin, family and adoption studies put BMI heritability at roughly 40-70%; after weight loss, energy expenditure falls more than predicted (adaptive thermogenesis) while ghrelin rises and leptin falls, so most people regain much of the weight within a few years. ' +
    'Weight stigma: blame and bias harm health directly, through stress and avoided care. ' +
    'Intuitive eating (Evelyn Tribole and Elyse Resch, 1995): eating by internal hunger and fullness cues instead of diet rules, linked in studies to better body image and less disordered eating. ' +
    'Balance: anti-diet critiques do not erase the links of visceral fat to type 2 diabetes and heart disease, and modest 5-10% weight loss improves blood glucose and blood pressure for some people.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'nutr-metabolism-energy',
      description: 'Energy balance and metabolic rate explain why the body defends its weight and why lost weight is hard to keep off',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-food-marketing',
      description: 'The diet industry sells with the same health halos and selective science that food marketing uses',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-health-integration',
      description: 'Mindful eating, part of integrating nutrition with health behaviors, is a close cousin of intuitive eating -- both move attention from rules to hunger and fullness cues',
    },
  ],
  // Position: everyday messages read against physiology; contested evidence places it above the label-reading siblings
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.6 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.6),
  },
};
