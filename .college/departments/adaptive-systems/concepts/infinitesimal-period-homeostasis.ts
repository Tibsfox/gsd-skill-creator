/**
 * Infinitesimal Period Homeostasis -- adaptive-systems concept (August-2026 arXiv scan, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2608.04126 (2026).
 *
 * @module departments/adaptive-systems/concepts/infinitesimal-period-homeostasis
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 12 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const infinitesimalPeriodHomeostasis: RosettaConcept = {
  id: "adaptive-systems-infinitesimal-period-homeostasis",
  name: "Infinitesimal Period Homeostasis",
  domain: 'adaptive-systems',
  description:
    "Homeostasis is the property that some function of a system's state stays approximately constant while an input parameter varies. Infinitesimal homeostasis makes this checkable: treat the regulated quantity as an input-output function of the parameter and require its derivative to vanish at an isolated point, so that near that input the output changes only at second order. The guarantee is local: elsewhere the output may track the input. Period homeostasis applies the same condition to an oscillator, taking the period of a stable periodic solution as the regulated quantity. The paper develops this theory for stable periodic solutions arising from nondegenerate Hopf bifurcation, motivated by experimental studies in cyanobacteria and cultured human cells suggesting that circadian rhythms can disappear through Hopf bifurcation as temperature decreases to a critical value, and shows that bifurcation theory and singularity theory can be used to find period homeostasis in parameterized ODE models (arXiv 2608.04126, 2026). Distinct from tool reliance bistability, which covers a feedback loop with two coexisting stable states and hysteresis as a parameter moves; this concept adds an output that stays flat as a parameter moves, defined by a zero derivative.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python treats the period as a numerical input-output function. For each input value on a numpy grid, scipy.integrate.solve_ivp integrates the ODE past its transient with an event function marking upward zero crossings, and the period is the mean gap between crossing times. numpy.gradient of period against input approximates the derivative, and scipy.optimize.brentq on an interpolant of it returns the input where the period is flat.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ integrates the planar system with a fixed-step RK4 loop over std::array<double, 2> (or boost::numeric::odeint), timestamps upward sign changes of one coordinate in a std::vector<double>, and returns the mean difference as the period. A central difference (T(p + h) - T(p - h)) / (2 * h) inside a bisection over the parameter p brackets the value where the derivative of the period changes sign: the homeostasis point.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the parameterized vector field is a closure: (make-field p) returns a function of the state with p captured. (period field) folds an RK4 step over the state and averages the gaps between section crossings, and (central-diff #'period-at p h) is a higher-order function giving the derivative of the period in p. For a steady state the input-output formula is a list, so a short symbolic deriv returns the expression to set to zero.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Both describe how a system's long-run state responds as a parameter is moved: bistability gives two coexisting stable states and hysteresis, while homeostasis gives a regulated output whose derivative with respect to the parameter vanishes.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lorenz-predictability-limit",
      description: "Both read behaviour off a parameterized differential equation: the Lorenz limit measures exponential sensitivity of trajectories to initial conditions, whereas period homeostasis identifies a periodic orbit whose period is insensitive, to first order, to an input parameter.",
    },
    {
      type: "cross-reference",
      targetId: "math-equivariant-hopf-wave-selection",
      description: "Both are local analyses at a Hopf bifurcation: wave selection decides which oscillating branch appears and whether it is stable, while period homeostasis asks how the period of the bifurcating orbit depends on an input parameter.",
    },
    {
      type: "dependency",
      targetId: "math-complex-numbers",
      description: "A Hopf bifurcation occurs when a complex-conjugate pair of eigenvalues crosses the imaginary axis, and the imaginary part at the crossing sets the period at onset as 2 pi divided by that frequency.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
