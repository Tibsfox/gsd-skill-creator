/**
 * Support Certificate Memory Repair -- agent-systems concept (arXiv 18-month scan 2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2611.35443 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/support-certificate-memory-repair
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 285 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const supportCertificateMemoryRepair: RosettaConcept = {
  id: "agent-support-certificate-memory-repair",
  name: "Support Certificate Memory Repair",
  domain: 'agent-systems',
  description:
    "Which stored conclusions need repair after a source fact is corrected is decided by what each conclusion's value depends on, not by its full derivation lineage. A study (arXiv 2611.35443, 2026) compares provenance graphs under a fixed repair operator. In a controlled testbed, LLM material-support provenance reaches 95-100% of stale state despite covering only about half of structural descendants at greater depth, while matched-random graphs with identical edge budgets, precision, and recall reach only about two-thirds. A certificate, a subset of parent values sufficient to force the stored conclusion, explains when edges can be omitted; consistency is proved across sequential and simultaneous corrections on fixed dependency graphs under local correctness, certificate containment, and full-parent re-derivation. On public lookup chains, LLM attribution achieves post-repair accuracy within 0.02 of oracle path repair. Distinct from execution-state unlearning, which covers all state derived from the target: this adds a criterion for which descendants can be left alone, separating structural fidelity from repair adequacy. Implication for building agent systems: record the support that forces each stored conclusion and repair by it where it is narrower than lineage.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-execution-state-unlearning",
      description: "Execution-state unlearning requires the whole runtime to behave as if the target was never observed, derived state included; support certificates give a selectivity criterion for which derived conclusions a correction actually obliges repairing.",
    },
    {
      type: "analogy",
      targetId: "agent-run-dependency-graph",
      description: "Both record dependencies among an agent's steps or stored values as a graph; the certificate result shows that a structurally faithful graph and a graph adequate for repair are different objects.",
    },
    {
      type: "cross-reference",
      targetId: "agent-brittle-memory-source-first-compression",
      description: "Certificate-based repair re-derives a stale conclusion from its parents; source-first compression is the retention policy that keeps such a re-derivation basis available when memory is compressed under a budget.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
