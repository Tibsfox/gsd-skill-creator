import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const climateFeedbacks: RosettaConcept = {
  id: 'envr-climate-feedbacks',
  name: 'Climate Feedbacks and Climate Sensitivity',
  domain: 'environmental',
  description: 'A climate feedback is a change caused by warming that amplifies (positive) or dampens (negative) it; feedbacks decide how much a given forcing warms the planet. ' +
    'Forcing versus feedback: a forcing, such as added CO₂, is an imposed change in Earth\'s energy balance; feedbacks respond to the resulting temperature change. ' +
    'Planck response: a warmer Earth radiates more energy to space (Stefan-Boltzmann law), the basic stabilizing feedback; alone it would hold warming from doubled CO₂ to about 1.2°C. ' +
    'Water vapor feedback: by the Clausius-Clapeyron relation, air holds about 7% more water vapor per °C of warming, and water vapor traps heat, so this strongest amplifier roughly doubles the warming. ' +
    'Lapse-rate feedback: the tropical upper troposphere warms more than the surface and sheds more heat to space, partly offsetting the water vapor feedback. ' +
    'Ice-albedo feedback: melting snow and sea ice expose darker surfaces that absorb more sunlight, one reason the Arctic warms fastest. ' +
    'Cloud feedback: low clouds cool by reflecting sunlight, high clouds warm by trapping infrared; the net effect is likely positive and is the largest uncertainty in climate sensitivity. ' +
    'Climate sensitivity: equilibrium climate sensitivity (ECS) is the eventual warming from doubled CO₂; the IPCC Sixth Assessment Report (2021) gives a best estimate of 3°C with a likely range of 2.5-4°C.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'envr-atmosphere-layers',
      description: 'Feedbacks act on the greenhouse effect and albedo introduced in atmospheric layers, which already names ice melt as a positive feedback',
    },
    {
      type: 'cross-reference',
      targetId: 'chemistry-clausius-clapeyron',
      description: 'The Clausius-Clapeyron relation sets how fast saturation vapor pressure rises with temperature, the physics behind the water vapor feedback',
    },
    {
      type: 'cross-reference',
      targetId: 'tech-feedback-control',
      description: 'Positive and negative feedback mean the same here as in control systems -- climate feedbacks are loop gains on the planet\'s energy balance',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-climate-change-evidence',
      description: 'Climate sensitivity links the observed warming in climate change evidence to projections, and the tipping points it names are feedbacks that become self-sustaining',
    },
  ],
  // Position: abstract energy-balance reasoning like its climate-science siblings; builds directly on the greenhouse effect
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.5 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.5),
  },
};
