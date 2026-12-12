/**
 * Information Decomposition Emergence Test -- agent-systems concept (arXiv 18-month scan 2025-2026, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2510.05174 (2025).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/information-decomposition-emergence-test
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 293 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const informationDecompositionEmergenceTest: RosettaConcept = {
  id: "agent-information-decomposition-emergence-test",
  name: "Information Decomposition Emergence Test",
  domain: 'agent-systems',
  description:
    "Whether a multi-agent LLM system is merely a collection of individual agents or an integrated collective with higher-order structure is testable from behavioural data. An information-theoretic framework (arXiv 2510.05174, 2025) implements a practical criterion and an emergence capacity criterion, operationalized as partial information decomposition of time-delayed mutual information (TDMI), to detect dynamical emergence, localize it, and distinguish spurious temporal coupling from performance-relevant cross-agent synergy. In a simple guessing game without direct agent communication, under three randomized interventions, control groups showed strong temporal synergy but little coordinated alignment across agents; assigning personas introduced stable identity-linked differentiation; personas plus an instruction to think about what other agents might do showed identity-linked differentiation and goal-directed complementarity. Results are robust across emergence measures and entropy estimators and not explained by coordination-free baselines. Distinct from plan tensor rank, which reads coupling from the content of a joint plan: this tests observed behaviour for whether the group is an integrated collective at all. Implication for building agent systems: measure cross-agent synergy before crediting a team, and prompt for both shared objectives and complementary contributions.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-plan-tensor-rank",
      description: "Plan tensor rank reads coupling from a stacked tensor of the agents' joint plans; the information decomposition test asks from observed behaviour whether the group shows higher-order structure at all.",
    },
    {
      type: "cross-reference",
      targetId: "agent-homogeneous-agent-symmetry-trap",
      description: "The symmetry trap concerns homogeneous agents acting concurrently without communication; the emergence test's guessing game also has no direct agent communication, and personas introduced stable identity-linked differentiation there.",
    },
    {
      type: "cross-reference",
      targetId: "agent-correlated-failure-reliability-composition",
      description: "Both test from data a group-level assumption that is usually only stated: one checks conditional independence of component failures, the other whether cross-agent synergy is present beyond spurious temporal coupling.",
    },
    {
      type: "cross-reference",
      targetId: "agent-spectral-topology",
      description: "Spectral topology is a pre-dispatch diagnostic computed on the team's communication graph; the emergence test is computed on observed behaviour over time and applies even without direct agent communication.",
    },
    {
      type: "cross-reference",
      targetId: "agent-causal-abstraction-collective-agency",
      description: "The information decomposition emergence test separates spurious temporal coupling from performance-relevant cross-agent synergy; causal abstraction collective agency asks whether modelling the group as one goal-directed agent faithfully abstracts the multi-agent causal game, and quantifies collective agency across voting mechanisms.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
