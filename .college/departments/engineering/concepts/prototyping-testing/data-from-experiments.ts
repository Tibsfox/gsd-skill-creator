import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const dataFromExperiments: RosettaConcept = {
  id: 'engr-data-from-experiments',
  name: 'Data from Experiments',
  domain: 'engineering',
  description:
    'Physical tests are worth only as much as the data they produce. ' +
    'Before testing, the engineer names the independent variable to be set, the dependent variable to be measured and the conditions to hold constant, and chooses instruments whose resolution and accuracy suit the measurement, checking that they are calibrated. ' +
    'Every reading goes into a lab notebook or data log with units, date, test conditions and the identity of instrument and specimen; raw data are never erased, and a mistaken entry is struck through so it stays legible. ' +
    'Electronic data acquisition samples sensors automatically, and the sampling rate must exceed twice the highest frequency in the signal, the Nyquist criterion, to capture it faithfully. ' +
    'Repeated trials give a mean and a standard deviation; random error shows as scatter and shrinks with averaging, while systematic error shifts every reading and is found only by calibration or comparison. ' +
    'Results are plotted with the independent variable on the horizontal axis, units and error bars, and a least-squares line or curve is fitted to extract parameters, such as a spring constant from the slope of force against extension. ' +
    'Outliers are investigated, not quietly deleted. ' +
    'Finally the measured values, with their uncertainties, are compared with the prediction or the specification to decide pass or fail.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'engr-testing-validation',
      description: 'Test plans set what to measure and what counts as a pass; this concept covers collecting and analyzing the data that decides it.',
    },
    {
      type: 'cross-reference',
      targetId: 'sci-error-analysis',
      description: 'Accuracy, precision and percent error give the vocabulary for stating how far test data can be trusted.',
    },
    {
      type: 'cross-reference',
      targetId: 'stat-regression',
      description: 'Fitting a least-squares line to test data is linear regression, and its slope gives the physical parameter being measured.',
    },
  ],
  // Position: analysis skill that follows test planning and feeds iteration
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.55 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.55),
  },
};
