import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const coordinatesScale: RosettaConcept = {
  id: 'geo-coordinates-scale',
  name: 'Map Scale, Distance and Direction',
  domain: 'geography',
  description: 'Map scale is the ratio between a distance on a map and the same distance on the ground; together with the latitude-longitude grid, which fixes absolute location, it lets a reader measure distance, direction and spatial relationships. ' +
    'Stating scale: a representative fraction such as 1:24,000 means one unit on the map equals 24,000 of the same unit on the ground (1 inch to 2,000 feet); a verbal scale says it in words ("one inch represents one mile", which is 1:63,360); a graphic or bar scale draws a measured line and stays correct when the map is enlarged or reduced. ' +
    'Large versus small scale: a large-scale map has a large fraction (1:10,000) and shows a small area in detail; a small-scale map (1:10,000,000) shows a large area with little detail. ' +
    'Distance: one degree of latitude is about 111 km everywhere, while a degree of longitude shrinks with the cosine of latitude to zero at the poles; the shortest route on the globe follows a great circle. ' +
    'Direction: cardinal directions or bearings measured clockwise from north (0-360°); magnetic north differs from true north by the local declination. ' +
    'Spatial relationships: relative location, distance, adjacency and connectivity describe how places relate. ' +
    'Distortion: a projection keeps the stated scale only along certain lines or at certain points, such as its standard parallels or the center of an azimuthal map, so distances measured on small-scale maps need care.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'geo-latitude-longitude',
      description: 'Adds map scale, distance and direction to the latitude-longitude grid, which supplies absolute location and the degree lengths used to measure between points.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-fractions-ratios',
      description: 'A representative fraction is a ratio, so converting map distance to ground distance is proportional reasoning with the units kept the same.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-map-types-projections',
      description: 'Projection distortion means the stated scale holds only along certain lines or at certain points, such as standard parallels, so measured distances vary across small-scale maps.',
    },
    {
      type: 'cross-reference',
      targetId: 'pe-hiking-navigation',
      description: 'Hikers use the bar scale to measure route length and follow compass bearings, applying scale and direction on the trail.',
    },
  ],
  // Position: concrete map-reading skill alongside latitude and longitude, slightly more involved
  complexPlanePosition: {
    real: 0.85,
    imaginary: 0.2,
    magnitude: Math.sqrt(0.85 ** 2 + 0.2 ** 2),
    angle: Math.atan2(0.2, 0.85),
  },
};
