/**
 * Projectibility Inference Chain Audit try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/projectibility-inference-chain-audit
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const projectibilityInferenceChainAuditSession: TrySessionDefinition = {
  id: "logic-projectibility-inference-chain-audit-first-steps",
  title: "Auditing the Joins in an Inference Chain",
  description:
    "Work from Goodman's grue through a dice example and typed step descriptions to see why warranted links need not make a warranted chain, then connect the audit to Reynolds's projectibility audit for AI benchmark evidence.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Every emerald examined before 2026 has been green. Call an object grue if it is examined before 2026 and green, or not examined before 2026 and blue. Check that the evidence fits 'all emeralds are green' and 'all emeralds are grue' equally well, and state what each hypothesis predicts for an emerald first examined in 2027.",
      expectedOutcome:
        "Each emerald examined so far was green and examined before 2026, so it is also grue; the evidence fits both hypotheses perfectly. For an emerald first examined in 2027, 'all green' predicts green and 'all grue' predicts blue. Fit to the observed cases cannot decide which extension to the unobserved case is warranted: that is the projectibility problem.",
      hint: "Goodman's own answer appealed to entrenchment, how often a predicate has been projected before; here it is enough to see that a projection needs a warrant beyond fit.",
      conceptsExplored: ["logic-projectibility-inference-chain-audit","log-inductive-reasoning"],
    },
    {
      instruction:
        "Roll a fair six-sided die. Let E = 'the result is even', H1 = 'the result is 1, 2 or 4' and H2 = 'the result is 1'. Compute P(H1) and P(H1 | E), then P(H2) and P(H2 | H1), then P(H2 | E). Does E support H1, does H1 support H2, and does E support H2?",
      expectedOutcome:
        "P(H1) = 1/2 and P(H1 | E) = 2/3, so E raises H1. P(H2) = 1/6 and P(H2 | H1) = 1/3, so H1 raises H2. But P(H2 | E) = 0, so E rules H2 out. Each link is supportive while the chain from E to H2 is not: support does not compose.",
      hint: "E = {2, 4, 6} meets H1 = {1, 2, 4} in {2, 4}; H1 meets H2 = {1} in {1}; E and H2 do not meet at all.",
      conceptsExplored: ["logic-projectibility-inference-chain-audit","log-inductive-reasoning"],
    },
    {
      instruction:
        "Describe each step by four typed fields: system, population, outcome, conditions. Step 1 generalizes from (model M, 500 sampled contract questions, answer accuracy, closed-book) to (model M, the full contract-question bank, answer accuracy, closed-book). Step 2 extrapolates from (model M, the full contract-question bank, answer accuracy, closed-book) to (model M, contract questions written next year, answer accuracy, closed-book). Compare the target of step 1 with the source of step 2 field by field.",
      expectedOutcome:
        "All four fields agree, so the endpoints meet: step 2 starts where step 1 ended. The join is a candidate for a warranted chain, pending a check that step 2's warrant receives what it assumes.",
      hint: "Meeting endpoints is necessary for a chain, not sufficient; the later step's warrant still has to be supported by what the earlier step delivered.",
      conceptsExplored: ["logic-projectibility-inference-chain-audit","log-argument-structure"],
    },
    {
      instruction:
        "Step 3 transports from (model M, contract questions written next year, answer accuracy, with a retrieval tool) to (model M inside a legal product, client research queries, answer accuracy, with a retrieval tool). Compare the target of step 2 with the source of step 3. What kind of failure is this?",
      expectedOutcome:
        "Three fields agree and the conditions field does not: step 2 ends closed-book while step 3 starts with a retrieval tool. The endpoints never meet, so steps 1-2 and step 3 are two parallel arguments; each may be sound, but nothing carries the benchmark result into the deployment claim.",
      hint: "This is the 'endpoints never meet' case: system, population, outcome or conditions change at the interface.",
      conceptsExplored: ["logic-projectibility-inference-chain-audit","log-argument-structure"],
    },
    {
      instruction:
        "A benchmark has two equal-sized subgroups, X and Y. Version A of a model scores 90% on X and 70% on Y; version B scores 70% on X and 90% on Y. Compute each version's overall accuracy. A first step concludes 'the update from A to B left accuracy unchanged'; a second step projects 'so the update will not change accuracy for users who ask only X questions'. Do the endpoints meet, and does the warrant cross?",
      expectedOutcome:
        "Both versions score 80% overall (half of 90 plus half of 70), so the first step is sound about the aggregate. The second step needs stability within subgroup X, which the aggregate does not deliver: on X accuracy falls from 90% to 70%, a drop of 20 points. The endpoints meet, since both concern accuracy on this benchmark, but warrant fails to cross, because aggregate stability erased the distinction the projection needed.",
      hint: "An aggregate can stay fixed while its parts move in opposite directions; a projection to a subpopulation needs the subgroup figures, not the total.",
      conceptsExplored: ["logic-projectibility-inference-chain-audit"],
    },
    {
      instruction:
        "Three results support a claim: benchmark B1, benchmark B2 and a user study U. B1 and B2 were both built from the same scraped question bank and scored with the same reference model; U recruited its own participants and tasks. How many independent supports does the claim have?",
      expectedOutcome:
        "Two: B1 and B2 share data and model lineage, so together they count as one evidential root, and U is a second. Treating the three as independent would overstate the support.",
      hint: "Shared data or model lineage makes apparently independent support dependent; the lineage quotient groups such supports into one root before they are counted.",
      conceptsExplored: ["logic-projectibility-inference-chain-audit","logic-replication-corroboration-lineage-quotient"],
    },
    {
      instruction:
        "Connect the exercise to Reynolds (arXiv 2607.26159, 2026). Name the two failure types your audit found in the transport step and the subgroup step, and say which parts of the paper's interface audit they correspond to.",
      expectedOutcome:
        "The transport step was endpoints that never meet, and the subgroup step was endpoints that meet while warrant fails to cross. The paper's audit gives typed source and target descriptions and a procedure separating exactly these two cases; its legal-research case shows how benchmark evidence and a deployment study can each be sound while remaining parallel, and its known-truth demonstration shows why aggregate stability can erase distinctions a later projection requires.",
      hint: "The paper takes the problem of rival extensions from Goodman and an architecture for testing them from argument-based validity; the resulting projectibility audit diagnoses unsupported joins in benchmark-to-use arguments.",
      conceptsExplored: ["logic-projectibility-inference-chain-audit"],
    },
  ],
};
