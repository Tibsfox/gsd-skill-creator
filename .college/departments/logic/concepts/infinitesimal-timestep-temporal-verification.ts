/**
 * Infinitesimal Timestep Temporal Verification -- logic concept (arXiv 18-month scan 3 2025-2026, Applied Logic wing).
 *
 * Source: arXiv:2612.12153 (2026).
 *
 * @module departments/logic/concepts/infinitesimal-timestep-temporal-verification
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 76 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const infinitesimalTimestepTemporalVerification: RosettaConcept = {
  id: "logic-infinitesimal-timestep-temporal-verification",
  name: "Infinitesimal Timestep Temporal Verification",
  domain: 'logic',
  description:
    "Program logics reason about state changing in discrete steps; continuous-time systems evolve along a real clock. Nonstandard analysis extends the reals with infinitesimals, positive numbers below every positive real, and sends each finite hyperreal to its standard part, the real infinitely close to it. Write the system as an Euler-style loop advancing time by an infinitesimal dt: read through standard parts, the discrete trace becomes continuous, so discrete proofs apply whenever the property survives the passage. Imada, Watanabe, Suenaga and Hsu build this for an imperative language While^dt (arXiv 2612.12153, 2026). They show that for straight-line programs the continuous semantics agrees with solutions of corresponding ordinary differential equations, give sufficient logical conditions for independence from the choice of infinitesimal timestep, and prove their Hoare-style logic with loop invariants and ranking functions sound via a key preservation theorem: a broad class of temporal properties that hold on discrete-time traces automatically hold on the smoothed continuous-time traces. They establish temporal properties of nine example continuous-time systems and develop a prototype for checking safety and liveness. Distinct from nonstandard models of Hoare logic, where Hoare rules admit unintended nonstandard models, this concept uses nonstandard analysis deliberately, to carry discrete proofs to continuous time.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python can play the discrete side of the reduction: a loop advances t and x by x += f(x)*dt and records the trace, with fractions.Fraction keeping arithmetic exact. Running it for dt = 0.1, 0.01 and 0.001 shows the traces settling on the curve scipy.integrate.solve_ivp computes, and a short checker tests a candidate invariant and ranking function at every recorded step, the safety and liveness obligations.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ suits the discrete half: write the program as a loop over a templated scalar so it runs on double or on boost::numeric::interval to bound rounding. Each iteration checks the invariant and that a nonnegative ranking function r drops by at least c*dt; then the loop takes at most r0/(c*dt) steps, so elapsed time is at most r0/c whatever dt is, a bound that survives the passage to an infinitesimal step.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison can define the discrete semantics as a pure step function taking dt and a state to the next state, and build a trace as the list produced by iterating it, keeping dt an explicit argument instead of a global. Properties are predicates on states; a test reruns the same invariant and ranking checks over a shrinking sequence of dt values, and content addressing pins the exact step function each test checked.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-nonstandard-models-hoare-logic",
      description: "Nonstandard models of Hoare logic show that the rules admit unintended nonstandard models; this concept builds on Hoare-style rules but brings in nonstandard numbers deliberately, as an infinitesimal timestep that gives continuous meaning.",
    },
    {
      type: "dependency",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "Linear temporal logic supplies operators such as always, eventually and until, judged on traces; here a broad class of temporal properties proved on discrete traces is carried by a preservation theorem to smoothed continuous-time traces.",
    },
    {
      type: "cross-reference",
      targetId: "logic-compactness-theorem-ultraproducts",
      description: "Ultraproducts, the construction behind one proof of compactness, also build the hyperreals as an ultrapower of the real numbers, a standard source of the infinitesimals used here as a timestep.",
    },
    {
      type: "analogy",
      targetId: "logic-formalization-proof-transfer-gap",
      description: "Both ask when a proof about one model speaks for another: the proof-transfer gap says only where outcomes match, and the preservation theorem names temporal properties that pass from discrete to continuous traces.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
