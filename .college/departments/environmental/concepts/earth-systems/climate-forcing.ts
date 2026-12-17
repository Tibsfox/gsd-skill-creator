import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const climateForcing: RosettaConcept = {
  id: 'envr-climate-forcing',
  name: 'Radiative Forcing',
  domain: 'environmental',
  description: 'Radiative forcing measures how hard a driver pushes Earth\'s energy balance: the change in net downward radiation at the top of the atmosphere, in watts per square meter (W/m²), usually relative to 1750. ' +
    'The carbon cycle tracks how emissions raised CO₂ from about 280 to over 420 ppm; forcing turns such changes into one energy term comparable across causes. ' +
    'Sign: positive forcing warms (greenhouse gases, black carbon); negative forcing cools (sulfate aerosols, brighter clouds, large volcanic eruptions for a few years). ' +
    'Effective radiative forcing (ERF): the forcing after fast adjustments in atmospheric temperature, water vapor and clouds, with global surface temperature held fixed; the IPCC uses ERF because it predicts eventual warming better than instantaneous forcing. ' +
    'Logarithmic CO₂: because the centers of CO₂\'s absorption bands are already saturated, each doubling adds about the same forcing; the fit of Myhre and colleagues, ΔF = 5.35 ln(C/C₀) W/m², gives about 3.7 W/m² per doubling and about 2.2 W/m² for 280 to 420 ppm. ' +
    'Budget: the IPCC Sixth Assessment Report puts total human ERF at about 2.7 W/m² for 1750-2019, with aerosols offsetting roughly 1 W/m² of greenhouse forcing, the most uncertain term. ' +
    'Forcing to warming: equilibrium warming is ΔT = λΔF, where the climate sensitivity parameter λ, set by feedbacks, is about 0.8°C per W/m² if doubled CO₂ brings 3°C.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'envr-carbon-cycle',
      description: 'Starts from the carbon cycle\'s account of emissions and rising atmospheric CO₂, converting that concentration change into watts per square meter.',
    },
    {
      type: 'dependency',
      targetId: 'envr-atmosphere-layers',
      description: 'Forcing quantifies the enhanced greenhouse effect introduced with atmospheric layers, putting a number on how much added gas traps outgoing infrared.',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-climate-feedbacks',
      description: 'Forcing is the imposed push and feedbacks set the response; together they give equilibrium warming through the climate sensitivity parameter.',
    },
    {
      type: 'cross-reference',
      targetId: 'environmental-aerosol-indirect-erf',
      description: 'Aerosol-cloud interactions are a negative and highly uncertain term in the forcing budget, expressed in the ERF units defined here.',
    },
  ],
  // Position: quantitative energy-balance concept, more abstract and advanced than the cycles it builds on
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.6 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.6),
  },
};
