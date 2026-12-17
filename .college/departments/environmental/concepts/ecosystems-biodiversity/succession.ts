import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const succession: RosettaConcept = {
  id: 'envr-succession',
  name: 'Ecological Succession',
  domain: 'environmental',
  description: 'Ecological succession is the gradual, directional change in a community\'s species after a disturbance or on newly exposed ground. ' +
    'Primary succession: starts where there is no soil -- a fresh lava flow, rock left by a retreating glacier, a new volcanic island; pioneers such as lichens and mosses colonize first, weather the rock and add organic matter, and soil builds over centuries. ' +
    'Secondary succession: follows a disturbance that removes the community but leaves soil and a seed bank -- fire, flood, windthrow, logging, abandoned farmland -- so recovery is much faster. ' +
    'Old-field succession: on abandoned farmland in the eastern US, annual weeds give way to perennial herbs and grasses, then shrubs, pines and eventually hardwoods. ' +
    'Changing traits: early species grow fast, disperse widely and need sun; later ones grow slowly, live longer and tolerate shade. ' +
    'Mechanisms (Connell and Slatyer, 1977): facilitation, where early species make the site suitable for later ones -- nitrogen-fixing alder enriches glacial soils at Glacier Bay, Alaska; tolerance; and inhibition, where early arrivals hold space against later ones. ' +
    'Climax and disturbance: Clements saw a fixed climax community, Gleason a loose individualistic assemblage; ecologists now see landscapes as mosaics of patches at different stages, reset by recurring disturbance, and the intermediate disturbance hypothesis proposes that diversity peaks at moderate disturbance.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'envr-ecosystem-structure',
      description: 'Succession is change over time in the producers, consumers, decomposers and soil that ecosystem structure describes',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-nitrogen-cycle',
      description: 'Nitrogen-fixing pioneers such as alder build soil nitrogen on bare ground, a facilitation step that runs through the nitrogen cycle',
    },
    {
      type: 'cross-reference',
      targetId: 'nature-ecology',
      description: 'Nature-studies ecology sketches the bare-rock-to-forest sequence; this concept adds its mechanisms and the modern disturbance view',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-conservation-strategies',
      description: 'Restoration and rewilding work with succession, steering recovery of degraded land rather than planting a finished community',
    },
  ],
  // Position: concrete field process (lava, glaciers, old fields); introductory ecology just above ecosystem structure
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.35,
    magnitude: Math.sqrt(0.7 ** 2 + 0.35 ** 2),
    angle: Math.atan2(0.35, 0.7),
  },
};
