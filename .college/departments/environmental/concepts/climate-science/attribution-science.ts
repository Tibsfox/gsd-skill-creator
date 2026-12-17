import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const attributionScience: RosettaConcept = {
  id: 'envr-attribution-science',
  name: 'Extreme Event Attribution',
  domain: 'environmental',
  description: 'Extreme event attribution asks whether, and how much, human-caused warming changed the likelihood or intensity of a particular heatwave, flood, drought or storm. ' +
    'The framing: no event is caused by climate change alone, so the question is probabilistic -- how often would it occur in today\'s climate versus a world without human greenhouse emissions? ' +
    'Two worlds: scientists estimate the event\'s probability in today\'s climate (p1) and in a counterfactual climate without human influence (p0), using large model ensembles and statistical fits to observations. ' +
    'Measures: the probability ratio PR = p1/p0 and the fraction of attributable risk FAR = 1 - p0/p1; a PR of 10 means warming made the event ten times as likely, and a parallel calculation gives the intensity change. ' +
    'Origins: Myles Allen proposed the approach in 2003, and Stott, Stone and Allen (2004) found it very likely that human influence had at least doubled the risk of a heatwave like Europe\'s in 2003. ' +
    'Confidence varies: highest for heat extremes, with their strong thermodynamic signal; lower for heavy rainfall and drought; low for tropical cyclones and lowest for severe convective storms and extratropical cyclones, which hinge on circulation that models capture less reliably. ' +
    'Example: the 2021 Pacific Northwest heatwave was found to be virtually impossible without human-caused climate change. ' +
    'Limits: model biases, short records and the choice of which events to study all shape results.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'envr-climate-change-evidence',
      description: 'Event attribution extends the detection and attribution of overall warming, described in climate change evidence, to single extreme events',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-counterfactual-reasoning',
      description: 'Attribution compares the observed world with a modeled world without human emissions -- counterfactual reasoning made quantitative',
    },
    {
      type: 'cross-reference',
      targetId: 'stat-conditional-probability',
      description: 'The probability ratio compares an event\'s chance conditional on today\'s climate with its chance conditional on a climate without human influence',
    },
  ],
  // Position: probabilistic counterfactual method; the most advanced climate-science topic, past evidence and impacts
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.75,
    magnitude: Math.sqrt(0.45 ** 2 + 0.75 ** 2),
    angle: Math.atan2(0.75, 0.45),
  },
};
