/**
 * Fault Episode Control Reach -- agent-systems concept (November-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.13254 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/fault-episode-control-reach
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 262 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const faultEpisodeControlReach: RosettaConcept = {
  id: "agent-fault-episode-control-reach",
  name: "Fault Episode Control Reach",
  domain: 'agent-systems',
  description:
    "A long-horizon agent failure is an episode, not a symptom: a fault has an origin, a carrying state, and detection and response events, and a control covers it only if it observes the fault and reaches that state. A study (arXiv 2611.13254, 2026) applies this record, as a written annotation protocol, to 95 failed runs of six multi-agent systems from the Who&When and MAD corpora. Faults enter early (median at 0.18 of the run), in 37 of 88 Who&When runs before the step human labels mark as decisive. In 72% of failed runs the trajectory contained evidence against the error before the failure, and in 88% of those no agent acted on it; something flagged a deviation in 31% of runs, but no response removed the deviated state. Independent judges, admission-time task contracts and re-checking beliefs against the environment reach most episodes; restoring the agent's own state would have sufficed in 35 of 95 runs. Distinct from intervention error attribution, which locates the single responsible step: this records the whole episode and its covering controls. Implication for building agent systems: choose a control by what it observes and which state it can change.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-intervention-error-attribution",
      description: "Attribution locates the single step responsible for a silent failure; the episode record adds where the fault entered, which state carried it and which controls reach it, and in 37 of 88 Who&When runs places the origin before the step labelled decisive.",
    },
    {
      type: "cross-reference",
      targetId: "agent-silent-failure-taxonomy",
      description: "The taxonomy covers faults whose signal never reaches a human in actionable form; the episode record adds the response side, since in the annotated runs a deviation that was flagged still had its deviated state left in place.",
    },
    {
      type: "cross-reference",
      targetId: "agent-team-safety-responsibility-diffusion",
      description: "Both observe multi-agent teams leaving a visible problem unhandled: responsibility diffusion explains it by missing ownership of system-level checks, while the episode record measures how often evidence against an error sat unused in the trajectory.",
    },
    {
      type: "analogy",
      targetId: "agent-semantic-tool-transactions",
      description: "Task-scoped tool transactions pair audit with rollback and recovery so that a detected problem can be undone; control reach states the same requirement for any fault, that a control must be able to change the state carrying it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
