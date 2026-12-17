import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const landformsErosion: RosettaConcept = {
  id: 'geo-landforms-erosion',
  name: 'Landforms and Erosion',
  domain: 'geography',
  description:
    'Landforms result from two opposing sets of processes: internal forces driven by plate tectonics raise the land, and external forces wear it down. ' +
    'Mountains form where converging plates fold the crust (the Himalayas), where blocks of crust are faulted upward (fault-block ranges such as the Sierra Nevada), and where magma builds volcanoes. ' +
    'Weathering breaks rock down in place, mechanically by frost wedging, root growth and the expansion of rock as overlying layers are removed, and chemically as rainwater made slightly acidic by carbon dioxide dissolves limestone or as minerals oxidise and react with water. ' +
    'Erosion then removes and carries the debris by running water, glaciers, wind, waves and gravity (mass wasting such as landslides and soil creep), and deposition lays it down where the agent slows. ' +
    'Rivers cut V-shaped valleys in their upper course and build meanders, oxbow lakes, floodplains and deltas downstream; glaciers carve U-shaped valleys, cirques and fjords and leave moraines. ' +
    'On coasts, waves erode headlands into cliffs, caves, arches and stacks, while longshore drift moves sand along the shore to build beaches and spits, and in deserts wind shapes dunes. ' +
    'The balance between uplift and erosion explains why young mountains are high and jagged and old ones are low and rounded.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'geo-lithosphere',
      description: 'Plate tectonics supplies the uplift, by folding, faulting and volcanism, that weathering and erosion then wear down.',
    },
    {
      type: 'dependency',
      targetId: 'geo-hydrosphere',
      description: 'Running water, waves and glacial ice from the water cycle are the main agents that erode, transport and deposit sediment.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-topographic-reading',
      description: 'Contour patterns on topographic maps show the V-shaped valleys, ridges, floodplains and cliffs that erosion produces.',
    },
  ],
  // Position: concrete surface processes, just above the lithosphere (0.3) and hydrosphere (0.35) they build on
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.4,
    magnitude: Math.sqrt(0.7 ** 2 + 0.4 ** 2),
    angle: Math.atan2(0.4, 0.7),
  },
};
