/**
 * Internal Model Principle Observers try-session (October-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/internal-model-principle-observers
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const internalModelPrincipleObserversSession: TrySessionDefinition = {
  id: "adaptive-systems-internal-model-principle-observers-first-steps",
  title: "Internal Model Principle: The Copy Inside the Predictor",
  description:
    "Drive a small linear reservoir with a constant and then a period-4 signal, solve for the steady-state map, train a readout and close the loop to find the generator's eigenvalues inside the predictor. The worked numbers are textbook linear algebra; the last step states what the two cited papers add.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with a constant signal. The generator is w(k+1) = w(k) with output y = w = 3. Drive the one-node reservoir x(k+1) = 0.5 x(k) + y(k) from x(0) = 0 and again from x(0) = 10, four steps each.",
      expectedOutcome:
        "From 0 the state runs 0, 3, 4.5, 5.25, 5.625; from 10 it runs 10, 8, 7, 6.5, 6.25. Both approach 6 = 2 * 3, and the distance to 6 halves each step. The reservoir forgets its initial state and settles on x = Pi w with Pi = 2, the solution of Pi = 0.5 Pi + 1.",
      hint: "Set x(k+1) = x(k) = x to find the steady state; subtract it to see the error obey e(k+1) = 0.5 e(k).",
      conceptsExplored: ["adaptive-systems-internal-model-principle-observers","adaptive-systems-nonlinear-filter-stability-duality"],
    },
    {
      instruction:
        "Train the readout and close the loop. Find W with y = W x at steady state, then replace the input by the readout: x(k+1) = 0.5 x(k) + W x(k). What is the closed-loop eigenvalue, and what does the loop do from x(0) = 6 and from x(0) = 4?",
      expectedOutcome:
        "W = 1 / Pi = 0.5, and the closed loop is x(k+1) = (0.5 + 0.5) x(k) = x(k), with eigenvalue 1. From 6 it holds 6 and outputs 3; from 4 it holds 4 and outputs 2. The loop has become a system that holds any constant: it contains the generator's eigenvalue 1, a copy of the dynamics that produce constant signals. This is the internal model, the same structure as integral action in a controller that tracks a step.",
      hint: "The generator w(k+1) = w(k) has the single eigenvalue 1; compare it with the closed-loop multiplier.",
      conceptsExplored: ["adaptive-systems-internal-model-principle-observers"],
    },
    {
      instruction:
        "Move to a period-4 generator: w(k+1) = S w(k) with S = [[0, -1], [1, 0]], w(0) = (1, 0), and signal y(k) equal to the first entry of w(k), that is 1, 0, -1, 0, repeating. Drive two nodes, x1(k+1) = y(k) and x2(k+1) = 0.5 x2(k) + y(k). Find the rows of Pi, where x = Pi w at steady state, from pi S = a pi + (1, 0) with a = 0 and a = 0.5, then check the second row by simulating x2 from 0.",
      expectedOutcome:
        "Each row is pi = (-a, 1) / (1 + a^2): (0, 1) for a = 0 and (-0.4, 0.8) for a = 0.5, so x1 = w2 and x2 = -0.4 w1 + 0.8 w2. Simulating from 0 gives x2 = 0, 1, 0.5, -0.75, -0.375 against the steady values -0.4, 0.8, 0.4, -0.8, -0.4, and the error halves each step: 0.4, 0.2, 0.1, 0.05, 0.025. The row's length, 1 / sqrt(1.25) or about 0.894, is the gain of the node's transfer function 1 / (z - 0.5) at z = i, an eigenvalue of S. The set x = Pi w is an invariant subspace of generator and reservoir together, and the driven reservoir is a Luenberger observer of the generator, written in the coordinates Pi w.",
      hint: "For a row (p, q), the product with S is (q, -p). Match entries to get p = -a q and q (1 + a^2) = 1.",
      conceptsExplored: ["adaptive-systems-internal-model-principle-observers"],
    },
    {
      instruction:
        "Train the readout for the two-node reservoir: solve W Pi = (1, 0) with Pi = [[0, 1], [-0.4, 0.8]]. Then close the loop, x(k+1) = (A + B W) x(k) with A = diag(0, 0.5) and B = (1, 1), and compute its eigenvalues. Run it from the steady state x = Pi w(0) = (0, -0.4) for three steps.",
      expectedOutcome:
        "W = (2, -2.5), and A + B W = [[2, -2.5], [2, -2]] with trace 0 and determinant 1, so its eigenvalues are +i and -i, exactly those of S. From (0, -0.4) the loop visits (1, 0.8), (0, 0.4), (-1, -0.8) and the readout emits 1, 0, -1, 0: the autonomous reservoir regenerates the period-4 signal. On the subspace x = Pi w the closed loop satisfies (A + B W) Pi = Pi S, so it carries a copy of the generator.",
      hint: "The inverse of Pi is [[2, -2.5], [1, 0]]; W is its first row.",
      conceptsExplored: ["adaptive-systems-internal-model-principle-observers"],
    },
    {
      instruction:
        "Add a third node x3(k+1) = -0.5 x3(k) + y(k), whose row of Pi is (0.4, 0.8). Now W Pi = (1, 0) has a one-parameter family of solutions W = (-1.6 s - 2, s, s + 2.5). Show that the closed loop always has eigenvalues +i and -i, find the third eigenvalue as a function of s, and evaluate it for the minimum-norm readout (s = -1.25) and for s = 2.",
      expectedOutcome:
        "Because (A + B W) Pi = Pi S for every exact readout, +i and -i are always eigenvalues. The trace of A + B W is 0 + (w1 + w2 + w3) = 0.5 + 0.4 s, and the two imaginary eigenvalues sum to zero, so the third eigenvalue is 0.5 + 0.4 s. The minimum-norm readout W = (0, -1.25, 1.25) gives 0, a predictor whose error does not grow (marginally stable, since +i and -i remain); W = (-5.2, 2, 4.5) gives 1.3, so any error off the subspace grows by a factor 1.3 per step. Both readouts fit the training signal exactly. The internal model is forced; the transverse mode is a design choice, and it decides whether the trained predictor is stable.",
      hint: "The trace of a matrix is the sum of its eigenvalues, and trace(B W) = W B = w1 + w2 + w3 when B = (1, 1, 1).",
      conceptsExplored: ["adaptive-systems-internal-model-principle-observers"],
    },
    {
      instruction:
        "Connect to the cited papers. Say what replaces the invariant subspace when the generator is nonlinear, and list what each paper adds to the picture you have built.",
      expectedOutcome:
        "For a nonlinear generator the steady-state map is no longer a matrix, and the invariant subspace becomes an invariant manifold. The primary paper (arXiv 2610.08987) treats both cases: for linear generators it characterizes the steady-state response of a linear reservoir through invariant subspaces, with connections to Luenberger observers and frequency-domain interpolation; for nonlinear generators it connects synchronization to Kazantzis-Kravaris/Luenberger observers and readout training to nonlinear moment matching, and its case studies illustrate how this explains possible instability of trained predictors and informs reservoir design. The second paper (arXiv 2610.04343) shows the reservoir computing problem is an extension of the Kazantzis-Kravaris-Luenberger observer design problem, traces the forecasting ability of reservoirs to the observer internal model principle, derives an upper bound on the prediction error over a fixed forecast horizon, and gives a partial explanation for why linear readout training works reasonably well.",
      hint: "Steps 1 and 3 are synchronization, steps 2 and 4 are readout training, step 5 is the stability question.",
      conceptsExplored: ["adaptive-systems-internal-model-principle-observers"],
    },
  ],
};
