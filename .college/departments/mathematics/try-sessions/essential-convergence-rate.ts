/**
 * Essential Convergence Rate try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/mathematics/try-sessions/essential-convergence-rate
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const essentialConvergenceRateSession: TrySessionDefinition = {
  id: "math-essential-convergence-rate-first-steps",
  title: "Essential Rates: Why an ODE Clock Can Lie",
  description:
    "Rescale time in gradient flow to make it converge as fast as you like, then discretize and watch stability take the speed-up back, the gap the essential convergence rate addresses.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Solve gradient flow dx/dt = -f'(x) for f(x) = x^2/2 with x(0) = 1. Write f(x(t)) and evaluate it at t = 1.",
      expectedOutcome:
        "x(t) = e^(-t) and f(x(t)) = e^(-2t)/2, so f(x(1)) = e^(-2)/2, about 0.0677. The rate is e^(-2t).",
      hint: "dx/dt = -x is exponential decay with rate 1.",
      conceptsExplored: ["math-essential-convergence-rate","math-exponential-decay"],
    },
    {
      instruction:
        "Change the clock: set y(s) = x(c*s) with c = 10. Find the ODE that y satisfies and evaluate f(y(1)). Then try tau(s) = e^s - 1 instead of c*s and write f(y(s)).",
      expectedOutcome:
        "dy/ds = -10*y, and f(y(1)) = e^(-20)/2, about 1.03 x 10^-9: the same path, reached on a faster clock. With tau(s) = e^s - 1, f(y(s)) = exp(-2(e^s - 1))/2, a doubly exponential rate. The ODE rate can be made anything.",
      hint: "By the chain rule dy/ds = tau'(s) * dx/dt evaluated at t = tau(s).",
      conceptsExplored: ["math-essential-convergence-rate"],
    },
    {
      instruction:
        "Discretize dy/ds = -c*y by explicit Euler with step h: y_(k+1) = y_k - h*c*y_k. For which values of c*h does y_k go to zero, and does c enter except through the product c*h?",
      expectedOutcome:
        "y_(k+1) = (1 - c*h) y_k, which converges exactly when 0 < c*h < 2. Only the product c*h appears, so a constant rescaling of time is the same as choosing a different step size.",
      hint: "A geometric sequence q^k goes to zero exactly when |q| < 1.",
      conceptsExplored: ["math-essential-convergence-rate"],
    },
    {
      instruction:
        "Now take f(x) = (x1^2 + 10*x2^2)/2, so L = 10 and the smallest curvature is 1. Euler on the rescaled flow multiplies the two coordinates by (1 - c*h) and (1 - 10*c*h). Find the c*h that minimises the larger of the two factors in absolute value, the resulting contraction per iteration, and the number of iterations needed to shrink the distance to the minimiser by a factor of 10^6.",
      expectedOutcome:
        "Stability needs c*h < 0.2. Setting 1 - c*h = -(1 - 10*c*h) gives c*h = 2/11, about 0.182, with contraction 9/11, about 0.818, per iteration. Since ln(10^6)/ln(11/9) is about 68.8, it takes 69 iterations, whatever c is.",
      hint: "The best fixed step for gradient descent on a quadratic is 2/(L + mu), giving contraction (L - mu)/(L + mu).",
      conceptsExplored: ["math-essential-convergence-rate","adaptive-systems-optimization-algorithms-as-feedback-systems","math-z-transform-convergence-rate-asymptotics"],
    },
    {
      instruction:
        "Use the exponential clock tau(s) = e^s - 1 on the same quadratic: Euler with step h = 0.05 in s has effective step 0.05*e^(0.05k) at step k = 0, 1, 2, .... Find the first k at which the factor on the stiff coordinate, 1 - 10*0.05*e^(0.05k), exceeds 1 in absolute value, then run the two-coordinate loop from x = (1, 1) through the steps k = 0, 1, ..., 60 (61 steps) and watch the stiff coordinate.",
      expectedOutcome:
        "The stiff factor is 1 - 0.5*e^(0.05k): about -0.929 at k = 27 and about -1.028 at k = 28, so step 28 is the first unstable one. The factor keeps growing in magnitude (about -2.69 at k = 40, about -9.04 at k = 60), so the stiff coordinate, after shrinking to about 10^-17, grows again: it is about 0.60 after the step k = 59 and about -5.4 after the step k = 60, past its starting size, so the iterates blow up. Holding the effective step at 2/11 instead keeps the 9/11 rate.",
      hint: "e^1.35 is about 3.857 and e^1.4 is about 4.055, so 0.5*e^(0.05k) first exceeds 2 at k = 28.",
      conceptsExplored: ["math-essential-convergence-rate"],
    },
    {
      instruction:
        "For a convex, L-smooth f, compare the gradient-flow bound f(x(t)) - min f <= |x0 - x*|^2/(2t) with the gradient descent bound with step 1/L, f(x_k) - min f <= L|x0 - x*|^2/(2k). Which identification of ODE time with iterations makes them match?",
      expectedOutcome:
        "Setting t = k/L, that is, ODE time equal to the number of steps times the step size, turns the flow bound into the iteration bound. The meaningful rate is the one stated per iteration once the clock is tied to an admissible step size.",
      hint: "Each gradient step of size 1/L advances ODE time by 1/L.",
      conceptsExplored: ["math-essential-convergence-rate","adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2512.23317 and state what it adds to the experiments above.",
      expectedOutcome:
        "The paper notes that the convergence rates of continuous-time models can be arbitrarily modified by time rescaling, introduces the essential convergence rate to eliminate this ambiguity, and proves that, under appropriate assumptions on discretization, no method obtained by discretizing an ODE can achieve a faster rate than its essential convergence rate.",
      hint: "Your steps 2 and 5 are a small instance of the ambiguity and of the discretization barrier.",
      conceptsExplored: ["math-essential-convergence-rate"],
    },
  ],
};
