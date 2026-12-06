/**
 * Correlated-Failure Reliability Composition -- agent-systems concept (August-2026 arXiv scan, Integration & Evaluation wing).
 *
 * Source: arXiv:2608.12895 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/correlated-failure-reliability-composition
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 181 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const correlatedFailureReliabilityComposition: RosettaConcept = {
  id: "agent-correlated-failure-reliability-composition",
  name: "Correlated-Failure Reliability Composition",
  domain: 'agent-systems',
  description:
    "Multiplying component reliabilities to bound a multi-agent system is licensed only by conditional independence, an assumption routinely stated and rarely tested; under positive dependence joint failure exceeds the independence product, so redundancy is over-credited. A preregistered evaluation of 18,000 missions scored by deterministic code (arXiv 2608.12895, 2026) tests it: two instances of one model in a two-agent handoff co-fail on 90.0% of the missions on which either fails (phi 0.916). A different model reduces the association in six of six contrasts; a different vendor, model already different, does not. The paper gives a finite-sample certificate assuming no dependence structure, a linear program over a Bonferroni-Clopper-Pearson box around measured co-execution moments; enriching ten moment functionals to fourteen narrows the identified interval by 85.7% and lifts the certified floor from 0.2455 to 0.4116. Distinct from test-oracle independence, which covers a generated test inheriting faults from the code it checks: this adds statistical dependence between agents' failures and a certificate that does not need independence. Implication for building agent systems: do not credit same-model agents as independent redundancy; measure their co-failure.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-generated-test-oracle-independence",
      description: "Both are independence failures: a test written with faulty code in view repeats the fault, and a second agent on the same model repeats the first agent's failure, so neither adds the assurance its count suggests.",
    },
    {
      type: "cross-reference",
      targetId: "agent-underspecification-semantic-collapse",
      description: "Semantic collapse shows one model's repeated samples agreeing on a single wrong reading; correlated failure carries the point from samples to agents and measures what that agreement costs a reliability bound.",
    },
    {
      type: "cross-reference",
      targetId: "agent-geometric-horizon-reliability-decay",
      description: "The geometric law composes one per-step reliability along a task horizon; the correlated-failure result tests the matching step across agents, where reliabilities are multiplied as though failures were independent.",
    },
    {
      type: "analogy",
      targetId: "elec-triple-modular-redundancy-granularity",
      description: "Triple modular redundancy masks a single fault inside the voted boundary; a model shared by every agent is a fault source outside any such boundary, which is why same-model redundancy is over-credited.",
    },
    {
      type: "cross-reference",
      targetId: "agent-homogeneous-agent-symmetry-trap",
      description: "Correlated-failure reliability composition finds that a different model reduces the association between agents' failures, whereas the homogeneous agent symmetry trap is addressed by having each agent read its public role and the shared task context so all derive one division of labor.",
    },
    {
      type: "cross-reference",
      targetId: "agent-local-error-response-propagation",
      description: "Correlated-failure reliability composition warns against crediting same-model agents as independent redundancy, because under positive dependence joint failure exceeds the independence product, whereas local error response propagation directs recovery effort to wherever an agent amplifies the errors in its input.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
