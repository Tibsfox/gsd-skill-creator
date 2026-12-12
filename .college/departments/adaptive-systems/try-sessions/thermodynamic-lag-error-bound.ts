/**
 * Thermodynamic Lag Error Bound try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/thermodynamic-lag-error-bound
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const thermodynamicLagErrorBoundSession: TrySessionDefinition = {
  id: "adaptive-systems-thermodynamic-lag-error-bound-first-steps",
  title: "What A Lagging Tracker Dissipates",
  description:
    "Follow a ramping input with a two-state Markov network and compute, by hand, its lag, its memory time and its entropy production rate. The toy is this session's own illustration of the quantities; the final step states the bound the cited paper proves.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start without noise. A first-order tracker obeys dx/dt = -k (x - u) with input u(t) = v t, k = 5 and v = 0.1. Look for a solution of the form x = v t - c and find the steady lag c.",
      expectedOutcome:
        "Substituting gives v = k c, so c = v/k = 0.02: the output follows the ramp a fixed 0.02 behind. Doubling k to 10 halves the lag to 0.01.",
      hint: "dx/dt must equal v once transients have died out.",
      conceptsExplored: ["adaptive-systems-thermodynamic-lag-error-bound","adaptive-systems-internal-model-principle-observers"],
    },
    {
      instruction:
        "Now a two-state Markov network with rate a = 2 from state 0 to state 1 and rate b = 3 back. Let p be the probability of state 1. Find the equilibrium value of p, the relaxation rate in dp/dt = a (1 - p) - b p, and the integral over all t of the normalised equilibrium autocorrelation exp(-(a + b) t) of the state indicator.",
      expectedOutcome:
        "Equilibrium is p = a/(a + b) = 0.4. The equation rewrites as dp/dt = -5 (p - 0.4), so the relaxation rate is k = 5. The integrated normalised autocorrelation is 1/5 = 0.2, a memory time for this output.",
      hint: "The integral of exp(-k t) from 0 to infinity is 1/k.",
      conceptsExplored: ["adaptive-systems-thermodynamic-lag-error-bound","math-poincare-log-sobolev-functional-inequalities"],
    },
    {
      instruction:
        "Drive the network: keep a + b = 5 but let the input move the equilibrium value as q(t) = q0 + v t with v = 0.1, so dp/dt = -5 (p - q(t)). Find the steady lag q - p, and the value of p at the instant q = 0.5.",
      expectedOutcome:
        "As in step 1 the lag is v/k = 0.02, so at q = 0.5 the network has p = 0.48 and dp/dt = 0.1. The output lags because the state needs about one memory time, 0.2, to catch up.",
      hint: "The equation has the same form as step 1 with x = p and u = q.",
      conceptsExplored: ["adaptive-systems-thermodynamic-lag-error-bound"],
    },
    {
      instruction:
        "Compute the entropy production rate at that instant with the standard formula for a two-state network: net flux J = a (1 - p) - b p times the force ln[a (1 - p)/(b p)], in units of Boltzmann's constant per unit time. Use a = 2.5, b = 2.5 (so q = 0.5) and p = 0.48.",
      expectedOutcome:
        "J = 2.5(0.52) - 2.5(0.48) = 0.1, and the force is ln(0.52/0.48) = ln(13/12), about 0.0800. The entropy production rate is about 0.0080. It is positive only because p differs from q: lag and dissipation appear together.",
      hint: "At equilibrium p = q the flux and the force both vanish.",
      conceptsExplored: ["adaptive-systems-thermodynamic-lag-error-bound","adaptive-systems-living-circuits-adaptive-dissipation"],
    },
    {
      instruction:
        "Double the input speed to v = 0.2 with k = 5 and repeat steps 3 and 4 at the instant q = 0.5.",
      expectedOutcome:
        "The lag doubles to 0.04, so p = 0.46 and J = 0.2. The force is ln(0.54/0.46) = ln(27/23), about 0.1603, and the entropy production rate is about 0.0321, roughly four times the 0.0080 found before. A faster-changing input costs both more error and more dissipation.",
      hint: "Flux and force each roughly double, so their product roughly quadruples.",
      conceptsExplored: ["adaptive-systems-thermodynamic-lag-error-bound"],
    },
    {
      instruction:
        "Split an error into two parts. Suppose the task wants output 0.50 at some instant, the network's equilibrium value for the current input is 0.45, and the lagging network actually shows 0.43. Name the part that would remain for an infinitely slow input and the part caused by finite relaxation.",
      expectedOutcome:
        "The total error is 0.07. The part 0.50 - 0.45 = 0.05 remains however slowly the input changes, because even the equilibrated network does not represent the target; the part 0.45 - 0.43 = 0.02 comes from lag. This is one simple way to picture a representation part and a lag part.",
      hint: "Ask what the output would be if the network had time to equilibrate.",
      conceptsExplored: ["adaptive-systems-thermodynamic-lag-error-bound","adaptive-systems-graded-information-processing-capacity"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2608.23764). List the three quantities you computed in the toy and state, from the abstract, how the paper relates them and what it concludes.",
      expectedOutcome:
        "You list lag error, entropy production rate and memory time. The paper shows that for reversible continuous-time Markov networks the error admits a universal thermodynamic bound: with the total error decomposed into representation and lag contributions, an inequality relates the lag error to the entropy production rate and a memory time equal to the integrated equilibrium autocorrelation of the output observable, implying that accurate dynamical computation requires either substantial dissipation or long-lived memory encoded in slowly relaxing modes. The exact inequality is in the paper, not in this toy.",
      hint: "The toy only computes the ingredients; the inequality and its scope are the paper's.",
      conceptsExplored: ["adaptive-systems-thermodynamic-lag-error-bound","adaptive-systems-internal-model-principle-observers"],
    },
  ],
};
