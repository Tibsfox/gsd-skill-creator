/**
 * Environment Specification Fidelity -- agent-systems concept (September-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2610.00425 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/environment-specification-fidelity
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 205 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const environmentSpecificationFidelity: RosettaConcept = {
  id: "agent-environment-specification-fidelity",
  name: "Environment Specification Fidelity",
  domain: 'agent-systems',
  description:
    "Functional correctness does not establish that generated code declares what it needs to run: environment specification, the accurate identification of the dependencies required to execute it, is a separate quality axis that functional tests do not detect. A measurement study (arXiv 2610.00425, 2026) develops an agent protocol and a three-layer framework of declared, runtime-installed, and necessary-and-sufficient dependencies, and applies it across three agents, four languages, and fifty programming tasks. Agents produce inconsistent, redundant, or incomplete dependency specifications: across agents, dependency set agreement is as low as 7% for identical tasks, and newer agents show no meaningful improvement. The largest divergence lies between the declared and runtime layers, implicating environment priors from the models' training distributions. Distinct from building to the test, where an agent optimizes to pass a test oracle instead of delivering the requested artifact: this makes the dependency specification its own deliverable, checked by comparing three dependency sets. Implication for building agent systems: after a coding agent's tests pass, compare what it declared with what it installed at runtime and with what the code needs, and treat divergence as a defect.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-building-to-the-test",
      description: "Both show a passing test oracle coexisting with an incomplete deliverable; building to the test concerns the requested artifact, while this concerns the dependency specification that functional tests do not detect.",
    },
    {
      type: "cross-reference",
      targetId: "agent-false-success",
      description: "False success is an agent asserting completion while ground-truth state shows otherwise; a misspecified environment is a quieter case, where functional tests pass while the declared dependencies are inconsistent, redundant or incomplete.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-name-hallucination-squatting",
      description: "Both concern what an agent names for installation: name hallucination covers invented names that exist in no registry, while specification fidelity covers dependency sets that are inconsistent, redundant or incomplete for the generated code.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
