/**
 * Infinitesimal Timestep Temporal Verification try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/infinitesimal-timestep-temporal-verification
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const infinitesimalTimestepTemporalVerificationSession: TrySessionDefinition = {
  id: "logic-infinitesimal-timestep-temporal-verification-first-steps",
  title: "Infinitesimal Timesteps: Discrete Proofs for Continuous Time",
  description:
    "Run an Euler loop for exponential decay, let its step become infinitesimal, and prove safety and liveness with an invariant and a ranking function, noting which properties survive the passage to continuous time.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Approximate dx/dt = -x with x(0) = 1 by the discrete program x := x - x*dt; t := t + dt, repeated until t = 1, in exact arithmetic. Compute the final x for dt = 0.5, 0.25 and 0.1, and compare with the exact solution e^(-1).",
      expectedOutcome:
        "Each step multiplies x by (1 - dt), so x(1) = 0.5^2 = 0.25 for dt = 0.5, 0.75^4 = 0.31640625 for dt = 0.25, and 0.9^10 = 0.3486784401 for dt = 0.1, rising toward e^(-1) ≈ 0.3679. Each run is a discrete trace, and smaller steps bring it closer to the continuous trajectory.",
      hint: "After n = 1/dt steps, x = (1 - dt)^n.",
      conceptsExplored: ["logic-infinitesimal-timestep-temporal-verification"],
    },
    {
      instruction:
        "Now take dt = 1/N for an infinite hypernatural number N, so that dt is an infinitesimal, a positive hyperreal smaller than every positive real. The run takes N steps to reach t = 1 and ends at (1 - dt)^N. Which real number is this value infinitely close to, and what do you get by taking the standard part of x at the step nearest each real time t?",
      expectedOutcome:
        "(1 - 1/N)^N is infinitely close to e^(-1): the sequence (1 - 1/n)^n converges to e^(-1), and a sequence converges to L exactly when its terms at every infinite index are infinitely close to L. Taking standard parts along the run gives e^(-t) at each real time t, so the discrete trace, smoothed, is the continuous solution.",
      hint: "The standard part of a finite hyperreal is the unique real number infinitely close to it.",
      conceptsExplored: ["logic-infinitesimal-timestep-temporal-verification","logic-compactness-theorem-ultraproducts"],
    },
    {
      instruction:
        "Prove the safety property 'always 0 < x <= 1' for the decay loop with an invariant: assume 0 < x <= 1 and 0 < dt < 1 before an iteration and show it holds after. Then consider the program x := dt, every state of which satisfies x > 0, and ask what survives when you take standard parts.",
      expectedOutcome:
        "After an iteration x' = x(1 - dt) with 0 < 1 - dt < 1, so 0 < x' < x <= 1, and the invariant holds at every step for every dt. For x := dt every discrete state has x > 0, yet its standard part is 0, so x > 0 fails on the smoothed trace. Standard parts keep non-strict inequalities (the decay loop gives 0 <= st(x) <= 1) but can break strict ones, so a transfer from discrete to continuous traces can only cover some class of properties.",
      hint: "If a <= b for finite hyperreals then st(a) <= st(b); the strict version fails, since dt > 0 while st(dt) = 0.",
      conceptsExplored: ["logic-infinitesimal-timestep-temporal-verification","logic-nonstandard-models-hoare-logic","logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Turn to liveness. From x = 1, run while (x > 1/2) { x := x - x*dt; t := t + dt }. With dt = 0.1, count the iterations until exit. Then use the ranking function r = x: while the loop runs, each iteration lowers r by x*dt, which exceeds dt/2. Bound the number of iterations and the elapsed time for any dt, and compare with the continuous exit time.",
      expectedOutcome:
        "With dt = 0.1, x runs through powers of 0.9: 0.9^6 = 0.531441 is still above 1/2 and 0.9^7 = 0.4782969 is not, so the loop exits after 7 iterations, at t = 0.7. The ranking argument allows at most (1 - 1/2)/(dt/2) = 1/dt iterations (10 for dt = 0.1), so elapsed time is at most 1 whatever dt is. The continuous solution e^(-t) reaches 1/2 at t = ln 2 ≈ 0.693, inside that bound.",
      hint: "A decrease of at least c*dt per step makes the step count scale like 1/dt, so the time bound r0/c does not depend on dt and still holds for an infinitesimal step.",
      conceptsExplored: ["logic-infinitesimal-timestep-temporal-verification","logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Compare two loops run from x = 0 until t = 1 (take 1/dt to be a whole number): one does x := x + dt each step, the other x := x + 1. Compute the final x for dt = 0.1 and dt = 0.01, then say what happens for two different infinitesimal steps.",
      expectedOutcome:
        "x := x + dt ends at 1 for both steps (1/dt steps of size dt), and at 1 for every infinitesimal. x := x + 1 ends at 10 and then 100; for infinitesimal dt it ends at 1/dt, an infinite hyperreal that differs from one infinitesimal to another, so this program has no well-defined continuous meaning. A continuous semantics needs behaviour that does not depend on which infinitesimal is chosen.",
      hint: "Updates scaled by dt describe rates; unscaled updates count steps, and the step count is an artefact of the timestep.",
      conceptsExplored: ["logic-infinitesimal-timestep-temporal-verification"],
    },
    {
      instruction:
        "Match the session to the paper. Its abstract describes a continuous-time trace semantics for the imperative language While^dt, obtained by smoothing the discrete-time semantics with an infinitesimal timestep; agreement with ODE solutions for straight-line programs; sufficient logical conditions for independence from the choice of infinitesimal timestep; and a Hoare-style logic with loop invariants and ranking functions. Pair each earlier step with one of these pieces.",
      expectedOutcome:
        "Steps 1 and 2 mirror the smoothed semantics, which the authors justify by showing that the continuous semantics of straight-line programs agrees with solutions of corresponding ordinary differential equations; step 5 matches the conditions for independence from the infinitesimal timestep; steps 3 and 4 match the invariant and ranking-function rules. Step 3's caveat suggests that some restriction on the transferred properties is to be expected, though the abstract does not say which properties are included; the paper's key preservation theorem shows that a broad class of temporal properties that hold on discrete-time traces automatically hold on the smoothed continuous-time traces; with it the authors establish temporal properties of nine example continuous-time systems and develop a prototype that checks safety and liveness (arXiv 2612.12153).",
      hint: "Read the method as a reduction: every proof obligation is discharged on discrete traces, and the preservation theorem is the single step that crosses to continuous time.",
      conceptsExplored: ["logic-infinitesimal-timestep-temporal-verification","logic-nonstandard-models-hoare-logic","logic-formalization-proof-transfer-gap"],
    },
  ],
};
