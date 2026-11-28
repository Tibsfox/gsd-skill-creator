/**
 * Consistent Model Chasing -- adaptive-systems concept (August-2026 arXiv scan, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2608.13651 (2026).
 *
 * @module departments/adaptive-systems/concepts/consistent-model-chasing
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 11 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const consistentModelChasing: RosettaConcept = {
  id: "adaptive-systems-consistent-model-chasing",
  name: "Consistent Model Chasing",
  domain: 'adaptive-systems',
  description:
    "Consistent model chasing is a design principle for adaptive control under adversarial disturbances: keep the set of models consistent with every observation so far (set membership), let a selector pick one model from it, and apply the controller designed as if that model were true (certainty equivalence), so the control law is a robust oracle composed with a consistent-model selector. The risk is the transient paid while that set is still large. Ho solves the scalar case exactly (arXiv 2608.13651, 2026): for x_{t+1} = a x_t + u_t + w_t with x_0 = 0, ||w||_inf <= 1 and a constant pole a in [-Δ, Δ] unknown in sign and magnitude, the least worst-case peak ||x||_inf a causal controller can guarantee is γ*(Δ) = 1 + Δ for every Δ > 0, attained by certainty-equivalent deadbeat control at the midpoint of the consistent interval. The 1 is the irreducible price of the disturbance, Δ the exact price of a single, unavoidable identification spike. Distinct from stochastic behavioral predictive control, which conditions on Gaussian trajectory statistics under a finite-sample confidence bound; this concept is worst-case, set-membership based, and has an exact game value.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds the consistent set as two floats lo and hi. After each step with x != 0 it sorts the pair (x_next - u - 1) / x and (x_next - u + 1) / x, intersects with max and min, then sets theta = (lo + hi) / 2 and u = -theta * x_next. A loop over a NumPy grid of poles a and sampled sequences w with abs(w) <= 1 records max(abs(x)) per run; the largest value is an empirical worst-case peak to compare with 1 + Delta.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ models the consistent set as struct Interval { double lo, hi; } with intersect() and midpoint() members. A Controller owns one Interval and exposes double step(double x_prev, double u_prev, double x), which tightens the interval and returns -midpoint() * x. An adversary enumerates a on a grid and w in {-1, +1} per step by depth-first search, keeping std::max of std::abs(x) as a lower estimate of the worst-case peak.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the architecture is a literal composition: (defun controller (selector oracle) (lambda (history x) (funcall oracle (funcall selector (consistent-set history)) x))). The selector #'midpoint maps an interval (lo . hi) to a model, and the oracle (lambda (theta x) (- (* theta x))) is deadbeat control for it. Passing #'car as the selector picks an endpoint instead, so selectors can be compared without touching the oracle.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-stochastic-behavioral-predictive-control",
      description: "Both control from data without a fixed identified model, but behavioral predictive control conditions on Gaussian trajectory statistics under a probabilistic confidence bound, whereas model chasing keeps a set-membership consistent set and guarantees a worst-case peak.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-functional-identifiability",
      description: "The consistent set is the set of models the data so far cannot tell apart; identifiability asks whether ideal data shrink it to one model, while model chasing must control while it is still an interval.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-extremum-seeking-control",
      description: "Extremum seeking adapts toward an unknown optimum without a model, classically by injecting a probing perturbation; the minimax-optimal law here contains no exploration mechanism and learns passively from the response the disturbance excites.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "A recurrent Lyapunov function is a stability certificate whose sub-level sets a trajectory may leave, provided it returns within a finite time; the model-chasing result supplies what such certificates do not, the exact worst-case peak of the excursion for one scalar adaptive problem.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-self-tuning-regulator",
      description: "Consistent model chasing is solved exactly in its scalar case for the least worst-case peak under adversarial disturbances, pricing a single unavoidable identification spike, whereas the self-tuning regulator is analysed under martingale noise assumptions, where its rates separate tracking from full identification.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
