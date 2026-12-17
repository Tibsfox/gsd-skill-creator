import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const sustainableAgriculture: RosettaConcept = {
  id: 'envr-sustainable-agriculture',
  name: 'Sustainable Agriculture',
  domain: 'environmental',
  description: 'Sustainable agriculture aims to produce enough food today while protecting the soil, water, biodiversity and farm livelihoods that future harvests depend on. ' +
    'Why it matters: agriculture uses about 70% of global freshwater withdrawals and drives most habitat conversion, and the food system as a whole emits about a third of greenhouse gases. ' +
    'No-till and conservation agriculture: planting into the previous crop\'s residue instead of plowing cuts erosion, keeps soil moisture and organic matter, and saves fuel, though it often relies on herbicides for weed control; the FAO defines conservation agriculture as minimal soil disturbance, permanent soil cover and crop diversification. ' +
    'Rotations and cover crops: legumes in a rotation add fixed nitrogen, and cover crops protect soil between harvests. ' +
    'Integrated pest management (IPM): monitor pests, act only above an economic threshold, prefer prevention -- rotation, resistant varieties, natural enemies -- and use targeted pesticides last, which also slows resistance. ' +
    'Permaculture: a design system developed by Bill Mollison and David Holmgren in the 1970s for diverse, perennial, closed-loop farm landscapes; its evidence is mostly practitioner experience rather than controlled trials. ' +
    'Trade-offs: organic and other low-input methods usually yield less per hectare, so they may need more land -- the land-sparing versus land-sharing debate -- and food-system sustainability also depends on cutting food waste and shifting diets.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'envr-ecosystem-structure',
      description: 'Sustainable farming manages the soil organisms, nutrient cycles and ecosystem services that ecosystem structure describes',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-food-sources-systems',
      description: 'The nutrition food-systems concept names agroecology and IPM and weighs diets; this concept teaches the farming practices themselves',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-nitrogen-cycle',
      description: 'Legume rotations, cover crops and precise fertilizer use manage fixation, leaching and denitrification in the nitrogen cycle',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-deforestation-land-use',
      description: 'Agricultural expansion drives most clearing, so yields and land sparing bear directly on deforestation rates',
    },
  ],
  // Position: concrete farm practices with trade-offs; mid-level among sustainability solutions
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.6 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.6),
  },
};
