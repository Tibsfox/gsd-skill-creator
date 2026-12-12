/**
 * Delay Connectivity Oscillation Threshold try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/delay-connectivity-oscillation-threshold
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const delayConnectivityOscillationThresholdSession: TrySessionDefinition = {
  id: "adaptive-systems-delay-connectivity-oscillation-threshold-first-steps",
  title: "Delay Connectivity Oscillation Threshold: Denser Networks Ring Sooner",
  description:
    "Derive the delay at which one delayed loop starts to oscillate, then find the same threshold for small networks from their Laplacian eigenvalues and see connectivity and delay trade off. The linear delayed-coupling model is this session's illustration, not the paper's reduced model.",
  estimatedMinutes: 23,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with one delayed negative-feedback loop, dz/dt = -c z(t - tau) with c > 0. Substitute z = exp(s t), set s = i w for the onset of oscillation, and separate real and imaginary parts to find the critical condition and the frequency.",
      expectedOutcome:
        "The characteristic equation is s = -c exp(-s tau). At s = i w the real part gives cos(w tau) = 0 and the imaginary part gives w = c sin(w tau), so w tau = pi/2 and w = c. Oscillation sets in when c tau = pi/2, about 1.571, and the period at onset is 2 pi/c = 4 tau.",
      hint: "exp(-i w tau) = cos(w tau) - i sin(w tau); match i w against -c times that.",
      conceptsExplored: ["adaptive-systems-delay-connectivity-oscillation-threshold","math-equivariant-hopf-wave-selection"],
    },
    {
      instruction:
        "Evaluate the critical delay and the onset period for gain c = 1 and for c = 4.",
      expectedOutcome:
        "c = 1: critical delay pi/2, about 1.571, period 2 pi, about 6.283. c = 4: critical delay pi/8, about 0.393, period pi/2, about 1.571. Four times the gain means one quarter of the delay: gain and delay trade off along the curve c tau = pi/2.",
      hint: "Critical delay is pi/(2c); the period is four times it.",
      conceptsExplored: ["adaptive-systems-delay-connectivity-oscillation-threshold"],
    },
    {
      instruction:
        "Couple two nodes by one edge with delayed diffusive feedback, dx/dt = -L x(t - tau), where L = [[1, -1], [-1, 1]] is the graph Laplacian. Find the eigenvalues of L, write the equation for the difference d = x1 - x2, and give the critical delay.",
      expectedOutcome:
        "The eigenvalues are 0 and 2. The sum x1 + x2 is constant, and the difference obeys dd/dt = -2 d(t - tau), the single loop of step 1 with c = 2. The critical delay is pi/4, about 0.785.",
      hint: "Subtract the two node equations; each contributes a term in the delayed difference.",
      conceptsExplored: ["adaptive-systems-delay-connectivity-oscillation-threshold"],
    },
    {
      instruction:
        "Each nonzero Laplacian eigenvalue is the gain of one mode, so the largest sets the threshold: critical delay = pi/(2 lambda_max). Compute it for the path on 3 nodes (eigenvalues 0, 1, 3), the ring on 4 nodes (0, 2, 2, 4), the complete graph on 4 nodes (0, 4, 4, 4), the star with one hub and 4 leaves (0, 1, 1, 1, 5) and the complete graph on 10 nodes (largest eigenvalue 10).",
      expectedOutcome:
        "Path: pi/6, about 0.524. Ring of 4: pi/8, about 0.393. Complete graph on 4: pi/8, about 0.393. Star with 4 leaves: pi/10, about 0.314. Complete graph on 10: pi/20, about 0.157. More connection means a shorter critical delay, and what counts is the largest eigenvalue, not the edge count: the star's 4 edges ring sooner than the complete graph's 6.",
      hint: "Adding an edge never lowers a Laplacian eigenvalue, so the critical delay can only stay or fall as edges are added.",
      conceptsExplored: ["adaptive-systems-delay-connectivity-oscillation-threshold","math-laplacian-mode-node-localization"],
    },
    {
      instruction:
        "Fix the delay at tau = 0.35 and sort the two-node graph and the five graphs of step 4 into steady and oscillating by comparing lambda_max times tau with pi/2.",
      expectedOutcome:
        "The products are 0.7 (two nodes), 1.05 (path), 1.4 (ring of 4), 1.4 (complete on 4), 1.75 (star) and 3.5 (complete on 10). Only the star and the complete graph on 10 exceed 1.571, so those two oscillate and the other four settle. At one fixed delay, structure alone decides.",
      hint: "The threshold is the hyperbola lambda_max times tau = pi/2 in the plane of connectivity against delay.",
      conceptsExplored: ["adaptive-systems-delay-connectivity-oscillation-threshold"],
    },
    {
      instruction:
        "Check by simulation. Integrate the ring of 4 with Euler steps of 0.001, constant history equal to unequal starting values, once with tau = 0.3 and once with tau = 0.5, for 20 time units. Record whether the spread between nodes shrinks or grows and the time between upward zero crossings of x1 - x2.",
      expectedOutcome:
        "With tau = 0.3 (below pi/8, about 0.393) the spread decays toward zero while ringing with a period of about 1.31. With tau = 0.5 the spread grows as an oscillation with a period of about 1.88. The linear model grows without bound above threshold; a saturating nonlinearity is what turns that growth into a sustained oscillation of finite size.",
      hint: "Keep the last tau/0.001 states in a buffer and read the oldest one as x(t - tau). Start from values such as 1.0, -0.9, 1.2, -0.7.",
      conceptsExplored: ["adaptive-systems-delay-connectivity-oscillation-threshold"],
    },
    {
      instruction:
        "Connect the toy to the paper. State in two or three sentences what Liu, Han, Liu, Rogers and Sun add, using only what their abstract claims.",
      expectedOutcome:
        "You state that the paper treats high-dimensional, non-linear networks with delay through theoretical dimension reduction, that its reduced models uncover the critical thresholds and show that greater connectivity lowers the delay required for onset, that oscillations were observed on a programmable electronic circuit once structural complexity and feedback delay exceeded the predicted thresholds, and that a reservoir computing pipeline predicts the onset of oscillations directly from timeseries data.",
      hint: "Your linear modes are the simplest dimension reduction; the paper's setting adds non-linearity and an experiment.",
      conceptsExplored: ["adaptive-systems-delay-connectivity-oscillation-threshold","adaptive-systems-mean-field-phase-transition-order"],
    },
  ],
};
