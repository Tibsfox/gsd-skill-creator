import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const foodAsMedicine: RosettaConcept = {
  id: 'nutr-food-as-medicine',
  name: 'Food as Medicine: Evidence and Limits',
  domain: 'nutrition',
  description: 'Food as medicine is the idea that diet can prevent or treat disease, a claim that ranges from established therapeutic diets to marketing that outruns the evidence. ' +
    'Therapeutic diets with strong evidence: a phenylalanine-restricted diet from infancy prevents intellectual disability in phenylketonuria; a strict gluten-free diet lets the intestine heal in celiac disease; the DASH diet lowers blood pressure; a ketogenic diet reduces seizures in many children with drug-resistant epilepsy; a low-FODMAP diet eases irritable bowel syndrome symptoms. ' +
    'Anti-inflammatory eating: chronic low-grade inflammation, tracked by markers such as C-reactive protein, is linked to heart disease and diabetes; Mediterranean-style diets rich in vegetables, legumes, whole grains, nuts, fish and olive oil are associated with lower markers; refined starches, sugary drinks and processed meat with higher. ' +
    'Phytonutrients: non-essential plant compounds such as polyphenols (flavonoids in tea, cocoa and berries), carotenoids (lycopene, lutein), glucosinolates in cabbage-family vegetables, and plant sterols, which lower LDL cholesterol. ' +
    'Limits: many claims rest on cell or animal studies at doses far above what food supplies, some compounds such as curcumin are poorly absorbed, and isolated supplements often fail -- in two large 1990s trials, beta-carotene supplements raised lung cancer rates in smokers. ' +
    'In practice: whole dietary patterns, not single superfoods, carry the evidence, and diet should complement, not replace, proven treatment.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'nutr-diet-patterns',
      description: 'Mediterranean and DASH patterns supply the evidence base that anti-inflammatory and therapeutic diets build on',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-nutrition-research-literacy',
      description: 'Weighing food-as-medicine claims depends on telling cell and animal findings, cohort associations and randomized trials apart',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-food-marketing',
      description: 'Superfood and anti-inflammatory labels are marketing terms; the evidence attaches to dietary patterns, not single products',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-chronic-disease',
      description: 'Chronic disease explains the mechanisms -- LDL, insulin resistance, inflammation -- that therapeutic diets aim to change',
    },
  ],
  // Position: weighs mixed evidence across diets and compounds; the most advanced health-integration topic
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.7,
    magnitude: Math.sqrt(0.5 ** 2 + 0.7 ** 2),
    angle: Math.atan2(0.7, 0.5),
  },
};
