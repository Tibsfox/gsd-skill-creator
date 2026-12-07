/**
 * Replication Corroboration Lineage Quotient try-session (Q4-2026 arXiv picks scan).
 *
 * @module departments/logic/try-sessions/replication-corroboration-lineage-quotient
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const replicationCorroborationLineageQuotientSession: TrySessionDefinition = {
  id: "logic-replication-corroboration-lineage-quotient-first-steps",
  title: "Replication or Corroboration: Judging by Lineage",
  description:
    "Count support three ways on small report profiles, see why only counting distinct evidential roots resists cheap replication, and carry the idea into a quantitative argumentation graph.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Three reports back claim C: report 1 cites root A, report 2 is a paraphrase of root A by another agent, report 3 cites a separate root B. Compute the support for C three ways: occurrence count, content-keyed merge (all matching reports for C become one), and number of distinct roots.",
      expectedOutcome:
        "Occurrence count is 3, content-keyed merge gives 1, and distinct roots give 2. Only the root count reflects that C has two independent sources: one replica and one genuine corroboration.",
      hint: "Ask of each report where its evidence came from, not who sent it or how it was worded.",
      conceptsExplored: ["logic-replication-corroboration-lineage-quotient","log-inductive-reasoning"],
    },
    {
      instruction:
        "Use a threshold judge that accepts C when support is at least 2. Drop report 3, leaving only root A cited twice. Apply the occurrence judge and the root-count judge. Then let an agent add one more replica of A at cost c greater than 0 to a profile with a single report.",
      expectedOutcome:
        "With root A cited twice the occurrence judge accepts (2 occurrences) while the root-count judge rejects (1 root). Adding a replica to a single-report profile flips the occurrence judge from reject to accept, a profitable deviation whenever acceptance is worth more than c; under the root-count judge the verdict is unchanged, so paying c for the replica is strictly worse than not replicating.",
      hint: "A deviation pays when the verdict it buys is worth more than its cost; a deviation with positive cost and no effect on the verdict is strictly dominated.",
      conceptsExplored: ["logic-replication-corroboration-lineage-quotient"],
    },
    {
      instruction:
        "Write profile P1 = {(C,A), (C,A), (C,B)} and profile P2 = {(C,Z), (C,Y), (C,Y), (C,Y)}, with wording and agents already discarded. Form the lineage quotient of each; with a single claim it keeps only how many distinct roots the claim has, since root names are arbitrary labels.",
      expectedOutcome:
        "Both quotients are {C: 2 roots}, so every judge invariant to replication and root renaming must give P1 and P2 the same verdict. The quotient cannot merge further: the threshold-2 judge separates {C: 1 root} from {C: 2 roots}, so collapsing them would lose a distinction some invariant judge needs.",
      hint: "Renaming roots and deleting repeats are the symmetries; the quotient keeps one representative per class. Coarsest means it identifies every pair the symmetries identify and nothing more.",
      conceptsExplored: ["logic-replication-corroboration-lineage-quotient","logic-without-loss-generality-equivariant-extension"],
    },
    {
      instruction:
        "Restrict the judge's interface so it sees only (claim, wording), not roots. Profile Q1 holds one report from root A plus a reworded replica of A. Profile Q2 holds one report from root A plus a report from a fresh root B that happens to have the same wording as the replica in Q1. What can any judge do with Q1 and Q2?",
      expectedOutcome:
        "Q1 and Q2 produce identical observations, so every judge gives them the same verdict. It cannot both ignore the replica in Q1 and respond strictly to the fresh root in Q2; the replication-versus-corroboration distinction has to be present in what the judge observes.",
      hint: "A function of the observation cannot separate two inputs that yield the same observation.",
      conceptsExplored: ["logic-replication-corroboration-lineage-quotient"],
    },
    {
      instruction:
        "Move to a quantitative bipolar argumentation framework under DF-QuAD. A leaf has strength equal to its base score; supporters aggregate as 1 - (1 - s1)(1 - s2)...; with no attackers an argument of base b and aggregated support v gets b + (1 - b) v. Claim C has base 0.5. Compare two supporters of strength 0.5 read as occurrences with the same graph after the quotient, once when both come from root A and once when they come from roots A and B.",
      expectedOutcome:
        "Read as occurrences, two supporters give v = 1 - 0.5 x 0.5 = 0.75 and C = 0.5 + 0.5 x 0.75 = 0.875 in both cases. After the quotient the replica case collapses to one supporter, v = 0.5 and C = 0.75, while the corroboration case keeps two roots and C = 0.875. Only the fresh root raises C.",
      hint: "Apply the quotient before running the semantics: merge supporters that share a root, keep supporters with distinct roots.",
      conceptsExplored: ["logic-replication-corroboration-lineage-quotient","logic-evidential-argumentation-labelling-semantics"],
    },
    {
      instruction:
        "Add a layer: roots support an intermediate argument I of base 0.5, and I supports C of base 0.5, a path of supports only. Compute C when I has one root of strength 0.5 and when it has two distinct roots of strength 0.5. Then compare with the audits the paper reports.",
      expectedOutcome:
        "With one root I = 0.75 and C = 0.5 + 0.5 x 0.75 = 0.875; with two roots I = 0.875 and C = 0.5 + 0.5 x 0.875 = 0.9375, so the fresh root's effect propagates along the sign-consistent path. The paper proves this propagation under DF-QuAD, derives a tight closed-form response modulus, and reports exhaustive audits over 28,224 direct-star profiles and 2,052 multi-layer DAGs, with matched interventions on 277 AVeriTeC-derived profiles, which show the predicted separation between replication and corroboration under a supplied partition.",
      hint: "A path made only of supports is sign-consistent, so a rise at the bottom cannot turn into a fall at the top.",
      conceptsExplored: ["logic-replication-corroboration-lineage-quotient","logic-evidential-argumentation-labelling-semantics"],
    },
  ],
};
