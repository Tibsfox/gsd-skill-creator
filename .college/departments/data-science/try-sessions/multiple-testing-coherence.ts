/**
 * Multiple Testing Coherence try-session (October-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/multiple-testing-coherence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const multipleTestingCoherenceSession: TrySessionDefinition = {
  id: "data-science-multiple-testing-coherence-first-steps",
  title: "Coherence: Making Many Test Decisions Logically Consistent",
  description:
    "Work from two hypotheses and their intersection to closed testing and simultaneous bounds on false discoveries, checking at each stage whether the stated conclusions can all be true together.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let H1 say 'the drug has no effect on blood pressure' and H2 say 'the drug has no effect on heart rate'. Let H12 say that both hold. Write down every implication among H1, H2 and H12. Then state what coherence demands of a procedure that rejects H1.",
      expectedOutcome:
        "H12 implies H1 and H12 implies H2; neither H1 nor H2 implies the other, and neither implies H12. Rejecting H1 claims that H1 is false, and if H1 is false then H12 is false too. Coherence therefore demands that a procedure rejecting H1 also rejects H12. Rejecting H12 alone forces nothing further: it says only that at least one of the two effects exists.",
      hint: "Use the contrapositive: 'A implies B' is the same statement as 'not B implies not A'.",
      conceptsExplored: ["data-science-multiple-testing-coherence","log-propositional-logic"],
    },
    {
      instruction:
        "Apply a Bonferroni correction across the three hypotheses H1, H2 and H12 at familywise level 0.05, so that each is tested at 0.05/3. The p-values are p1 = 0.010, p2 = 0.400 and, from a joint test of H12, p12 = 0.025. Which hypotheses are rejected, and is the result coherent?",
      expectedOutcome:
        "The threshold is 0.05/3, about 0.0167. p1 = 0.010 is below it, so H1 is rejected; p2 = 0.400 and p12 = 0.025 are above it, so H2 and H12 are not. The report reads 'the drug affects blood pressure, but we cannot rule out that it affects neither outcome'. Rejecting H1 without rejecting H12, which implies H1, is incoherent, even though the familywise error rate is controlled.",
      hint: "Such p-values can arise together: a chi-square test with 2 degrees of freedom on z-scores 2.576 and 0.842 has statistic about 7.34 and p-value exp(-7.34/2), about 0.025.",
      conceptsExplored: ["data-science-multiple-testing-coherence","stat-multiple-testing","data-hypothesis-testing"],
    },
    {
      instruction:
        "Repair the procedure of step 2 by adding one rule: whenever H1 or H2 is rejected, reject H12 as well. Argue that the probability of rejecting at least one true hypothesis has not gone up, and say what the repaired procedure rejects on the step 2 data.",
      expectedOutcome:
        "The added rejection of H12 is a false rejection only when H12 is true. But if H12 is true then H1 and H2 are both true, so the rejection of H1 or H2 that triggered the rule was already a false rejection. Every data set on which the repaired procedure errs is one on which the original procedure already erred, so the familywise error rate is unchanged. On the step 2 data the repaired procedure rejects H1 and H12.",
      hint: "The familywise error rate counts whether there is at least one false rejection, not how many there are.",
      conceptsExplored: ["data-science-multiple-testing-coherence","stat-multiple-testing"],
    },
    {
      instruction:
        "Closed testing builds coherence in from the start. Take three elementary hypotheses with p1 = 0.01, p2 = 0.04, p3 = 0.30 and level 0.05. Test each of the 7 intersections H_I locally by Bonferroni: reject when the smallest p-value in I is at most 0.05/|I|. Then reject H_I overall only if every intersection containing I, itself included, was locally rejected. List the local and the overall rejections.",
      expectedOutcome:
        "Local tests reject H123 (0.01 <= 0.0167), H12 and H13 (0.01 <= 0.025), H1 (0.01 <= 0.05) and H2 (0.04 <= 0.05): five rejections. H23 (0.04 > 0.025) and H3 (0.30 > 0.05) are not rejected. The local result is incoherent, because H2 is rejected while H23, which implies it, is not. Closed testing keeps only H123, H12, H13 and H1, so the single elementary rejection is H1, the same answer Holm's step-down method gives (0.01 <= 0.05/3, then 0.04 > 0.05/2 stops it).",
      hint: "There are 2^3 - 1 = 7 non-empty subsets of {1, 2, 3}. For H2 to survive, H2, H12, H23 and H123 must all be locally rejected.",
      conceptsExplored: ["data-science-multiple-testing-coherence","stat-multiple-testing"],
    },
    {
      instruction:
        "Turn the closed test of step 4 into simultaneous bounds. With 95 percent confidence, for any chosen set S of elementary hypotheses the number of true nulls in S is at most the size of the largest subset I of S whose intersection H_I was not rejected overall. Compute this bound, and the implied bound on the false discovery proportion, for S = {1}, S = {1, 2} and S = {1, 2, 3}.",
      expectedOutcome:
        "S = {1}: H1 was rejected, so the bound is 0 false discoveries, a proportion of 0. S = {1, 2}: the only subset not rejected is {2}, so at most 1 false discovery, a proportion of at most 1/2. S = {1, 2, 3}: the subsets not rejected are {2}, {3} and {2, 3}, so at most 2 false discoveries, a proportion of at most 2/3. All three statements hold together with probability at least 0.95, so S may be chosen after looking at the data.",
      hint: "From step 4 the intersections rejected overall are H123, H12, H13 and H1; the rest, {2}, {3} and {2, 3}, are not rejected.",
      conceptsExplored: ["data-science-multiple-testing-coherence","stat-multiple-testing"],
    },
    {
      instruction:
        "Logical consistency applies to bounds as well. Suppose a method reports 'at most 0 false discoveries in {1}' and, separately, 'at most 2 false discoveries in {1, 2}'. Use the first statement to tighten the second without any new data. Then read the abstract of the cited paper and state what it finds about procedures that can no longer be improved through the process it calls interpolation.",
      expectedOutcome:
        "False discoveries in {1, 2} are those in {1} plus at most one more from hypothesis 2, so the second bound tightens from 2 to 0 + 1 = 1 at no cost: whenever the reported bounds are all true, the tightened one is true as well. Procedures giving simultaneous confidence bounds for false discovery proportions were defined to be coherent if they cannot be further improved through interpolation; the paper (arXiv 2610.18205, 2026) shows that such a coherent procedure can sometimes be further improved by exploiting remaining logical inconsistencies, calls the result a perfectly coherent method, provides conditions under which interpolation does lead to perfect coherence, and reports that many methods based on interpolation turn out to be perfectly coherent.",
      hint: "The abstract does not spell out the interpolation process, so treat the tightening here as an illustration of improving a bound by logic alone, not as its definition.",
      conceptsExplored: ["data-science-multiple-testing-coherence","stat-multiple-testing"],
    },
  ],
};
