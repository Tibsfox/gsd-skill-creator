import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const atmosphericCirculation: RosettaConcept = {
  id: 'geo-atmospheric-circulation',
  name: 'Global Atmospheric Circulation',
  domain: 'geography',
  description:
    'Global atmospheric circulation is the planet-wide pattern of winds that carries heat from the tropics toward the poles, because the equator receives more solar energy than the poles. ' +
    'In the three-cell model, warm air rises near the equator in the Intertropical Convergence Zone (ITCZ), a belt of low pressure and heavy rain once called the doldrums. ' +
    'It flows poleward aloft, sinks near 30 degrees north and south to form the dry subtropical highs where many great deserts lie, and returns toward the equator at the surface. ' +
    'This loop is the Hadley cell, named for George Hadley, who in 1735 explained the trade winds with a single overturning cell that he pictured reaching all the way to the poles. ' +
    'The Ferrel cell spans roughly 30 to 60 degrees, and the polar cell sinks cold air over the poles. ' +
    'The Coriolis effect of Earth\'s rotation deflects moving air to the right in the Northern Hemisphere and to the left in the Southern, producing the northeast and southeast trade winds, the westerlies and the polar easterlies. ' +
    'Jet streams are fast west-to-east winds near the top of the troposphere; the polar front jet and the subtropical jet meander in large waves that steer storms. ' +
    'The belts shift with the seasons as the ITCZ follows the Sun, bringing monsoon rains.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'geo-earth-moon-sun',
      description: 'Earth\'s axial tilt shifts the wind belts with the seasons, and its rotation produces the Coriolis effect that turns poleward and equatorward flows into easterlies and westerlies.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-weather-systems',
      description: 'Jet streams and the boundaries between circulation cells guide the fronts and low-pressure systems that bring day-to-day weather.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-climate-zones',
      description: 'Rising air at the ITCZ and sinking air at the subtropical highs explain why rainforests lie near the equator and deserts near 30 degrees.',
    },
  ],
  // Position: physical model at the level of climate zones (0.4), above the Earth-Moon-Sun system (0.3)
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.4,
    magnitude: Math.sqrt(0.65 ** 2 + 0.4 ** 2),
    angle: Math.atan2(0.4, 0.65),
  },
};
