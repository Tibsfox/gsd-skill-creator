import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const nutrientAbsorption: RosettaConcept = {
  id: 'nutr-nutrient-absorption',
  name: 'Nutrient Absorption',
  domain: 'nutrition',
  description: 'Absorption moves digested nutrients from the gut lumen across the intestinal lining into blood or lymph, mostly in the small intestine, where folds, villi and microvilli create a vast surface. ' +
    'Simple diffusion: small or fat-soluble molecules such as short- and medium-chain fatty acids move down their concentration gradient without carriers or energy. ' +
    'Facilitated diffusion: carriers speed movement down a gradient without energy -- fructose enters the cell through GLUT5, and sugars exit to the blood through GLUT2. ' +
    'Active transport: carriers use energy to move nutrients against a gradient; SGLT1 carries glucose or galactose in with sodium while the Na⁺/K⁺-ATPase pump keeps cell sodium low -- the coupling behind oral rehydration solution. ' +
    'Regulated nutrients: iron uptake is controlled by the hormone hepcidin, calcium uptake by vitamin D, and vitamin B12 needs intrinsic factor and is absorbed in the terminal ileum. ' +
    'Fats: bile-salt micelles carry fats to the cell, where they are rebuilt into triglycerides and packed into chylomicrons that enter lymph through lacteals, bypassing the liver at first; water-soluble nutrients go to the liver in the portal vein. ' +
    'Enterohepatic circulation: about 95% of bile acids are reabsorbed in the terminal ileum and returned to the liver for reuse; soluble fiber and bile-acid-binding drugs interrupt the loop, so the liver uses cholesterol to make new bile acids.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'nutr-digestive-process',
      description: 'Digestion breaks food into absorbable units; absorption is the next step, explaining how those units cross the intestinal wall',
    },
    {
      type: 'cross-reference',
      targetId: 'cook-micronutrient-bioavailability',
      description: 'Bioavailability depends on absorption: dietary fat helps carotenoids into micelles, and vitamin C raises non-heme iron uptake',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-water-hydration',
      description: 'Oral rehydration and sports drinks pair sodium with glucose because sodium-glucose cotransport pulls water across the gut wall',
    },
  ],
  // Position: concrete physiology one step past the digestive process; transport mechanisms add complexity
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.65 ** 2 + 0.5 ** 2),
    angle: Math.atan2(0.5, 0.65),
  },
};
