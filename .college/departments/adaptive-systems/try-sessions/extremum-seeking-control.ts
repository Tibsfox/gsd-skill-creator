/**
 * Extremum Seeking Control try-session (August-2026 arXiv scan).
 *
 * @module departments/adaptive-systems/try-sessions/extremum-seeking-control
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const extremumSeekingControlSession: TrySessionDefinition = {
  id: "adaptive-systems-extremum-seeking-control-first-steps",
  title: "Extremum Seeking: Descending a Map You Cannot See",
  description:
    "Build a perturbation-based extremum seeking loop by hand on a quadratic performance map, from a two-point probe through sinusoidal demodulation to the averaged closed loop, then test its limits: the cost of probing, local extrema and measurement delay. The last step places each piece in the three-revolution history proposed by Tiago Roux Oliveira (arXiv 2609.00484, 2026).",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the smallest probe. A performance map J(theta) = 3 + (theta - 2)^2 is to be minimized, but the controller can only set theta and read J. At the current input theta_hat = 3, read J at theta_hat + a and theta_hat - a with a = 0.1, and form the difference quotient (J(theta_hat + a) - J(theta_hat - a)) / (2a).",
      expectedOutcome:
        "J(3.1) = 4.21 and J(2.9) = 3.81, so the quotient is 0.40 / 0.2 = 2, equal to the true slope J'(3) = 2 (3 - 2) = 2. Two readings told the controller that J increases with theta here, so theta should decrease. It used no formula for J, no recorded data set and no prediction, which is what separates this loop from data-driven predictive control.",
      hint: "1.1^2 = 1.21 and 0.9^2 = 0.81.",
      conceptsExplored: ["adaptive-systems-extremum-seeking-control","adaptive-systems-stochastic-behavioral-predictive-control"],
    },
    {
      instruction:
        "Replace the two-point probe by a continuous one. Set theta = theta_hat + a sin(w t) with theta_hat held fixed, expand J(theta), multiply by sin(w t) and average over one dither period. Write e = theta_hat - 2 and evaluate the average for theta_hat = 3 and a = 0.1.",
      expectedOutcome:
        "J = 3 + e^2 + 2 a e sin(w t) + a^2 sin^2(w t). After multiplying by sin(w t), the terms in sin and sin^3 average to zero and the sin^2 term averages to one half, leaving a e, which is (a/2) J'(theta_hat). For e = 1 and a = 0.1 the demodulated average is 0.1, and multiplying by 2/a recovers the slope 2. Neither the offset 3 nor the minimizer 2 had to be known.",
      hint: "Over one period the average of sin^2 is 1/2 and every odd power of sin averages to 0.",
      conceptsExplored: ["adaptive-systems-extremum-seeking-control","math-trig-functions"],
    },
    {
      instruction:
        "Close the loop. Let the estimate obey d(theta_hat)/dt = -k sin(w t) J(theta_hat + a sin(w t)) with k = 5 and a = 0.1, and assume the dither is fast compared with the motion of theta_hat, so the right-hand side can be replaced by its average from step 2. Solve the averaged equation from theta_hat(0) = 3, give theta_hat at t = 2, and find when the error falls to 0.01.",
      expectedOutcome:
        "The averaged equation is de/dt = -k a e = -0.5 e, so e(t) = exp(-0.5 t) and theta_hat(t) = 2 + exp(-0.5 t). At t = 2 the estimate is 2 + exp(-1), about 2.368, and the error reaches 0.01 at t = 2 ln(100), about 9.21. On average the loop performs gradient descent on a map it never modelled, at a rate equal to k a times half the curvature J'' = 2.",
      hint: "The time constant is 1/(k a) = 2.",
      conceptsExplored: ["adaptive-systems-extremum-seeking-control"],
    },
    {
      instruction:
        "Price the probing. Once theta_hat has reached 2 the input is still theta = 2 + a sin(w t). Compute the time average of J for a = 0.1 and for a = 0.5, and compare with the averaged convergence rate k a for each amplitude at k = 5.",
      expectedOutcome:
        "The average of J is 3 + a^2 / 2: 3.005 for a = 0.1 and 3.125 for a = 0.5, against the true minimum 3. The rate k a is 0.5 for a = 0.1 and 2.5 for a = 0.5. Raising the dither amplitude fivefold makes convergence five times faster and the steady-state excess cost twenty-five times larger. The loop settles in a neighbourhood of the optimum, not exactly on it.",
      hint: "At theta_hat = 2, J - 3 = a^2 sin^2(w t), and sin^2 averages to 1/2.",
      conceptsExplored: ["adaptive-systems-extremum-seeking-control","math-trig-functions"],
    },
    {
      instruction:
        "Find the failure mode. For a general smooth map the averaged law is d(theta_hat)/dt = -(k a / 2) J'(theta_hat) to leading order in a. Apply it to J(theta) = theta^4/4 + theta^3/3 - theta^2: find and classify the critical points, and decide where the loop ends up from theta_hat(0) = 0.5 and from theta_hat(0) = -0.5.",
      expectedOutcome:
        "J'(theta) = theta (theta + 2)(theta - 1), giving minima at theta = -2 (J = -8/3, about -2.667) and theta = 1 (J = -5/12, about -0.417) and a local maximum at 0. From 0.5 the slope is -0.625, so theta_hat increases and settles near 1; from -0.5 the slope is 1.125, so it decreases and settles near -2. Started at 0.5 the loop delivers the worse minimum and has no way to learn that a better one exists: extremum seeking is a local search.",
      hint: "J'' = 3 theta^2 + 2 theta - 2 is positive at -2 and at 1 and negative at 0.",
      conceptsExplored: ["adaptive-systems-extremum-seeking-control"],
    },
    {
      instruction:
        "Add a measurement delay. Suppose the loop reads J with a delay D, so the demodulator multiplies sin(w t) by a signal whose dither component is sin(w (t - D)). Find the factor by which the averaged slope estimate of step 2 is multiplied, evaluate it for w = 50 with D = 0.01 and with D = 0.05, and write the averaged error equation for the quadratic map in each case with k = 5 and a = 0.1.",
      expectedOutcome:
        "The average of sin(w t) sin(w t - w D) over a period is (1/2) cos(w D), so the estimate is multiplied by cos(w D). For D = 0.01, w D = 0.5 rad and the factor is about 0.878, giving de/dt = -0.439 e: slower but convergent. For D = 0.05, w D = 2.5 rad and the factor is about -0.801, giving de/dt = +0.401 e: the estimated slope has the wrong sign and the loop moves away from the optimum. The sign first flips when w D exceeds pi/2, here at D of about 0.0314.",
      hint: "Use sin(x) sin(x - p) = (cos(p) - cos(2x - p)) / 2; the second term averages to zero.",
      conceptsExplored: ["adaptive-systems-extremum-seeking-control","math-trig-functions"],
    },
    {
      instruction:
        "Place what you built in the paper's history. The abstract divides extremum seeking into three scientific revolutions. Write down the three with their dates, assign steps 1-2, step 3 and step 6 of this session to the revolution each fits best, and finish with the question the abstract says has never changed.",
      expectedOutcome:
        "You list the first Engineering Revolution (1922-1999), which established the engineering principles of model-free optimization; the second Mathematical Revolution (2000-2010), which provided rigorous mathematical foundations; and the third, ongoing Infinite-Dimensional and Cyber-Physical Revolution (2010-present), whose scope includes delays, partial differential equations, distributed optimization and event-triggered implementations. Your own mapping puts the probe-and-demodulate loop of steps 1-2 with the first, the convergence argument of step 3 with the second and the delay of step 6 with the third. The unchanged question is how a dynamical system can learn to improve its own performance when the optimum is unknown.",
      hint: "The mapping is a study aid of this session, not a claim made in the abstract; only the names, dates and listed topics come from the paper.",
      conceptsExplored: ["adaptive-systems-extremum-seeking-control"],
    },
  ],
};
