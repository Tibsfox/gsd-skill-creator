/**
 * Guarded Behavior Compilation Deopt -- agent-systems concept (July-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2607.04542 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/guarded-behavior-compilation-deopt
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 150 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const guardedBehaviorCompilationDeopt: RosettaConcept = {
  id: "agent-guarded-behavior-compilation-deopt",
  name: "Guarded Behavior Compilation Deopt",
  domain: 'agent-systems',
  description:
    "Agent behavior that proves deterministic need not be re-derived token by token on a frontier model: it can be compiled to run cheaply behind a calibrated guard, with the reference agent as fallback. Auto (arXiv 2607.04542, 2026) records live agent behavior, measures which parts are deterministic, extracts them into verified programs or distilled specialists, and runs them behind conformally calibrated guards; a guard trip deopts to the reference agent, and the captured trace recompiles. On the authors' own pre-registered AUTO-BENCH, 87.1% of 560 recorded frontier-agent spans are witnessed-deterministic. On a 300-item stream with three scheduled distribution shifts, marginal cost falls from 59 to 2 micro-dollars per item (6.4x end-to-end) at 96.9% parity on witnessed inputs with zero errors. On the same stream a loose guard silently mislabels 48.9% of compiled answers, and an unfaithful deopt reference makes the verification gate refuse recompilation. Distinct from trace-to-skill induction, which turns traces into skill specs a model still executes: this adds compiled execution with a guarded fallback loop. Implication for building agent systems: guard calibration and reference fidelity, not model capability, decide whether cheap stays correct.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-trace-to-skill-induction",
      description: "Both turn recorded agent traces into reusable artifacts; induction yields skill specs that a model still executes, while this concept compiles deterministic spans into verified programs run behind guards.",
    },
    {
      type: "dependency",
      targetId: "data-science-conformal-prediction",
      description: "The guards are conformally calibrated, so their reliability rests on the calibration-based coverage that conformal prediction supplies; a loose guard is what silently mislabels compiled answers.",
    },
    {
      type: "analogy",
      targetId: "agent-conformal-cascade-deferral",
      description: "Both let a cheap tier answer only when a calibrated conformal signal permits and otherwise fall back; the cascade defers to another model tier, while this concept deopts to the reference agent.",
    },
    {
      type: "cross-reference",
      targetId: "agent-observation-requirement-decision-fusion",
      description: "Guarded behavior compilation extracts the deterministic parts of recorded agent behavior into verified programs or distilled specialists and deopts to the reference agent when a guard trips, whereas observation requirement decision fusion combines compatible duties into fewer model requests.",
    },
    {
      type: "cross-reference",
      targetId: "agent-solved-mdp-decision-controller",
      description: "Guarded behavior compilation holds that guard calibration and reference fidelity, not model capability, decide whether cheap stays correct, whereas the solved MDP decision controller reads agent runs into discrete states until no new ones appear and returns unseen states to the LLM.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
