import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const gisRemoteSensing: RosettaConcept = {
  id: 'geo-gis-remote-sensing',
  name: 'GIS and Remote Sensing',
  domain: 'geography',
  description:
    'Remote sensing gathers information about Earth\'s surface and atmosphere from a distance, mainly with sensors on satellites and aircraft. ' +
    'Passive sensors record sunlight reflected from the surface or thermal infrared energy it emits; active sensors such as radar and lidar send out their own pulses and time the returns, so radar can image through cloud and at night. ' +
    'An image is a raster, a grid of pixels each holding a measured value, recorded in several spectral bands. ' +
    'Images are described by four resolutions: spatial (the ground size of a pixel), spectral (the number and width of bands), temporal (how often a place is revisited) and radiometric (how finely brightness is recorded). ' +
    'Because surfaces reflect differently across the spectrum, band combinations reveal what the eye cannot: false-color infrared shows healthy vegetation as red, and the Normalized Difference Vegetation Index, NDVI = (NIR - Red) / (NIR + Red), measures green vegetation. ' +
    'Weather satellites image clouds in visible and infrared light: TIROS-1, launched in 1960, was the first successful weather satellite, sending back television images of cloud fields, and the Landsat series has imaged the land since 1972. ' +
    'Georeferenced images enter a GIS as raster layers beside vector data for land-cover classification, change detection and spatial analysis.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'geo-gis-spatial-analysis',
      description: 'Satellite images become useful once they are georeferenced and layered in a GIS with other spatial data for analysis.',
    },
    {
      type: 'dependency',
      targetId: 'phys-electromagnetic-spectrum',
      description: 'Sensors record reflected and emitted radiation in visible, infrared and microwave bands, so reading imagery depends on the electromagnetic spectrum.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-weather-systems',
      description: 'Weather satellites track fronts, cloud systems and storms in visible and infrared imagery, feeding the forecasts that meteorology produces.',
    },
  ],
  // Position: top of the folder range, level with GIS spatial analysis (0.4), which it builds on
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.4,
    magnitude: Math.sqrt(0.7 ** 2 + 0.4 ** 2),
    angle: Math.atan2(0.4, 0.7),
  },
};
