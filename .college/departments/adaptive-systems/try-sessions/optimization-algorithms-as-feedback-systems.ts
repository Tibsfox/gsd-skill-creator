/**
 * Optimization Algorithms as Feedback Systems try-session (October-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/optimization-algorithms-as-feedback-systems
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const optimizationAlgorithmsAsFeedbackSystemsSession: TrySessionDefinition = {
  id: "adaptive-systems-optimization-algorithms-as-feedback-systems-first-steps",
  title: "Optimization Algorithms as Feedback Systems: Certify the Loop, Then Design It",
  description:
    "Read gradient descent as a linear system in feedback with the gradient, certify its worst-case rate over a whole class of objectives with one small matrix inequality, and see why a fixed horizon and a delayed gradient change which method is best. The last step sets these hand calculations beside the finite-horizon analysis and synthesis of the cited paper.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write gradient descent x_{k+1} = x_k - a*g_k, with g_k = f'(x_k), as two blocks: a linear system with state x, input g and output x, and a static block that returns the gradient. Run it on f(x) = 2x^2 (gradient 4x) with a = 0.2 from x_0 = 1 for two steps.",
      expectedOutcome:
        "The linear block is an integrator, x_{k+1} = x_k - a*g_k, and the gradient block closes the loop around it. With g = 4x each step multiplies x by 1 - 0.2*4 = 0.2, so x_1 = 0.2 and x_2 = 0.04. Convergence of the algorithm is stability of this closed loop.",
      hint: "Substitute g = 4x into the update to get the closed-loop map x_{k+1} = (1 - 4a)*x_k.",
      conceptsExplored: ["adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Let the objective be any quadratic f(x) = h*x^2/2 with curvature h between m = 1 and L = 10, so the closed-loop factor is 1 - a*h. Compute the worst-case factor max(|1 - a|, |1 - 10a|) for a = 0.1, a = 2/11 and a = 0.2.",
      expectedOutcome:
        "a = 0.1 gives max(0.9, 0) = 0.9; a = 2/11 gives max(9/11, 9/11) = 9/11, about 0.818; a = 0.2 gives max(0.8, 1) = 1, where the h = 10 objective makes the iterates flip sign forever without shrinking. The step 2/(m + L) = 2/11 balances the two extremes and is the best constant step for this family.",
      hint: "|1 - a*h| is largest at one end of the interval [1, 10], so evaluate both ends.",
      conceptsExplored: ["adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Replace the quadratics by the whole class. For a function with minimizer 0 whose curvature lies between m and L, the gradient g at x satisfies the sector inequality (g - m*x)*(L*x - g) >= 0. Check it with m = 1, L = 10 for f'(x) = x + 9*tanh(x) at x = 1, and for the piecewise gradient g = x for x < 0, g = 10x for x >= 0 at x = -2 and x = 2.",
      expectedOutcome:
        "tanh(1) is about 0.7616, so g is about 7.854 and (7.854 - 1)*(10 - 7.854) = 6.854*2.146, about 14.71, which is positive. The piecewise gradient gives (-2 + 2)*(-20 + 2) = 0 at x = -2 and (20 - 2)*(20 - 20) = 0 at x = 2, so it sits on the edge of the sector. One quadratic inequality in (x, g) holds for every gradient in the class, and the linear block never needs to know which function it faces.",
      hint: "The inequality says g/x lies between m and L; here f''(x) = 1 + 9/cosh(x)^2 stays between 1 and 10.",
      conceptsExplored: ["adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Certify the rate for the whole class with one identity. With a = 2/(m + L), expand (x - a*g)^2 and add a^2*(g - m*x)*(L*x - g). Collect the x^2, x*g and g^2 terms, then insert m = 1, L = 10.",
      expectedOutcome:
        "The g^2 terms cancel, the x*g coefficient is a^2*(m + L) - 2a = 0, and the x^2 coefficient is 1 - a^2*m*L, so x_{k+1}^2 = (1 - a^2*m*L)*x_k^2 - a^2*(g_k - m*x_k)*(L*x_k - g_k). For m = 1, L = 10: a^2 = 4/121 and 1 - 40/121 = 81/121. Since the sector term is nonnegative, x_{k+1}^2 <= (81/121)*x_k^2: the rate 9/11 holds for every function in the class. The function x^2 and the multiplier a^2 are exactly what a 2 by 2 semidefinite program would return.",
      hint: "a^2*(m + L) = 2a when a = 2/(m + L), which is why the cross term disappears.",
      conceptsExplored: ["adaptive-systems-optimization-algorithms-as-feedback-systems","adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Fix the horizon at 2 steps and return to quadratics with curvature h in [1, 10]. Compare the worst-case two-step factor of the constant step 2/11 with the pair of steps a_1 = 1/8.682 and a_2 = 1/2.318 (the reciprocals of 5.5 + 4.5*cos(pi/4) and 5.5 - 4.5*cos(pi/4)), by evaluating |(1 - a_1*h)*(1 - a_2*h)| at h = 1, h = 5.5 and h = 10.",
      expectedOutcome:
        "The constant step gives (9/11)^2 = 81/121, about 0.669. The unequal pair gives about 0.503 at h = 1, at h = 5.5 and at h = 10, which is 81/161, the Chebyshev value for two steps. The second step, about 0.431, exceeds 0.2 and would diverge on the h = 10 objective if repeated, yet the pair wins at horizon 2. For quadratics, the method that is best over a prescribed number of steps is not the one with the best asymptotic rate. This is a textbook special case, not the paper's construction.",
      hint: "The product is a degree-2 polynomial in h that equals 1 at h = 0; the best such polynomial on [1, 10] is a scaled Chebyshev polynomial, which equalizes its extreme values.",
      conceptsExplored: ["adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "See what the sector misses. Take two gradient samples, g = 10 at x = 1 and g = 2 at x = 2. Check the sector inequality for each with m = 1, L = 10, then check the pairwise inequality (dg - m*dx)*(L*dx - dg) >= 0 with dx = 1 - 2 and dg = 10 - 2.",
      expectedOutcome:
        "Each sample passes the sector test with value 0: (10 - 1)*(10 - 10) = 0 and (2 - 2)*(20 - 2) = 0. The pair fails: dx = -1 and dg = 8 give (8 + 1)*(-10 - 8) = -162, and even plain monotonicity fails, since dg*dx = -8. No single convex function has these two gradients, yet a sector-only analysis must guard against them. Constraints that couple gradient values taken at different steps exclude such impossible behaviour and tighten the bound; Zames-Falb integral quadratic constraints are of this kind.",
      hint: "A sector bounds each sample separately, as if a different function could act at every step; the gradient of one fixed function must also be consistent across steps.",
      conceptsExplored: ["adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Add a one-step delay: x_{k+1} = x_k - a*h*x_{k-1} on a quadratic with curvature h, with characteristic polynomial z^2 - z + a*h. For a = 2/11 and h = 10 find the modulus of the roots, and state the largest a*h that keeps the loop stable. Then state what the cited paper (arXiv 2610.23206) adds to these hand results: what it certifies and what it designs.",
      expectedOutcome:
        "With a*h = 20/11, about 1.818, the roots are complex with modulus sqrt(1.818), about 1.348, so the step tuned for the undelayed loop now diverges; stability needs a*h < 1, half the undelayed limit a*h < 2. The paper addresses the smooth strongly convex class: it models methods as linear systems over finite-time intervals in feedback with the gradient nonlinearity, characterizes the class by discrete-time Zames-Falb integral quadratic constraints, obtains convex semidefinite programs certifying tight worst-case bounds on the terminal distance to the optimizer, derives a convex synthesis procedure for a transient-optimal method that guarantees error reduction over any prescribed number of steps, and extends to delayed gradient measurements (arXiv 2610.23206, 2026).",
      hint: "For complex roots of z^2 - z + c the squared modulus equals the product of the roots, which is c.",
      conceptsExplored: ["adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
  ],
};
