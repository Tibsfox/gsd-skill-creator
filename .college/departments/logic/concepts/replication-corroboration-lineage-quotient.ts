/**
 * Replication Corroboration Lineage Quotient -- logic concept (Q4-2026 arXiv picks scan, Arguments & Reasoning wing).
 *
 * Source: arXiv:2610.36151 (2026).
 *
 * @module departments/logic/concepts/replication-corroboration-lineage-quotient
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 61 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const replicationCorroborationLineageQuotient: RosettaConcept = {
  id: "logic-replication-corroboration-lineage-quotient",
  name: "Replication Corroboration Lineage Quotient",
  domain: 'logic',
  description:
    "Replication is one evidential root repeated, by relay, paraphrase or excerpt split; corroboration is separate evidential roots supporting the same claim. A judge mapping a profile of reports to a verdict should ignore replication yet respond to corroboration. Counting occurrences over-weights replicas, while merging all matching content also deletes genuine corroboration. The remedy is a quotient: identify profiles differing only by wording, speaker, multiplicity or root names, keep distinct roots apart, and decide on the class. The cited paper (arXiv 2610.36151, 2026) poses this as a judgment game in which new evidence is costly and replication cheap, and shows that root replication invariance (RRI) is exactly threshold-uniform replication immunity: under RRI positive-cost replication is strictly dominated, whereas occurrence-sensitive and content-keyed judges admit profitable deviations. It proves that when a judge's interface cannot tell a replica from a matched fresh root, no judge can both ignore the replica and respond strictly to the fresh root, and introduces the lineage quotient, the coarsest representation sufficient for every deterministic judge invariant to replication and root-label renaming on orbit-connected domains. Distinct from reliability bounds for agents with correlated failures, which measure statistical co-failure, this concept makes distinct evidential roots, not report counts, the unit of support.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python models each report as a frozen dataclass (claim, root, wording, agent), groups reports into a dict from claim to the set of distinct roots, and lets the judge read only each set's size, so wording, agent, repeat count and root names drop out. A short property check with random.shuffle and copied reports shows a threshold judge on set size keeps its verdict under replicas and renaming, while an occurrence-count judge does not.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ groups reports in a std::map<std::string, std::set<RootId>>, so inserting a replica of an existing root changes nothing. To factor out root names it tries every relabelling of the roots with std::next_permutation and keeps the lexicographically smallest relabelled profile, a true canonical form even when roots are shared across claims, where relabelling by first appearance is not. A brute-force loop over small profiles checks that the verdict depends only on that form.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison defines a Report record and computes each claim's set of explicit root ids as a pure function into Map Text (Set Nat) from base, letting the judge read only set sizes; hashing report content, as Unison does for definitions, would merge two fresh roots with matching text. A property test asserts that duplicating reports or permuting root ids leaves the verdict unchanged while adding a fresh root can change it.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-evidential-argumentation-labelling-semantics",
      description: "The paper lifts the lineage quotient to quantitative bipolar argumentation frameworks, a gradual relative of the argumentation graphs whose labelling semantics decide acceptability; both ask that support trace back to evidential roots, and the quotient adds that supporters replicating one root must not count as extra support.",
    },
    {
      type: "analogy",
      targetId: "logic-without-loss-generality-equivariant-extension",
      description: "Both pass to one representative per symmetry class: renaming evidential roots is a symmetry the judge must respect, just as a symmetric proof may treat one canonical case of each orbit.",
    },
    {
      type: "cross-reference",
      targetId: "log-inductive-reasoning",
      description: "Inductive support grows with independent observations, and the lineage quotient makes independence precise: ten relays of one source count as one observation, while two separate sources count as two.",
    },
    {
      type: "cross-reference",
      targetId: "agent-completion-invariant-authorization-gate",
      description: "Both judge merged reports from several agents through an invariance requirement: the gate acts only if every completion of unknown fields agrees, the quotient verdict ignores every replication of a root.",
    },
    {
      type: "cross-reference",
      targetId: "logic-projectibility-inference-chain-audit",
      description: "The lineage quotient judges a single claim by its distinct evidential roots, ignoring relays and paraphrases of one root; the projectibility inference chain audit addresses chains of inference, where every link can be warranted while the whole chain is not.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
