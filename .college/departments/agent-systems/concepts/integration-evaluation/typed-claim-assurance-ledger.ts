/**
 * Typed Claim Assurance Ledger -- agent-systems concept (October-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2610.04710 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/typed-claim-assurance-ledger
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 234 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const typedClaimAssuranceLedger: RosettaConcept = {
  id: "agent-typed-claim-assurance-ledger",
  name: "Typed Claim Assurance Ledger",
  domain: 'agent-systems',
  description:
    "Agent-run assessment methods are not interchangeable: each decides only the fragment of the requirements its information exposes and returns a claim of one strength, so a ledger must merge them and state what remains unchecked. One account (arXiv 2610.04710, 2026) writes requirements in a two-tier logic, an outer finite-trace temporal logic over recorded events and an inner logic of standing; each checking method returns a typed claim (exact, on a named test suite, a risk bound, or descriptive), and the ledger classifies every obligation as established, addressed but not established, or unaddressed. On 456 τ^2-bench telecom trajectories, the benchmark oracle flags 231 runs; adding a rule checker, a support stand-in and a prefix-monitor baseline raises the union to 391, 401 and 407, each contributing flags the others miss; the 49 unflagged runs and the unmet or unaddressed obligations form the residual. Distinct from the skill coverage metric, which sorts one skill's clauses under a single checker: this combines heterogeneous checkers by claim strength. Implication for building agent systems: report the residual alongside every count of passing checks.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-skill-coverage-metric",
      description: "The coverage metric sorts one skill's clauses into followed, violated and never-exercised under a single checker; the ledger gives every obligation a three-state status across heterogeneous checkers whose claims differ in strength.",
    },
    {
      type: "cross-reference",
      targetId: "agent-compliance-trace-check",
      description: "A rule checker over recorded traces, the kind of machine-checkable compliance evidence that concept produces, is one method in the ledger and decides only the fragment visible in logged events.",
    },
    {
      type: "cross-reference",
      targetId: "agent-prefix-determined-outcome-share",
      description: "A prefix monitor is one of the ledger's methods; the prefix-determined share measures how much of an outcome is already fixed at the step where such a monitor reads the run.",
    },
    {
      type: "cross-reference",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "The ledger's outer tier is a finite-trace temporal logic over recorded events; that concept covers what a temporal property can mean when a monitor sees only a finite prefix.",
    },
    {
      type: "cross-reference",
      targetId: "agent-evidentiary-adequacy-criterion",
      description: "The typed claim assurance ledger writes requirements in an outer finite-trace temporal logic over recorded events, while the evidentiary adequacy criterion holds that intact records answer a finding only if they also carry event typing and the relation, such as provenance, behind its truth.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
