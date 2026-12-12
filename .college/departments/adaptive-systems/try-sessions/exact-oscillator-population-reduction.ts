/**
 * Exact Oscillator Population Reduction try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/exact-oscillator-population-reduction
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const exactOscillatorPopulationReductionSession: TrySessionDefinition = {
  id: "adaptive-systems-exact-oscillator-population-reduction-first-steps",
  title: "Exact Oscillator Population Reduction: Many Oscillators, Few Equations",
  description:
    "Start from one Stuart-Landau oscillator, compute order parameters by hand, and use the textbook Ott-Antonsen equation of the Kuramoto model to find a synchronization threshold. Then count dimensions to see what the paper's seven- and five-dimensional reductions keep that phase-only reductions drop.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write one Stuart-Landau oscillator dz/dt = (mu + i omega) z - |z|^2 z in polar form z = r e^(i theta). Find the stable amplitude for mu = 1 and for mu = 0.25, and say what is left if amplitude relaxation is taken to be infinitely fast.",
      expectedOutcome:
        "dr/dt = mu r - r^3 and dtheta/dt = omega, so the limit cycle has r = sqrt(mu): r = 1 for mu = 1 and r = 0.5 for mu = 0.25. With instantaneous amplitude relaxation only theta remains, which is the phase-oscillator description. This equation is the normal form of a supercritical Hopf bifurcation at mu = 0.",
      hint: "Substitute z = r e^(i theta), use dz/dt = (dr/dt + i r dtheta/dt) e^(i theta), and separate real and imaginary parts.",
      conceptsExplored: ["adaptive-systems-exact-oscillator-population-reduction","math-multiple-time-scales-method","math-equivariant-hopf-wave-selection"],
    },
    {
      instruction:
        "Compute the Kuramoto order parameter R e^(i Psi) = (1/N) times the sum of e^(i theta_j) for the phases {0, pi/2, pi, 3pi/2} and for {0, 0, pi/2, pi/2}.",
      expectedOutcome:
        "The first set gives (1 + i - 1 - i)/4 = 0, so R = 0, an incoherent population. The second gives (2 + 2i)/4 = 0.5 + 0.5i, so R = 1/sqrt(2) ≈ 0.707 and Psi = pi/4. One complex number summarizes how coherent the population is.",
      hint: "e^(i pi/2) = i, e^(i pi) = -1 and e^(i 3pi/2) = -i.",
      conceptsExplored: ["adaptive-systems-exact-oscillator-population-reduction"],
    },
    {
      instruction:
        "For the Kuramoto model with natural frequencies drawn from a Cauchy (Lorentzian) distribution of half-width Delta, the Ott-Antonsen ansatz reduces the infinite population exactly to one complex equation for the order parameter, whose magnitude obeys dR/dt = -Delta R + (K/2) R (1 - R^2). Find the critical coupling and the steady R for Delta = 0.5 with K = 2 and with K = 4.",
      expectedOutcome:
        "The steady states are R = 0 and R = sqrt(1 - 2 Delta/K), which exists for K > K_c = 2 Delta = 1. For K = 2, R = sqrt(0.5) ≈ 0.707; for K = 4, R = sqrt(0.75) ≈ 0.866. An infinite-dimensional system has collapsed to one complex equation, and its synchronized branch grows continuously from zero at K_c.",
      hint: "Divide the steady-state equation by R and solve 1 - R^2 = 2 Delta/K.",
      conceptsExplored: ["adaptive-systems-exact-oscillator-population-reduction","adaptive-systems-mean-field-phase-transition-order","math-sharp-propagation-of-chaos"],
    },
    {
      instruction:
        "Count dimensions. By the Watanabe-Strogatz theorem, N = 100 identical phase oscillators with sinusoidal coupling reduce to 3 ODEs plus N - 3 constants of motion. N = 100 Stuart-Landau oscillators have 2N real variables, and an infinite heterogeneous population has infinitely many. Compare with the reductions the paper reports.",
      expectedOutcome:
        "Phase model: 100 variables become 3 ODEs plus 97 constants of motion. Stuart-Landau model: for the admissible couplings the paper's WS-type reduction of identical oscillators yields a seven-dimensional ODE system, and its OA-type reduction of an infinite heterogeneous population a five-dimensional ODE system when the natural frequencies follow a Cauchy distribution. Keeping amplitude costs a few more equations, not one per oscillator.",
      hint: "The WS reduction applies to identical oscillators whose phase velocity has the form omega(t) + Im(H(t) e^(-i theta)), as in the Kuramoto model with identical frequencies.",
      conceptsExplored: ["adaptive-systems-exact-oscillator-population-reduction"],
    },
    {
      instruction:
        "See what amplitude carries. For Stuart-Landau oscillators the mean field is Z = (1/N) times the sum of z_j. Compute |Z| and the phase coherence R = |(1/N) sum of z_j/|z_j|| when every oscillator has r_j = 0.5 and the same phase, and when half have r = 1 and half r = 0.2, all in phase.",
      expectedOutcome:
        "First case: |Z| = 0.5 while R = 1, so the mean field is halved by amplitude alone despite perfect phase alignment. Second case: |Z| = (1 + 0.2)/2 = 0.6 and R = 1. A phase model would report R = 1 both times and miss that the mean field driving each oscillator depends on amplitudes.",
      hint: "Dividing each z_j by its modulus removes amplitude information and keeps only phase.",
      conceptsExplored: ["adaptive-systems-exact-oscillator-population-reduction"],
    },
    {
      instruction:
        "Connect to what the reductions can show. The single-population Kuramoto OA equation of step 3 is one complex equation, two real dimensions, so the Poincaré-Bendixson theorem rules out chaos in it. Say what a five-dimensional reduced system leaves room for, and what the paper demonstrates.",
      expectedOutcome:
        "An autonomous flow needs at least three dimensions for chaos, so a five-dimensional reduction can in principle host quasiperiodic motion and chaos. The paper (arXiv 2608.04000, 2026) demonstrates that its reductions capture dynamics in which amplitude plays an essential role and which cannot be captured by populations of phase oscillators or their low-dimensional reductions, and that they capture complex nonequilibrium dynamics including quasiperiodic solutions and chaos; its admissible couplings also support clustering.",
      hint: "Poincaré-Bendixson: a bounded trajectory of a planar autonomous flow approaches a fixed point, a periodic orbit, or a set of fixed points joined by orbits.",
      conceptsExplored: ["adaptive-systems-exact-oscillator-population-reduction"],
    },
  ],
};
