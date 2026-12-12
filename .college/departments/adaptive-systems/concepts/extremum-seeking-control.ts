/**
 * Extremum Seeking Control -- adaptive-systems concept (August-2026 arXiv scan, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2609.00484 (2026).
 *
 * @module departments/adaptive-systems/concepts/extremum-seeking-control
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 13 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const extremumSeekingControl: RosettaConcept = {
  id: "adaptive-systems-extremum-seeking-control",
  name: "Extremum Seeking Control",
  domain: 'adaptive-systems',
  description:
    "Extremum seeking control is a feedback loop that drives a system to the operating point optimizing a measured performance, without a model of how performance depends on the input. The classical loop adds a small periodic dither to the input, multiplies the measured performance by the same dither and integrates the product: on average that product is proportional to the local slope of the unknown performance map, so the input drifts toward the optimum. With a small dither and adaptation slower than the dither, itself slower than the plant, the averaged loop behaves like gradient descent and settles near an extremum, but only a local one, and the dither leaves a residual oscillation. The paper, a perspective article, reads the idea's history as three scientific revolutions: an Engineering Revolution (1922-1999), a Mathematical Revolution (2000-2010) and an ongoing Infinite-Dimensional and Cyber-Physical Revolution (2010-present) reaching delays, partial differential equations, distributed optimization and event-triggered implementations (arXiv 2609.00484, 2026). Distinct from stochastic behavioral predictive control, which replaces a state-space model with recorded trajectories and optimizes inputs against a prediction; extremum seeking adds a loop that uses neither model nor prediction and searches online by probing.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python simulates the loop in a few lines of numpy. Each step sets theta = theta_hat + a*np.sin(w*t), reads y = J(theta) as a black box, updates a running average y_avg that acts as the washout filter, and applies theta_hat -= dt*k*np.sin(w*t)*(y - y_avg). Plotting theta_hat against t shows the exponential approach predicted by the averaged equation, and the late-time mean of y minus the true optimum measures the dither cost.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ writes the seeker as a small struct holding theta_hat, the washout filter state and the dither phase, with a method double step(double y, double dt) that returns the next plant input. The performance enters only as a measured double, never as a model, and the loop runs at a fixed rate with no allocation. A test drives it with a std::function<double(double)> quadratic and asserts theta_hat ends within tolerance of the minimizer.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the performance map is passed as an opaque closure, which makes the model-free claim literal: (make-seeker :gain k :amp a :freq w) returns a closure over theta-hat, and each (funcall seeker cost dt) evaluates cost once at the dithered input and updates its own state. Demodulation is one expression, (* (sin (* w time)) (- y y-avg)), and a loop collecting theta-hat gives the trajectory to compare with the averaged prediction.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-stochastic-behavioral-predictive-control",
      description: "Both control a system without a first-principles model: behavioral predictive control substitutes recorded input-output trajectories and optimizes against their prediction, while extremum seeking keeps no data set and finds the optimum by probing the live loop.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consistent-model-chasing",
      description: "The two give opposite answers to model uncertainty: consistent model chasing maintains the set of models consistent with the data and controls for one selected from it, whereas extremum seeking never forms a model and follows a measured slope.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-infinitesimal-period-homeostasis",
      description: "Both turn on a zero of the derivative of an input-output map: infinitesimal homeostasis locates the input where a regulated output is flat, and extremum seeking drives the input to where the measured performance is flat.",
    },
    {
      type: "dependency",
      targetId: "math-trig-functions",
      description: "Demodulation rests on averages of sinusoids over one period: sine and sine cubed average to zero while sine squared averages to one half, which isolates the slope term of the performance map from everything else.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-social-gradient-incentive-flow",
      description: "Extremum seeking adapts slower than its dither, itself slower than the plant, and settles only near a local extremum; the social-gradient incentive flow likewise moves incentives slower than agent learning and, with observable equilibrium responses, converges to the unique socially optimal incentive.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
