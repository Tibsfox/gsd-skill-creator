/**
 * Infinitesimal Period Homeostasis try-session (August-2026 arXiv scan).
 *
 * @module departments/adaptive-systems/try-sessions/infinitesimal-period-homeostasis
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const infinitesimalPeriodHomeostasisSession: TrySessionDefinition = {
  id: "adaptive-systems-infinitesimal-period-homeostasis-first-steps",
  title: "Infinitesimal Period Homeostasis: Where the Period Stops Responding",
  description:
    "Work from a one-variable steady state whose output has a zero derivative at one input to a planar oscillator whose period is flat at one parameter value close to its Hopf bifurcation, all with pencil and paper. The last step connects the toy computation to the theory of Steve Manns, Janet Best and Martin Golubitsky (arXiv 2608.04126, 2026).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with a steady state. The model dx/dt = I + 1/I - x with input I > 0 has the stable steady state x*(I) = I + 1/I; treat this as the input-output function. Differentiate it with respect to I, find where the derivative vanishes, and evaluate x* at I = 0.8, 1 and 1.25.",
      expectedOutcome:
        "dx*/dI = 1 - 1/I^2 vanishes only at I = 1, where x* = 2. At I = 0.8 and at I = 1.25 the output is 2.05, so the input changes by a factor of 1.5625 while the output moves by 2.5 percent. I = 1 is a point of infinitesimal homeostasis: the zero-derivative condition replaces the vaguer requirement that the output stay approximately constant.",
      hint: "1/0.8 = 1.25 and 1/1.25 = 0.8, so both evaluations are the same sum 0.8 + 1.25.",
      conceptsExplored: ["adaptive-systems-infinitesimal-period-homeostasis"],
    },
    {
      instruction:
        "Check that the homeostasis point is isolated and local. Compute the second derivative of x*(I) at I = 1, rewrite x*(I) - 2 as a single fraction, and compare the slope at I = 1 with the slope at I = 3.",
      expectedOutcome:
        "The second derivative 2/I^3 equals 2 at I = 1, which is nonzero, so the derivative has an isolated zero there. Exactly, x*(I) - 2 = (I - 1)^2 / I, so near I = 1 the output deviates only quadratically in the input change. At I = 3 the slope is 1 - 1/9 = 8/9, about 0.889, and the output follows the input almost one for one. Homeostasis belongs to one neighbourhood of the input axis, not to the whole curve.",
      hint: "Put I + 1/I - 2 over the common denominator I and recognise a perfect square in the numerator.",
      conceptsExplored: ["adaptive-systems-infinitesimal-period-homeostasis"],
    },
    {
      instruction:
        "Move to an oscillator. In polar coordinates take dr/dt = r (lambda - r^2) and dtheta/dt = 1 - 0.2 r^2 + r^4, with input parameter lambda. Find the eigenvalues of the linearization at the origin, the value of lambda at which oscillation begins, and the radius and stability of the periodic solution for lambda > 0.",
      expectedOutcome:
        "The linearization at the origin has eigenvalues lambda + i and lambda - i, which cross the imaginary axis at lambda = 0 with nonzero speed: a Hopf bifurcation. For lambda > 0 the circle r = sqrt(lambda) is a periodic solution, and it is stable because the derivative of r (lambda - r^2) with respect to r is lambda - 3 r^2 = -2 lambda, negative on the circle. Its amplitude sqrt(lambda) tends to zero as lambda decreases to 0.",
      hint: "In Cartesian coordinates the linear part is the matrix with rows (lambda, -1) and (1, lambda).",
      conceptsExplored: ["adaptive-systems-infinitesimal-period-homeostasis","math-complex-numbers"],
    },
    {
      instruction:
        "Compute the period of that periodic solution as a function of the input. Substitute r^2 = lambda into dtheta/dt to get the angular frequency W(lambda), write T(lambda) = 2 pi / W(lambda), and evaluate T in the limit lambda -> 0 and at lambda = 0.05, 0.1, 0.15 and 0.2.",
      expectedOutcome:
        "W(lambda) = 1 - 0.2 lambda + lambda^2. At onset T tends to 2 pi, about 6.2832, the value set by the imaginary part 1 of the eigenvalues. Then T(0.05) = 2 pi / 0.9925, about 6.3307; T(0.1) = 2 pi / 0.99, about 6.3467; T(0.15) = 2 pi / 0.9925, about 6.3307; and T(0.2) = 2 pi / 1, about 6.2832. The period rises, peaks at lambda = 0.1 and falls back.",
      hint: "W(0.05) and W(0.15) are equal because W is a parabola with its vertex at lambda = 0.1.",
      conceptsExplored: ["adaptive-systems-infinitesimal-period-homeostasis","math-complex-numbers"],
    },
    {
      instruction:
        "Locate the infinitesimal period homeostasis point. Differentiate T(lambda), find where the derivative vanishes, and compare how much the amplitude and the period each change as lambda goes from 0.05 to 0.15.",
      expectedOutcome:
        "dT/dlambda = -2 pi (2 lambda - 0.2) / W^2 vanishes only at lambda = 0.1 and changes sign there, so the zero is isolated. Across the range the input triples and the amplitude sqrt(lambda) grows from about 0.224 to about 0.387, a factor of about 1.73, while the period stays between about 6.3307 and 6.3467, a spread of about 0.25 percent. The oscillation changes size but keeps time.",
      hint: "Only the numerator of dT/dlambda can vanish, because W stays positive for every lambda.",
      conceptsExplored: ["adaptive-systems-infinitesimal-period-homeostasis"],
    },
    {
      instruction:
        "Map the parameter space. Replace the coefficient -0.2 by a second parameter c, so that W(lambda) = 1 + c lambda + lambda^2. Find the homeostasis point as a function of c and decide, for c = -0.2, -0.1, 0 and 0.2, whether it lies in the oscillatory region lambda > 0.",
      expectedOutcome:
        "The derivative of T vanishes at lambda = -c/2. For c = -0.2 that is 0.1 and for c = -0.1 it is 0.05, both inside the oscillatory region. For c = 0 the point has moved onto the Hopf point lambda = 0 itself, and for c = 0.2 it would sit at -0.1, where there is no periodic solution and so no period homeostasis. In the (lambda, c) plane the segment lambda = -c/2 with -2 < c < 0, on which W stays positive, is the homeostasis set, and it ends on the Hopf line lambda = 0 at c = 0.",
      hint: "W is still a parabola in lambda, and its vertex is where dT/dlambda = 0.",
      conceptsExplored: ["adaptive-systems-infinitesimal-period-homeostasis"],
    },
    {
      instruction:
        "Connect the toy computation to the paper. Say in two or three sentences what steps 3 to 6 illustrate, then state what the paper establishes beyond one worked example, what experimental observation motivates it, and how the behaviour differs from bistability.",
      expectedOutcome:
        "You say the toy model shows one oscillator born at a Hopf bifurcation whose period has an isolated zero derivative close to onset. The paper treats the general case: for stable periodic solutions arising from nondegenerate Hopf bifurcation it shows that bifurcation theory and singularity theory can be used to find period homeostasis in parameterized ODE models, connects the onset of oscillations with homeostasis of the period, and yields a geometric description of parameter space that locally organizes the qualitative behavior of solutions. Its motivation is experimental studies in cyanobacteria and cultured human cells suggesting that circadian rhythms can disappear through Hopf bifurcation as temperature decreases to a critical value, with the oscillation amplitude tending to zero. In tool reliance bistability a moving parameter flips the system between coexisting states; here a moving parameter leaves the output flat.",
      hint: "The toy model was built for this session and is not taken from the paper; only the statements drawn from the abstract are the paper's.",
      conceptsExplored: ["adaptive-systems-infinitesimal-period-homeostasis","adaptive-systems-tool-reliance-bistability"],
    },
  ],
};
