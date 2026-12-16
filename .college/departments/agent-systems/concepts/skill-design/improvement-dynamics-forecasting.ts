/**
 * Improvement Dynamics Forecasting -- agent-systems concept (Q4-2026 arXiv picks scan, Skill Design wing).
 *
 * Source: arXiv:2610.13991 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/improvement-dynamics-forecasting
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 280 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const improvementDynamicsForecasting: RosettaConcept = {
  id: "agent-improvement-dynamics-forecasting",
  name: "Improvement Dynamics Forecasting",
  domain: 'agent-systems',
  description:
    "A self-evolving agent can learn to predict the effects of its own modifications instead of discovering them only through costly evaluations whose aggregate scores may hide failures needing different repairs. Predictive self-evolution keeps an editable Improvement Dynamics Model, IDM (arXiv 2610.13991, 2026): before evaluation it predicts the task-level outcomes of a proposed modification and guides an optional revision; afterwards, past modifications and observed outcomes improve it, so predictive knowledge accumulates across generations. Built on HyperAgents and tested on multilingual coding, paper review, robotics reward design and Olympiad-level mathematical grading, it outperforms HyperAgents in all four domains, with up to 46% higher average performance over generations. Gains persist under matched token budgets and extend to held-out tasks; forecast accuracy improves as the IDM evolves, and its knowledge transfers to a new domain. Distinct from the held-out evolution gate, which judges an edit only after evaluating it, this adds a learned forecast of per-task outcomes that steers revision beforehand. Implication for building agent systems: log each modification with its per-task outcomes and forecast the next edit before paying to evaluate it.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-held-out-evolution-gate",
      description: "The held-out gate judges a self-evolved edit after evaluation on a held-out split; the improvement dynamics model forecasts per-task outcomes before evaluation and uses the forecast to revise the edit.",
    },
    {
      type: "cross-reference",
      targetId: "agent-self-improving-harness",
      description: "A self-improving harness rewrites its own scaffolding; improvement dynamics forecasting adds a learned predictor of what each rewrite will do, updated from observed outcomes across generations.",
    },
    {
      type: "dependency",
      targetId: "agent-persistent-decision-history",
      description: "The improvement dynamics model needs past modifications paired with their observed outcomes, the kind of evidence a persistent decision history keeps instead of only the final artifact.",
    },
    {
      type: "cross-reference",
      targetId: "agent-rsi-tax",
      description: "Improvement dynamics forecasting shows its gains over HyperAgents persist under matched token budgets; the RSI Tax applies such accounting to the whole improvement process, reporting net gain per total token against a cheap note baseline and a compute-matched control.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
