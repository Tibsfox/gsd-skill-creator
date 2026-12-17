import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const thematicMapping: RosettaConcept = {
  id: 'geo-thematic-mapping',
  name: 'Thematic Mapping',
  domain: 'geography',
  description:
    'Thematic maps show the geographic pattern of one subject, such as population, income, rainfall or election results, rather than the general features shown on a reference map. ' +
    'A choropleth map shades areas such as countries or counties by the value of a variable. ' +
    'It should map rates, densities or percentages rather than raw totals, because otherwise large areas look important just for their size. ' +
    'Values are grouped into classes by methods such as equal interval, quantiles or natural breaks (Jenks), and a sequential colour scheme runs from light for low values to dark for high; the choice of classes can change the pattern a reader sees. ' +
    'A dot density map places one dot for a set number of cases, for example one dot per 1,000 people, showing how a total is spread within areas. ' +
    'A proportional symbol map draws a circle or other symbol at each place with its area scaled to a total, which suits counts such as city populations. ' +
    'Isoline maps join points of equal value, and flow maps show movement with lines whose width varies with the amount. ' +
    'Every thematic map needs a title, legend, scale, data source and a suitable projection, equal-area for maps of density.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'geo-map-types-projections',
      description: 'Choropleth and dot maps compare areas, so they need an equal-area projection, since a projection that distorts area would mislead the reader.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-gis-spatial-analysis',
      description: 'GIS software joins data tables to area boundaries and classifies their values, producing choropleth and proportional symbol maps from analysis layers.',
    },
    {
      type: 'cross-reference',
      targetId: 'data-chart-types',
      description: 'Choosing a thematic map type follows the same rule as choosing a chart: match the display to the kind of data and the question being asked.',
    },
  ],
  // Position: concrete map-reading and map-making skill, above map types and projections (0.15)
  complexPlanePosition: {
    real: 0.8,
    imaginary: 0.3,
    magnitude: Math.sqrt(0.8 ** 2 + 0.3 ** 2),
    angle: Math.atan2(0.3, 0.8),
  },
};
