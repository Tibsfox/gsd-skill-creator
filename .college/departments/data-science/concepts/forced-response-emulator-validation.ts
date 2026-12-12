/**
 * Forced Response Emulator Validation -- data-science concept (arXiv 18-month scan 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2506.22552 (2025).
 *
 * @module departments/data-science/concepts/forced-response-emulator-validation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 91 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const forcedResponseEmulatorValidation: RosettaConcept = {
  id: "data-science-forced-response-emulator-validation",
  name: "Forced Response Emulator Validation",
  domain: 'data-science',
  description:
    "A learned model of a dynamical system can match the system's stationary distribution and still be wrong about how the system reacts when pushed. Forced-response validation assumes a system observed in a statistically steady state and an emulator trained on that record; it tests whether the emulator's statistics shift under a small external perturbation the way the system's do. Linear response theory supplies the reference: to first order the shift in a mean is the forcing convolved with a response function, a property of the dynamics and not of the stationary distribution alone. The guarantee is conditional: an emulator that passes can be trusted for causal experiments only within the kind of perturbation tested. Fabrizio Falasca (arXiv 2506.22552, 2025) interprets a simplified dynamical system through linear response theory and argues that the ability of emulators of multiscale systems to reproduce perturbed statistics depends critically on (i) the choice of an appropriate coarse-grained representation and (ii) careful parameterizations of unresolved processes. Distinct from the AI weather pipeline, which covers learned weather models trained on reanalysis, this adds reproduction of responses to external perturbations as a validation criterion.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, simulate two AR(1) models x[t+1] = phi*x[t] + f + noise that share a stationary variance, then rerun each with a small constant forcing f and compare the shift in np.mean. The response function is estimated by averaging the difference between perturbed and unperturbed runs started from the same states and noise, and an emulator is scored by the gap between its response curve and the reference system's.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ an Eigen::VectorXd holds the state and a templated step functor advances either the reference system or the emulator. Two std::mt19937 generators seeded identically give paired runs, one forced and one not, so their difference is the response with the noise cancelled. Accumulating that difference over an ensemble into a std::vector gives the response curve to compare between the two models.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the reference system and the emulator are pure step functions of the same type, and forcing is an extra argument, not a mutation. A Random ability supplies the noise, and running the forced and the unforced fold each under a handler started from the same seed makes the pair exactly comparable. The validation is a function from two step functions to a List of response differences, one entry per lag after the forcing begins.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-ai-weather-pipeline",
      description: "The AI weather pipeline describes machine-learning weather models trained on reanalysis; forced-response validation asks of any such learned model whether its statistics shift correctly when an external perturbation is applied.",
    },
    {
      type: "analogy",
      targetId: "data-science-causal-density-ratio",
      description: "The causal density ratio is the Radon-Nikodym derivative of the law after an intervention against the observational law, a weight that turns one into the other; here the unforced stationary statistics and the forced statistics of an emulator play those two roles.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equation-discovery-attractor-equivalence",
      description: "Equation discovery attractor equivalence shows different fitted equation sets can generate virtually the same attractor; a forced-response test is one way to tell apart models that agree on unforced behaviour.",
    },
    {
      type: "analogy",
      targetId: "data-science-plasmode-benchmark-validity-limits",
      description: "A plasmode benchmark scores estimators against an outcome model with a known answer; forced-response validation scores an emulator against a perturbation experiment whose correct response is known from the reference system.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
