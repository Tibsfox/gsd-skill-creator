/**
 * Self-Consistent Adaptive Equilibrium try-session (November-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/self-consistent-adaptive-equilibrium
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const selfConsistentAdaptiveEquilibriumSession: TrySessionDefinition = {
  id: "adaptive-systems-self-consistent-adaptive-equilibrium-first-steps",
  title: "Adaptive Equilibrium: Where a Self-Fed Learner Comes to Rest",
  description:
    "Build a one-parameter adaptive loop whose data come from its own closed loop, solve the self-consistency equation for its equilibria, and test their stability with and without the response of the stationary distribution. The example is this session's own illustration; the last step ties it to the paper (arXiv 2611.15649, 2026).",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Fix the controller first. The plant x(t+1) = x(t) + u(t) + w(t) with w ~ N(0, 1) and feedback u = -theta x has closed loop x(t+1) = (1 - theta) x(t) + w(t). For 0 < theta < 2 its invariant distribution is Gaussian with mean 0 and variance V(theta) = 1/(theta (2 - theta)). Compute V for theta = 0.2, 0.5, 1 and 1.5.",
      expectedOutcome:
        "V(0.2) = 2.7778, V(0.5) = 1.3333, V(1) = 1 and V(1.5) = 1.3333. Each fixed gain has exactly one stationary law, and the law changes with the gain: a sluggish loop (small theta) and an oscillatory one (theta near 2) both leave the state more spread out than theta = 1 does.",
      hint: "Stationarity means V = (1 - theta)^2 V + 1; solve for V.",
      conceptsExplored: ["adaptive-systems-self-consistent-adaptive-equilibrium","math-perron-frobenius-flow-semigroup"],
    },
    {
      instruction:
        "Now let the gain adapt from the data its own loop produces: theta(t+1) = theta(t) + eta (x(t)^2 - 4/3), which raises the gain whenever the state is more energetic than a target variance of 4/3. Write the stationary mean update G(theta), the average of x^2 - 4/3 under the invariant law that theta induces, and solve G(theta) = 0.",
      expectedOutcome:
        "G(theta) = V(theta) - 4/3 = 1/(theta (2 - theta)) - 4/3. Setting it to zero gives theta (2 - theta) = 3/4, so theta = 0.5 or theta = 1.5. These are the adaptive equilibria: each is self-consistent, because the gain produces a state distribution under which the average update to that same gain vanishes. One scalar equation has replaced the coupled problem for distribution and parameter.",
      hint: "The condition is the quadratic theta^2 - 2 theta + 0.75 = 0.",
      conceptsExplored: ["adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
    {
      instruction:
        "Test stability. Compute the slope G'(theta) at both equilibria. Separately compute the frozen slope: the derivative of the per-sample update x^2 - 4/3 with respect to theta while holding the distribution of x fixed.",
      expectedOutcome:
        "G'(theta) = -2 (1 - theta)/(theta (2 - theta))^2, which is -1.7778 at theta = 0.5 and +1.7778 at theta = 1.5. So 0.5 is stable for small eta and 1.5 is unstable. The frozen slope is 0 at both, since x^2 - 4/3 does not contain theta: an analysis that ignores how the invariant law moves with the controller cannot tell the two equilibria apart. Here the whole stability verdict is the response of the distribution to the parameter.",
      hint: "Differentiate 1/(theta (2 - theta)); the denominator at both equilibria is 3/4.",
      conceptsExplored: ["adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
    {
      instruction:
        "Find the time scale. Iterate the averaged recursion theta <- theta + eta G(theta) from theta = 0.51 and count the steps until |theta - 0.5| drops below 0.01/e, for eta = 0.01 and for eta = 0.001. Compare with the linear estimate 1/(eta |G'(0.5)|).",
      expectedOutcome:
        "The linear estimate is 0.5625/eta: 56.25 steps for eta = 0.01 and 562.5 for eta = 0.001. Iterating gives 57 and 571 steps. A learning rate ten times smaller relaxes ten times more slowly, while at theta = 0.5 the state forgets its past by a factor |1 - theta| = 0.5 every step. The parameter is the slow variable and the state distribution the fast one.",
      hint: "Near the equilibrium each step multiplies the deviation by about 1 + eta G'(0.5) = 1 - 1.7778 eta.",
      conceptsExplored: ["adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
    {
      instruction:
        "Add a direct term so the two effects compete: use the per-sample update x^2 - 4/3 - (theta - 1.5). Check that theta = 1.5 is still an equilibrium, then compute the frozen slope and the full slope there.",
      expectedOutcome:
        "At theta = 1.5 the mean update is V(1.5) - 4/3 - 0 = 0, so it is still an equilibrium. The frozen slope is -1, which suggests stability. The full slope is -1 + 1.7778 = +0.7778, which is positive, so the equilibrium is unstable. The response of the invariant distribution outweighs the direct term and reverses the frozen-distribution verdict.",
      hint: "The full slope is the frozen slope plus the derivative of V at 1.5 from the stability step.",
      conceptsExplored: ["adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
    {
      instruction:
        "Simulate the full stochastic loop with the original update x^2 - 4/3 and eta = 0.001: advance x and theta together for 300000 steps, once from theta = 0.8 and once from theta = 1.8, stopping if theta leaves the interval (0, 2).",
      expectedOutcome:
        "From 0.8, theta drifts down and then fluctuates around 0.5; its average over the second half of the run is within about 0.01 of 0.5. From 1.8, where G(1.8) = 1.4444 is positive, theta climbs and reaches 2 within a few hundred steps, the point where the closed-loop factor 1 - theta hits -1 and the plant loses stability. The unstable equilibrium at 1.5 separates adaptation that settles from adaptation that destabilizes its own plant. With eta = 0.01 the excursions are larger and long runs can wander out of the stable range: the averaged picture is a small-learning-rate statement.",
      hint: "Each iteration is two lines: x = (1 - theta) * x + noise, then theta = theta + eta * (x * x - 4/3).",
      conceptsExplored: ["adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
    {
      instruction:
        "Connect to the paper. From its abstract, state (a) the object it uses to describe the coupled evolution, (b) how it characterizes adaptive equilibria and proves they exist, (c) its stability criterion and what the Jacobian includes, and (d) the system it applies the theory to.",
      expectedOutcome:
        "(a) A self-consistent transfer operator for the coupled evolution of the physical state distribution and controller parameters. (b) Assuming the physical dynamics under each fixed controller admits a unique invariant distribution, equilibria solve a finite-dimensional self-consistency equation for the stationary mean learning update, as G = 0 did here; existence is established using Brouwer degree, without requiring global convexity, and uniqueness reduces to uniqueness of the corresponding zero. (c) Under suitable differentiability and spectral-gap assumptions, a finite-dimensional criterion for local exponential convergence of both the physical distribution and controller parameters at sufficiently small positive learning rates; the Jacobian of the reduced equation is computed using linear response to include controller-induced changes in the invariant distribution, and the asymptotic slow relaxation time scales inversely with the learning rate. (d) A noisy Duffing-type system with a neural residual compensator.",
      hint: "Map each item to a step of this session: the invariant variance, the zero of G, the full slope, and the step counts.",
      conceptsExplored: ["adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
  ],
};
