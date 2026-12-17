import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const sportsNutrition: RosettaConcept = {
  id: 'nutr-sports-nutrition',
  name: 'Sports Nutrition',
  domain: 'nutrition',
  description: 'Sports nutrition matches fuel, protein and fluid to training and competition -- enough total energy first, then timing and amounts. ' +
    'Carbohydrate: muscle and liver glycogen fuel moderate to hard exercise and are limited, so daily intake scales with training load, from about 3-5 g per kg of body mass on light days to 8-12 g/kg in very heavy endurance training. ' +
    'Carbohydrate loading: before events longer than about 90 minutes, 10-12 g/kg/day for 36-48 hours with tapered training supercompensates muscle glycogen and delays fatigue; the old depletion phase is no longer considered necessary. ' +
    'During exercise: 30-60 g of carbohydrate per hour sustains blood glucose; beyond about 2.5 hours, up to 90 g/h can be absorbed when glucose and fructose are combined, since they use different intestinal transporters. ' +
    'Protein: athletes need about 1.2-2.0 g/kg/day versus the 0.8 g/kg RDA; about 0.3 g/kg (20-40 g) every 3-4 hours, including after training and before sleep, supports muscle protein synthesis; the daily total matters more than a narrow post-exercise window. ' +
    'Hydration: each kilogram lost during training is about a liter of sweat; losses above about 2% of body mass impair endurance, while drinking more than is lost risks hyponatremia. ' +
    'Supplements: few have strong evidence -- caffeine, creatine, nitrate and buffering agents among them -- so food comes first.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'nutr-metabolism-energy',
      description: 'Glycolysis, fat oxidation and ATP supply explain why carbohydrate fuels hard exercise and why glycogen stores limit endurance',
    },
    {
      type: 'cross-reference',
      targetId: 'pe-nutrition-for-fitness',
      description: 'Exercise nutrition in physical education sets out fueling before, during and after exercise; this concept adds daily targets, carbohydrate loading and protein timing',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-water-hydration',
      description: 'Sweat-loss monitoring and the hyponatremia risk of overdrinking extend the hydration basics to athletes',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-nutrient-absorption',
      description: 'Glucose and fructose use different intestinal transporters, which is why mixed-sugar drinks let athletes absorb more carbohydrate per hour',
    },
  ],
  // Position: concrete, quantified practice for athletes; applies metabolism and hydration basics
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.6 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.6),
  },
};
