/**
 * Oscillatory Evolutionarily Stable State try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/oscillatory-evolutionarily-stable-state
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const oscillatoryEvolutionarilyStableStateSession: TrySessionDefinition = {
  id: "adaptive-systems-oscillatory-evolutionarily-stable-state-first-steps",
  title: "Oscillatory ESS: When Evolutionary Stability Is a Cycle",
  description:
    "You check the classical ESS conditions in Hawk-Dove and the matching stable rest point of replicator dynamics, show that rock-paper-scissors cycles are neutral rather than attracting, compute the Floquet multiplier of a textbook stable limit cycle and test a rare mutant against an oscillating population, then connect to the oscillatory ESS of the cited paper (arXiv 2601.01996, 2026).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "In Hawk-Dove with resource value V = 2 and fight cost C = 4 the payoffs are u(H,H) = (V - C)/2 = -1, u(H,D) = 2, u(D,H) = 0 and u(D,D) = 1. Find the hawk share p* at which both strategies earn the same payoff, then check the second ESS condition by computing u(p*, q) - u(q, q) for a mutant that plays hawk with probability q.",
      expectedOutcome:
        "Against hawk share p, hawk earns 2 - 3p and dove earns 1 - p, equal at p* = 1/2 (that is V/C), where both earn 0.5. With u(x, y) = -2xy + x - y + 1 for hawk probabilities x and y, u(p*, q) - u(q, q) = (1.5 - 2q) - (1 - 2q^2) = 2(q - 1/2)^2, positive for every q other than 1/2: the incumbent does better against the mutant than the mutant does against itself, so p* = 1/2 is an ESS.",
      hint: "At a mixed equilibrium the first condition is a tie, so the second condition decides.",
      conceptsExplored: ["adaptive-systems-oscillatory-evolutionarily-stable-state"],
    },
    {
      instruction:
        "Write the replicator equation for the hawk share, p' = p(1 - p)(f_H - f_D), with the payoffs above. Find its rest points and the slope of the right-hand side at p = 1/2. What does the sign say?",
      expectedOutcome:
        "p' = p(1 - p)(1 - 2p), with rest points 0, 1/2 and 1. At p = 1/2 the slope is (1/4)(-2) = -1/2, so the mixed state is an asymptotically stable rest point and small perturbations decay like e^(-t/2). This is the classical link: for matrix games every ESS is an asymptotically stable rest point of the replicator dynamics, though not every such rest point is an ESS.",
      hint: "f_H - f_D = (2 - 3p) - (1 - p) = 1 - 2p; when differentiating the product, the term with the factor 1 - 2p vanishes at p = 1/2.",
      conceptsExplored: ["adaptive-systems-oscillatory-evolutionarily-stable-state"],
    },
    {
      instruction:
        "For zero-sum rock-paper-scissors (win +1, loss -1, tie 0) the replicator equation is x_R' = x_R(x_S - x_P), x_P' = x_P(x_R - x_S), x_S' = x_S(x_P - x_R). Show that x_R x_P x_S is conserved, and check whether the interior Nash equilibrium p* = (1/3, 1/3, 1/3) satisfies the second ESS condition strictly.",
      expectedOutcome:
        "d/dt ln(x_R x_P x_S) = 0, so interior orbits are closed level curves of the product: a continuum of neutral cycles, none attracting its neighbours. The payoff matrix A is antisymmetric, so u(q, q) = q.Aq = 0 for every q, and since Ap* = 0, also u(p*, q) = p*.Aq = -q.Ap* = 0. Thus u(p*, q) = u(q, q): the second condition holds only with equality, and p* is neutrally stable but not an ESS. Cycling here is not stability of a cycle; a perturbed population simply moves to another cycle.",
      hint: "For any antisymmetric matrix A and any vector x, x.Ax = 0.",
      conceptsExplored: ["adaptive-systems-oscillatory-evolutionarily-stable-state","adaptive-systems-dormancy-temporal-refuge-coexistence"],
    },
    {
      instruction:
        "Contrast a textbook stable limit cycle: in polar coordinates r' = r(1 - r^2), theta' = 1. Find the periodic orbit and its period, linearize the radial equation there, and compute the nontrivial Floquet multiplier, the factor by which a small radial offset is multiplied over one period.",
      expectedOutcome:
        "The circle r = 1 is a periodic orbit of period 2 pi. With f(r) = r - r^3, f'(1) = 1 - 3 = -2, so a small offset obeys dr' = -2 dr and is multiplied by e^(-2 x 2 pi) = e^(-4 pi), about 3.5 x 10^-6, per period. A multiplier inside the unit circle makes the orbit isolated and attracting, unlike the rock-paper-scissors cycles, whose nontrivial multiplier is exactly 1 because each nearby orbit is itself a closed cycle.",
      hint: "The radial equation does not involve theta, so the offset decays at the constant rate f'(1) for the whole period.",
      conceptsExplored: ["adaptive-systems-oscillatory-evolutionarily-stable-state"],
    },
    {
      instruction:
        "Test a rare mutant against an oscillating resident population. Its share m obeys m' = m g(t) to first order, where g(t) is its payoff minus the population mean along the resident cycle. Take g(t) = -0.1 + 0.3 sin t, with period 2 pi. By what factor does m change over one period, and for what fraction of the period is the mutant ahead?",
      expectedOutcome:
        "Over one period m is multiplied by exp(integral of g from 0 to 2 pi) = exp(-0.2 pi), about 0.53, so the mutant share shrinks by almost half each cycle and the mutant cannot invade. Yet it is ahead whenever sin t > 1/3, from t of about 0.340 to about 2.802, roughly 39% of the period. Along a cycle, invasion is decided by the payoff gap accumulated over the period, not by its sign at any instant.",
      hint: "The sine integrates to zero over a full period, leaving -0.1 x 2 pi.",
      conceptsExplored: ["adaptive-systems-oscillatory-evolutionarily-stable-state"],
    },
    {
      instruction:
        "Put the pieces together. From steps 1 to 5, say what an evolutionary-stability notion for cycles should deliver, then state what the cited paper proves about its oscillatory ESS.",
      expectedOutcome:
        "A fixed-point ESS resists rare mutants and is a stable rest point (steps 1 and 2); rock-paper-scissors cycles neither attract nearby states nor satisfy the ESS condition strictly (step 3); a notion for cycles should pick out a periodic population state that rare mutants cannot invade and that attracts nearby states (steps 4 and 5). The paper defines an oscillatory ESS (OESS), proves it to be a stable limit cycle of replicator dynamics, and shows when an OESS is unique and, if there are multiple OESSes, where they are located in phase space (arXiv 2601.01996, 2026). Its definition, not the toy test of step 5, is the precise one.",
      hint: "Keep apart what you computed in the toy examples and what the abstract states the paper proves.",
      conceptsExplored: ["adaptive-systems-oscillatory-evolutionarily-stable-state"],
    },
    {
      instruction:
        "Contrast the oscillatory ESS with two neighbours: the warning that equilibrium notions can fail to describe non-convergent learning dynamics, and the spectral test that decides which periodic sequences of strategy profiles are stable under learning dynamics. In two sentences, say what each one addresses.",
      expectedOutcome:
        "Equilibrium guarantees versus learning dynamics warns that a static equilibrium need not describe where learners go when they do not converge, and the oscillatory ESS answers with a stability notion whose non-invasion property itself picks out a stable periodic orbit of replicator dynamics. Learning-cycle spectral stability decides which periodic sequences of strategy profiles are stable under learning rules, while the oscillatory ESS ties a continuous stable cycle of a population to resistance against rare mutants.",
      hint: "One neighbour states a limitation of equilibria, the other a test for discrete cycles of profiles.",
      conceptsExplored: ["adaptive-systems-oscillatory-evolutionarily-stable-state","adaptive-systems-equilibrium-guarantees-versus-learning-dynamics","adaptive-systems-learning-cycle-spectral-stability"],
    },
  ],
};
