/**
 * Perron-Frobenius Flow Semigroup try-session (July-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/perron-frobenius-flow-semigroup
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const perronFrobeniusFlowSemigroupSession: TrySessionDefinition = {
  id: "math-perron-frobenius-flow-semigroup-first-steps",
  title: "Perron-Frobenius Semigroup: Watching Densities Flow",
  description:
    "Push a simple density through three one-dimensional flows by hand, check the semigroup, positivity and contraction properties, and see how mass draining away from an attractor turns an attractivity question into a stability question.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the flow of dx/dt = -x on the real line, phi_t(x) = x e^(-t), and the density rho equal to 1 on the interval [1, 2] and 0 elsewhere. Every point x of [1, 2] moves to x e^(-t). Find the interval that carries the mass at time t = ln 2, the height of the transported density there, and its total mass. Then write a general formula for the transported density P_t rho.",
      expectedOutcome:
        "At t = ln 2 the mass sits on [0.5, 1] with constant height 2, so the total mass is still 1. In general (P_t rho)(x) = e^t rho(x e^t): evaluate the old density at the point that flows into x and multiply by the stretch factor of the inverse flow.",
      hint: "The width shrinks by the factor e^(-t), so the height must grow by e^t to keep the area equal to 1.",
      conceptsExplored: ["math-perron-frobenius-flow-semigroup","math-exponential-decay"],
    },
    {
      instruction:
        "Check three structural properties on the same example. (a) Apply the operator for time ln 2 twice and compare with a single application for time ln 4. (b) Can a non-negative density ever become negative under P_t? (c) Is P_t linear in rho, and would it stay linear if -x were replaced by a nonlinear right-hand side?",
      expectedOutcome:
        "(a) Two steps of ln 2 give height 4 on [0.25, 0.5], exactly the result of one step of ln 4, so P_s P_t = P_(s+t). (b) No: the formula multiplies a non-negative value by a positive factor, so the operator is positive. (c) Yes in both cases: P_t(a rho1 + b rho2) = a P_t rho1 + b P_t rho2, because densities are only transported and rescaled, never multiplied together.",
      hint: "The first step sends [1, 2] to [0.5, 1] with height 2. The second step halves the interval again and doubles the height again.",
      conceptsExplored: ["math-perron-frobenius-flow-semigroup","math-perron-frobenius-centrality"],
    },
    {
      instruction:
        "Meet the dual picture. The Koopman operator acts on an observable g by (K_t g)(x) = g(phi_t(x)). With g(x) = x, the same rho and t = ln 2, compute the integral of (P_t rho) times g, then the integral of rho times (K_t g), and compare.",
      expectedOutcome:
        "Both equal 0.75. The first is the integral of 2x over [0.5, 1], which is 1 - 0.25; the second is the integral of x/2 over [1, 2], which is also 1 - 0.25. Moving the density forward or pulling the observable back gives the same average, which is the duality between the two operators.",
      hint: "For general t both integrals equal 1.5 e^(-t).",
      conceptsExplored: ["math-perron-frobenius-flow-semigroup"],
    },
    {
      instruction:
        "Ask whether the semigroup is strongly stable, meaning the L1 norm of P_t rho tends to 0. Answer first on the whole line. Then count only the mass lying outside the neighbourhood (-0.5, 0.5) of the attracting point 0: compute that outside mass at t = ln 2, t = ln 3 and t = ln 4.",
      expectedOutcome:
        "On the whole line the norm stays 1 for all t, so the semigroup is not strongly stable even though 0 attracts every start: mass is conserved, only relocated. The mass outside (-0.5, 0.5) is 1 at t = ln 2, 0.5 at t = ln 3 and 0 from t = ln 4 on. In this example trajectories never leave the neighbourhood once inside, so the decay of the outside mass records attraction to 0.",
      hint: "At t = ln 3 the density has height 3 on [1/3, 2/3]; the part to the right of 0.5 has length 1/6.",
      conceptsExplored: ["math-perron-frobenius-flow-semigroup","math-exponential-decay"],
    },
    {
      instruction:
        "Take dx/dt = x - x^3. Find the equilibria, classify each by the sign of the derivative of the right-hand side, and decide where a start x0 ends up. Is the set A = {-1, 1} a global attractor? Is it an almost global attractor? How much mass can an integrable density place on the exceptional starts?",
      expectedOutcome:
        "The equilibria are -1, 0 and 1. The derivative 1 - 3x^2 equals 1 at 0 (unstable) and -2 at each of -1 and 1 (stable). Every x0 above 0 tends to 1, every x0 below 0 tends to -1, and x0 = 0 stays put. So A is not a global attractor but it is an almost global one: the only exceptional start is the single point 0, which has Lebesgue measure zero and so carries zero mass under any density.",
      hint: "Factor x - x^3 = x (1 - x)(1 + x) and read its sign on each of the four intervals cut out by -1, 0 and 1.",
      conceptsExplored: ["math-perron-frobenius-flow-semigroup","elec-region-of-attraction-estimation","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Take dx/dt = x^2, whose solution from a start x0 above 0 is x(t) = x0 / (1 - x0 t), escaping to infinity at the finite time 1/x0. Begin again with rho equal to 1 on [1, 2]. A start x0 is still in the state space at time t only if x0 is below 1/t. Compute the surviving mass at t = 0.5, t = 0.75 and t = 1.",
      expectedOutcome:
        "The surviving mass is 1 at t = 0.5 (the start x0 = 2 escapes exactly then), 1/3 at t = 0.75 (only starts in the interval from 1 to 4/3 remain) and 0 at t = 1. Mass that has escaped is gone, so the L1 norm of P_t rho can drop strictly below that of rho: here the operator is a contraction and not an isometry.",
      hint: "At t = 0.75 the threshold 1/t is 4/3, so the survivors form an interval of length 1/3.",
      conceptsExplored: ["math-perron-frobenius-flow-semigroup","math-blow-up-dynamics"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2607.07331. State its two results, then list the three assumptions it says other work on this semigroup needs and it does not. Match each to an example of yours: the unbounded line of steps 1 to 4, the escaping starts of step 6, and, for local stability, the circle flow d(theta)/dt = 1 - cos(theta), where every start converges to theta = 0 but a start just past 0 travels around the whole circle first.",
      expectedOutcome:
        "You report that the paper proves the Perron-Frobenius semigroup is a positive strongly continuous semigroup of contractions, and that an invariant set is an almost global attractor if and only if certain Perron-Frobenius semigroups associated to the nonlinear system are strongly stable. It does not require a compact and invariant state space, it allows trajectories with finite escape time, and it does not require the attractor to be locally (Lyapunov) stable. Your three examples are textbook illustrations of those situations, not the two examples used in the paper.",
      hint: "The payoff: a nonlinear question about almost every trajectory becomes a linear question about a family of operators.",
      conceptsExplored: ["math-perron-frobenius-flow-semigroup","elec-region-of-attraction-estimation"],
    },
  ],
};
