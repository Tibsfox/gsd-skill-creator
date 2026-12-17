import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const chronicDisease: RosettaConcept = {
  id: 'nutr-chronic-disease',
  name: 'Diet and Chronic Disease',
  domain: 'nutrition',
  description: 'Cardiovascular disease and type 2 diabetes are leading causes of death worldwide, and poor diet is among their largest modifiable risk factors. ' +
    'Cardiovascular disease: plaque forms as LDL particles enter the artery wall, are oxidized and are engulfed by macrophages that become foam cells; replacing saturated and trans fats with unsaturated fats lowers LDL, and excess sodium raises blood pressure while potassium lowers it. ' +
    'Type 2 diabetes: muscle, liver and fat cells resist insulin, and blood glucose rises once pancreatic beta cells can no longer compensate; abdominal and liver fat and inactivity drive it, whole grains and fiber lower risk, and sugary drinks raise it. ' +
    'Prevention: in the US Diabetes Prevention Program (2002), lifestyle change aiming at 7% weight loss and 150 minutes of weekly activity cut diabetes incidence by 58% in high-risk adults. ' +
    'Metabolic syndrome: any three of a large waist, high triglycerides, low HDL cholesterol, raised blood pressure and high fasting glucose; it roughly doubles cardiovascular risk and sharply raises diabetes risk. ' +
    'Link: visceral fat releases fatty acids and inflammatory signals that drive insulin resistance, poor lipids and vascular damage, so these conditions cluster. ' +
    'Evidence: most diet-disease links come from cohort studies; risk-factor trials (LDL, blood pressure) and outcome trials such as PREDIMED on the Mediterranean diet strengthen the causal case.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'nutr-diet-patterns',
      description: 'Dietary patterns cite associations with heart disease and diabetes; this concept explains the mechanisms behind them',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-nutrition-research-literacy',
      description: 'Judging diet-disease claims means telling cohort associations from trial evidence, the skill nutrition research literacy teaches',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-food-as-medicine',
      description: 'Therapeutic diets such as DASH turn these diet-disease mechanisms into treatment, the subject of food as medicine',
    },
  ],
  // Position: disease mechanisms and diagnostic criteria; more advanced than the dietary patterns it explains
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.55 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.55),
  },
};
