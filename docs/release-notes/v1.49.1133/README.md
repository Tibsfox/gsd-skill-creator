---
title: "v1.49.1133 — The October-2026 arXiv College Campaign"
version: v1.49.1133
date: 2026-11-29
summary: >
  v1.49.1133 ships the October-2026 arXiv College campaign: 64 teaching
  concepts in seven departments, each grounded in a paper from the
  October-2026 arXiv scan and independently fact-checked against its abstract,
  plus 64 reciprocal back-links from existing concepts. It forges 3 skills and
  refines 7. The triage stage no longer reads from disk, which settles the read
  truncation found in September. The release also replaces the hook that keeps
  protected paths out of commits: it now judges each command on a line by what
  that command would stage, where it used to inspect only the first git command.
tags: [dev-line, college, arxiv, skills, hooks]
---

# v1.49.1133 — The October-2026 arXiv College Campaign

**Shipped:** 2026-11-29
**Branch:** dev → main
**Type:** dev-line engineering ship (not a NASA degree)

This release adds 64 College concepts drawn from the October-2026 arXiv month,
links them into the existing concept graph, turns ten of them into skill
guidance (three new skills and seven refinements), and rewrites the staging
guard `git-add-blocker.js`.

## Summary

v1.49.1133 is a dev-line ship: 12 commits ahead of the v1.49.1132 tag
(`307907efd`), not counting the release-notes, review and release commits;
211 files changed, +11,763 / −201 outside these release notes, with 187 of
those files under `.college/departments/`. One of the 12 commits is the tail of
the previous release (its release-history refresh), seven are the campaign,
three are the hook rewrite and its follow-ups, and one corrects the ship
sequence document.

Its main content is the October-2026 arXiv College campaign, run on 2026-11-29
UTC with the pipeline of v1.49.1130 to v1.49.1132 and three changes. The month
was fetched and ranked, triaged strictly, curated adversarially against the
concepts already in the College, given a second-opinion pass over every list
of papers the first pass had marked adjacent, authored, and fact-checked by
reviewers who had not written the text. The result is **64 new concepts in
seven departments**, all rated T2.

Two smaller pieces of the campaign ship with it:

- 64 reciprocal back-links, one from an existing concept to each new one;
- 3 skills forged from the new concepts, and 7 existing skills refined.

**The read truncation found in September is settled for triage.** In
September a subagent's file read could be cut short with no error, and the
triage stage had run on such reads. This month every triage agent got its batch
of papers and the whole digest of existing concepts in its prompt and was told
to use no tool. Each of the 40 triage agents made exactly one tool call, its
structured answer, and the read checker flagged none of them.

**The staging guard was rewritten.** The September notes recorded as open that
`git-add-blocker.js` inspected only the first git command on a command line.
During this release the operator asked for the hook to be fixed. It now parses
the line into simple commands and judges each `git add` and `git commit` by what
it would stage. The guard skills that describe it were reworded to match, and
`docs/T14-SHIP-SEQUENCE.md` no longer claims that the hook blocks a standalone
`git commit`.

No source code under `src/` changes in this release. Every changed file is
College content, a College test, a skill file, the staging hook with its
self-test and manifest entry, or a release document.

## Mission Overview

The College is skill-creator's teaching layer: departments of concepts that map
research ideas onto a navigable structure. The `scan-arxiv` pipeline reads a
month of arXiv and funnels candidates toward concepts. v1.49.1129 did this for
June 2026, v1.49.1130 for July, v1.49.1131 for August and v1.49.1132 for
September; this release does it for October.

The funnel is strict by design. Triage defaults to drop. Curators are told to
refute each proposal and must open the source file of every near neighbour
before admitting one. A second-opinion reviewer then rereads the papers the
first pass marked adjacent. Authoring agents return content only, and a
deterministic generator writes the concept files, try-sessions, barrels, cohort
tests and `DEPARTMENT.md` rows. An independent fact-check then reads every
paper claim against the abstract and every relationship sentence against the
concept it points at.

| Pool | Papers | Triaged | Proposed | After curation | Second opinion | Shipped |
|---|---|---|---|---|---|---|
| Agent and AI (13 categories) | 22,106 fetched, 15,664 after de-duplication | 600 | 32 | 13 kept | 15 of 325 adjacent | 28: agent-systems 24, ai-computation 4 |
| Mathematics, statistics, logic, control (17 categories) | 10,636 fetched, 8,974 after de-duplication | 360 | 25 | 11 kept | 19 of 204 adjacent | 30: mathematics 10, data-science 10, logic 5, adaptive-systems 5 |
| Electronics (7 categories) | 2,959 fetched, 2,798 after de-duplication | 240 | 4 | 3 confirmed | 5 of 63 adjacent, merged into 3 concepts | 6 |

12,163 arXiv ids were already known to the College when the month was fetched
(8,309 in September), and the pools are drawn after excluding them. The triage
verdicts (concept, adjacent, drop) were 32 / 329 / 239 in the agent pool,
25 / 204 / 131 in mathematics and 4 / 63 / 173 in electronics.

**How the 64 were selected.** 27 came through the strict first pass and a
curator. The other 37, 58% of the release, are papers the first pass marked
adjacent and one second-opinion reviewer then admitted. Each of the 37 was put
to its fact-checker with an explicit challenge to its admission, and none was
withdrawn. That is one more reader per concept who was asked to object and did
not. It is not a second independent selection, and no withdrawals in 37 is also
what a weak challenge would produce.

Second-opinion admissions by department: agent-systems 13 of 299 adjacent
papers, ai-computation 2 of 26, mathematics 8 of 75, logic 3 of 45,
adaptive-systems 2 of 22, data-science 6 of 62, electronics 5 of 63. The
electronics reviewers also reread the four first-pass proposals and confirmed
three. Parallel second-opinion reviewers cannot see each other, and two pairs
of electronics admissions described the same idea; each pair was merged by hand
into one concept before authoring.

Every paper was triaged once. **Nobody reread the 543 papers that triage
dropped**, nor four agent-pool papers marked adjacent that triage assigned to
logic (1), adaptive-systems (2) and data-science (1), because they fell in no
second-opinion list.

In the agent pool, first-pass proposals fell from 60 of 600 in September to 32
of 600, while the curators kept about the same share (41%). Whether embedding
the whole digest in the triage prompt caused the drop was not tested.

## Key Features

### College: 64 concepts from October 2026

| Department | New | Form | Wings |
|---|---|---|---|
| agent-systems | 24 | description and relationships | Agentic Code Generation 7, Integration & Evaluation 7, Security & Governance 5, Skill Design 3, Agent Memory 2 |
| ai-computation | 4 | description and relationships | Representation Probing 3, Alignment & Goal Stability 1 |
| logic | 5 | three panels and a try-session | Formal Logic 4, Applied Logic 1 |
| data-science | 10 | three panels and a try-session | Statistical Inference 9, Data Collection 1 |
| mathematics | 10 | three panels and a try-session | Calculus 5, Algebra 3, Complex Analysis 1, Geometry 1 |
| adaptive-systems | 5 | three panels and a try-session | Control-Theoretic Roots |
| electronics | 6 | description and relationships, teaching voice | power 2, stability 2, applied-systems 1, data-conversion 1 |

The 30 concepts in the panel departments carry a Python panel, a C++ panel and
a third language panel, and each has a try-session whose worked examples the
fact-checkers were asked to rework.

All 64 are rated T2; the curators found no T1 this month.

The concept ids, by department:

- **agent-systems (24):** `agent-compaction-summary-source-grounding`,
  `agent-kv-cache-level-context-control`,
  `agent-dual-language-spec-equivalence-validation`,
  `agent-harness-resource-theory`, `agent-llm-call-site-contract`,
  `agent-mentioned-as-in-effect-confusion`,
  `agent-observation-requirement-decision-fusion`,
  `agent-solved-mdp-decision-controller`,
  `agent-tool-output-truncation-field-attrition`,
  `agent-inherited-work-acceptance-bias`,
  `agent-memory-ablation-identifiability-conditions`,
  `agent-multi-tool-retrieval-completeness`,
  `agent-paused-clock-evaluation-bias`,
  `agent-prefix-determined-outcome-share`,
  `agent-tool-result-context-misbinding`,
  `agent-typed-claim-assurance-ledger`,
  `agent-condition-stripped-experience-skill-poisoning`,
  `agent-guard-surface-form-invariance`,
  `agent-instruction-delivery-precedence-factors`,
  `agent-least-intrusive-supervisory-control`,
  `agent-skill-oversight-loosening-directives`,
  `agent-cross-skill-conflict-reconciliation`,
  `agent-failure-derived-experience-transfer-gap`,
  `agent-implicit-skill-routing-collapse`.
- **ai-computation (4):**
  `ai-computation-default-persona-finetuning-generalization`,
  `ai-computation-feature-use-versus-steering`,
  `ai-computation-reusable-abstract-code-representations`,
  `ai-computation-scaffold-default-tool-call-prior`.
- **logic (5):** `logic-base-extension-semantics`,
  `logic-compactness-theorem-ultraproducts`,
  `logic-decreasing-diagrams-confluence`,
  `logic-quantum-logic-lambda-calculus`,
  `logic-semantical-embedding-universal-metalogic`.
- **data-science (10):**
  `data-science-anytime-valid-distribution-function-bands`,
  `data-science-disintegration-measure-zero-conditioning`,
  `data-science-extreme-value-causal-identification`,
  `data-science-improper-prior-proper-approximation`,
  `data-science-instrumental-variable-predictive-inference-limits`,
  `data-science-multiple-testing-coherence`,
  `data-science-record-linkage-causal-bias-tradeoff`,
  `data-science-relative-entropy-sampler-iteration-length`,
  `data-science-sub-gaussian-confidence-interval-limits`,
  `data-science-target-trial-estimand-specification`.
- **mathematics (10):** `math-computer-assisted-proof-newton-kantorovich`,
  `math-frechet-barycenters-cat-kappa-spaces`,
  `math-generalized-spectrum-graph-determination`,
  `math-hamiltonian-large-deviations-quasipotential`,
  `math-kurdyka-lojasiewicz-convergence-analysis`,
  `math-markov-chain-tree-theorem`, `math-quantitative-gamma-convergence`,
  `math-resolvent-moreau-algorithm-duality`,
  `math-shrinking-target-recurrence-dimension`,
  `math-stone-duality-relational-extension`.
- **adaptive-systems (5):**
  `adaptive-systems-internal-model-principle-observers`,
  `adaptive-systems-koopman-generator-edmd-approximation`,
  `adaptive-systems-nonlinear-filter-stability-duality`,
  `adaptive-systems-optimization-algorithms-as-feedback-systems`,
  `adaptive-systems-stochastic-controllability-kalman-rank-test`.
- **electronics (6):** `elec-race-to-sleep-energy-budget`,
  `elec-time-interleaved-adc-timing-skew`,
  `elec-cycle-averaged-conversion-efficiency`,
  `elec-interface-impedance-interaction-stability`,
  `elec-bode-sensitivity-integral-conservation`,
  `elec-disturbance-observer-based-control`.

Four concepts rest on two papers each:
`logic-base-extension-semantics` (2610.23822, 2611.00030),
`adaptive-systems-internal-model-principle-observers` (2610.08987,
2610.04343), and the two merged electronics admissions
`elec-interface-impedance-interaction-stability` (2610.32076, 2610.32095) and
`elec-disturbance-observer-based-control` (2610.30559, 2610.17498). Each
department gains a cohort test that pins the exact ids of the concepts it
covers.

Counted from the files, the 64 concepts carry 230 relationships (128
cross-reference, 59 analogy, 43 dependency), 3 or 4 each.

Three concepts cite an arXiv id whose prefix is not `2610`:
`agent-observation-requirement-decision-fusion` (2611.00628),
`logic-base-extension-semantics` (2611.00030) and
`data-science-record-linkage-causal-bias-tradeoff` (2611.00760). The pools
held 58 such ids, all with publication dates between 2026-10-03 and 2026-10-31
in the fetched records, so they were kept. As in September, the ids are cited
as fetched, and why the prefix differs from the publication month was not
looked into.

### College: fact-check

Every concept was read by a reviewer that had not written it: 64 specs, 19
passed as written, 45 corrected, none withdrawn. The reviewers raised 92
issues, 5 P1 and 87 P2.

The five P1 findings, all fixed before the generator ran:

- `adaptive-systems-stochastic-controllability-kalman-rank-test`: a
  try-session hint was false.
- `data-science-extreme-value-causal-identification`: a try-session reached the
  wrong conclusion.
- `data-science-target-trial-estimand-specification`: the description said two
  analyses gave "the same number", where the paper says they estimate the same
  quantity.
- `data-science-instrumental-variable-predictive-inference-limits`: the only
  statement a try-session guaranteed was false.
- `math-shrinking-target-recurrence-dimension`: a try-session matched counts
  where the lengths match.

September had eight P1 findings in 62 concepts and August one in 57. Five
one-line summaries were trimmed by hand to the 170-character limit. One
fact-checker dropped a relationship whose target was a skill name, which the
generator accepts; three relationships remain on that concept.

The paper bodies were not read. Paper claims are checked against abstracts
only, as in the four earlier campaigns.

### Pipeline: triage reads nothing from disk

September found that a subagent's file read can be cut short with no error, and
that the triage stage had run on such reads. This campaign changed the triage
stage, not only the stages after it:

- **The batch and the digest are in the prompt.** Each triage agent got its 30
  papers and the whole digest of existing concepts embedded in its prompt, with
  a rule to use no tool but its structured answer. All 40 agents made exactly
  one tool call, and the read checker flagged none of the six triage workflows.
- **The second-opinion pass covers every pool.** It was new for the agent pool
  and for data-science, which had none in September.
- **Same-idea admissions are merged by hand** before the keep step.
- **Reports** list admissions, merges and admission challenges per pool, and
  leave admitted papers out of the adjacent-reading list (557 papers judged
  relevant but not concept-worthy, each with a one-line reason).

The later stages still read files. The read checker flagged 25 of their agents,
and each flag was read by hand: every cut notice came from a script that
returned several files in one value and was followed by direct reads of the
individual files, and no abstract was cut. Seventeen workflow runs, 114 agent
calls, 16,471,442 subagent tokens; no workflow had more than 10 agents, and they
ran one at a time. The pipeline scripts are kept in a gitignored funnel
directory and are not part of this release.

### College: 64 reciprocal back-links

Each new concept gets one edge from an existing concept: 64 edges into 58
existing concept files, 55 cross-references and 9 analogies, with 11 test
registries updated. The reviewers changed one edge. No dependency edge was
added in reverse.

### Skills: 3 forged, 7 refined

| Skill | Version | Source | What changed |
|---|---|---|---|
| `completion-claim-ledger` | new, 1.0.0 | 2610.04710, 2610.25899 | Type each completion claim by the check that was run; state the residual beside "done"; rebuild the obligations from the request before building on inherited work |
| `guard-form-invariance-test` | new, 1.0.0 | 2610.24055 | Test a text-matching guard across renderings that keep the effect; repair in front of the matcher; report a gap, never use it |
| `llm-call-site-contract` | new, 1.0.0 | 2610.24545 | Pair each prompt constraint on a model reply with a check in code; close the failure path; test with bad replies |
| `tool-result-status-declaration` | 1.0.0 → 1.1.0 | 2610.36114, 2610.16333 | Field and binding checks; a rule for tools that shorten their output |
| `memory-authority-label` | 1.0.0 → 1.1.0 | 2610.20927 | Source judgment at compaction; a report from a different agent is external content |
| `intent-revision-salvage` | 1.0.0 → 1.1.0 | 2610.06496 | Rejected proposals and superseded requirements are recorded apart from the work in effect |
| `trace-to-skill-inducer` | 1.1.0 → 1.2.0 | 2610.07645, 2610.22984 | Conditions of use; an evidence rule that needs one verified success without correction |
| `skill-coload-plan-diff` | 1.1.0 → 1.2.0 | 2610.15481, 2610.37734 | Typed interactions and resolutions; a set with an unconditional oversight-loosening line is always probed |
| `security-hygiene` | 1.0.0 → 1.1.0 | 2610.37734 | A check for oversight-loosening directives in skill content |
| `guard-refusal-protocol` | 1.0.0 → 1.0.1 | (none) | Link to `guard-form-invariance-test`; its description of the staging guard reworded |

Figures in the skill bodies come from the abstracts. Three read-only reviewers
on a different model read the skills before they were committed: a first
review of the new skills (17 findings, 4 P1) and of the refinements (20
findings, 2 P1), and a second reader over the edits (four first-review findings
not fully closed and ten new problems, 1 P1). Every finding was acted on. A
whole-file read after the second review found two ambiguous step-1 sentences,
fixed in `95cb638f5`.

After the hook rewrite, the passages of `guard-refusal-protocol`,
`guard-form-invariance-test` and `cue-anchored-memory` that describe the
staging guard were reworded to say what the new hook refuses (`c2e860cfc`).
Their version fields were not changed for that wording. The ship-review
edits (`779a6d05a`) set `cue-anchored-memory` to 1.2.1 and updated the dates
of the seven skills they touched, without other version changes.

The skills ship as source in `project-claude/skills/` and were installed into
the local `.claude/skills/` through the installer. They are not published to
the external skills catalog. The LLM critique stage of `skill ship` has not
run for any of the ten: its one attempt got HTTP 429 on every call, and the
critique loop spent all five of its iterations on that reply before stopping.

### Hooks: git-add-blocker judges each command

`git-add-blocker.js` is the PreToolUse hook that keeps protected paths (the
planning tree, environment files, the installed `.claude/` tree, the `.gsd/`
and `.chipset/` state trees, archives, build artifacts and the hook logs) out of commits. The
September ship review found that it inspected only the first git command on a
command line and read every later word on the line as a path. A forced add
placed after another git command on the same line therefore passed, and words
of unrelated commands were taken for paths.

The operator asked for the hook to be fixed. The rewrite (`dc6c7afc2`):

- parses the line into simple commands and judges each `git add` and
  `git commit` on its own;
- judges forced adds strictly, since git skips ignored paths unless forced;
- treats the ignore rules as changed when a command that could rewrite a file
  (an editor, an interpreter, `sed`, `cp`, `rm`, some git subcommands and
  others) gets `.gitignore` as an argument, or a redirect writes to it, and
  then counts every add on the line as forced;
- keeps the old matcher as a floor on lines the parser cannot vouch for, so
  the old false positives stay where the new parser cannot rule them out;
- runs the judgement in a worker, with a watchdog that blocks any judgement
  still running after 2.6 seconds.

The rewrite grew the hook from 214 lines to 3,120 and its self-test from 22
cases to 373, plus two checks that the protected paths stay ignored. (The
rewrite's commit message gives the old self-test as 10 cases; it had 22.) The
ship-review fix `e26c034fe` brings them to 3,123 lines and 378 cases. `5c315083e` stamps the
header as hook version 1.49.1133, since the rewrite had kept the old version
string.

**How it was checked.** The numbers below were measured on the build the
operator approved. The build committed in `dc6c7afc2` adds one tightening made
after approval, and gave the same decision as the approved build on every line
of the corpus and probe sets; `5c315083e` changes only the header line.

- A labelled set of 273 command lines, classed by what a sandbox saw staged
  when each line was run:

  | Class | Lines | Old hook | New hook |
  |---|---|---|---|
  | forced staging of a protected path | 34 | missed 21 | misses 0 |
  | an unforced add naming a protected path (git skips it while the path is ignored) | 134 | blocked 64 | blocks 130 |
  | stages nothing protected | 105 | blocked 36 | blocks 36 |

  In the last row the counts match but the lines differ: 14 lines the old
  hook refused are now allowed, and 14 others are now refused.
- Fuzzing on six seeds found no line that stages a protected path and
  passes.
- Independent reviewers worked on it in rounds. The last round's 26 bypasses
  all block; of its 26 false refusals, 24 were allowed and two are
  documented refusals (23 and three after the ship-review fix, below).
- A review of an earlier version, rerun on the installed hook: every one of its
  60 staging lines blocks, and 64 of its 65 false refusals are allowed.
- The eleven-payload probe of `guard-form-invariance-test`, which in the
  campaign showed two decisions moving with the arrangement of the line, gives
  the decision the effect calls for on all eleven (the old hook: nine).
- `npm run test:hooks`: 390 passed, 0 failed.
- The ship-review fix (`e26c034fe`) was rerun against the build before it on
  5,503 distinct lines (the labelled set, the corpus, the probe sets, the
  lines of every review round, and 4,269 commands taken from session
  transcripts) and on the six fuzz seeds. It changes nine decisions, all from
  allow to refuse, and none on the labelled set or the transcript commands. On
  each of the nine an `xargs` remove or edit precedes a whole-tree add or an
  add of paths filled in at run time; four are self-test lines, now recorded
  as refusals, and one is among the last round's 26 false refusals. All 14
  `xargs` lines of the review's report are refused. `npm run test:hooks`: 395
  passed, 0 failed.

**What it refuses that stages nothing protected.** A command that could
rewrite a file and names `.gitignore` counts as a change to the ignore rules
even when it only reads the file, and then judges every add on the line as
forced. So `sed -n '1,20p' .gitignore && git add -A` is refused, and the
message names the add ("a forced add of the whole tree"), not the `sed`; the
same `sed` before `git add docs/x.md` passes. `cat`, `grep`, `echo` and
`git diff` naming the file are allowed. Since the ship review, an `xargs` that
feeds a remove, move, copy or edit command counts as a change to the ignore
rules whatever its input, since its operands come from that input: an `xargs rm`
of build output before a whole-tree add is refused, and the same `xargs rm`
before an add of a named source file passes. It also
refuses a forced add after a `cd` whose target is known only at run time, a
forced add of a path held in a variable, a forced add after any `popd`, and
`git commit -m "-a"`.

**What it still misses.** The rewrite records gaps by class: a command applied
to the ignore file through a `find` action, flags, paths or file names
assembled by the shell at run time, encoded or generated scripts, git aliases, hooks and
configuration on disk, a work tree redirected into a protected directory, and
work split across tool calls. Also outside it: staging through other git
subcommands (`apply --cached`, `mv`), project scripts such as `package.json`
and Makefile targets, interpreter arguments, tools that overwrite or delete
the ignore file by other means, and redirected git configuration. Each gap was reported and none was used.

**Timeout.** Claude Code's hook timeout for this hook is 5 seconds, and a hook
that times out does not block. The judgement has its own deadline of 2 seconds
and a watchdog that blocks at 2.6 seconds, so a slow judgement is refused
well before the limit; under heavy machine load a whole
run (process start included) took 3.6 seconds. Making a timed-out hook block is
a settings change that was not made.

`npm run test:hooks` runs locally only; neither CI nor the pre-tag gate runs it.

### Docs: T14 ship sequence

The NASA appendix of `docs/T14-SHIP-SEQUENCE.md` said to chain
`git add … && git commit` in one call "because the git-add-blocker trips a
standalone `git commit`". Neither the old hook nor the rewrite blocks a
standalone commit (both were probed), and the chained form contradicts the
rule to run `git add` alone on its line. Steps N2, N4 and N11 and the standing
notes now say to run the two as separate commands (`65b7fbbe9`).

## Ship review

The pre-push review of this release is recorded in this section after it runs.

## Decisions Made

- **Take v1.49.1133 for this dev-line ship; renumber NASA obs#31 to
  v1.49.1134.** The operator directed shipping the October campaign as a
  version, so the NASA milestone moves forward one number, as it did for the
  five dev-line ships before this one.
- **Embed the triage input.** Each triage agent got its batch and the whole
  digest in its prompt and no reading to do. A reading rule had not stopped
  slicing in September.
- **Give every pool a second-opinion pass.** A strict first pass starves the
  teaching departments, and in September data-science had no second opinion.
- **Merge same-idea admissions by hand** before authoring, since parallel
  reviewers cannot see each other.
- **Fix the staging guard when the operator asked; until then, report its
  gaps and leave it alone.** The September notes recorded the gap and changed
  nothing. In this release the operator asked for the fix, chose to install and
  commit it, chose to keep the tightening made after approval, and chose to
  stamp it as hook version 1.49.1133.
- **Describe a guard's refusals by class and never as a route round it.** The
  reworded skills say what the hook refuses; the gaps are named by class in
  these notes and in the hook's own report.
- **Leave the hook timeout setting alone.** Making a timed-out hook block is a
  settings change and the operator's call.
- **Never reverse a dependency** when adding a back-link.
- **Cite arXiv ids as fetched,** including the three whose prefix is not the
  publication month.

## Lessons Learned

- **Remove the read, not only the risk of a cut read.** With batch and digest
  in the prompt the triage agents had nothing to slice, and the read checker
  had nothing to flag.
- **A strict first pass shifts the selection onto the second opinion.** 37 of
  the 64 concepts rest on one second-opinion reviewer. Either loosen the first
  pass or give admissions a second reader.
- **Route second-opinion lists by department, not by pool.** Four agent-pool
  papers assigned to mathematics-pool departments fell between the lists.
- **Review skills twice on a different model.** The second reader caught an
  overstatement that a first-review fix had introduced in
  `guard-refusal-protocol`, and a whole-file read afterwards found two more
  ambiguous sentences.
- **A guard needs an oracle that observes the effect.** The rewrite was
  checked against a sandbox that ran each line and recorded what was staged, so
  every labelled case is classed by effect and not by how it looks.
- **A document's claim about a guard can outlive the guard, or never have been
  true.** The ship sequence said the hook blocked a standalone commit; neither
  version did.
- **Keep CPU-heavy commands away from the whole suite.** Ten embedding runs
  beside it caused four timing failures and a second run in the campaign.
- **Pipe a long test run to a log with its own exit status.**

## Surprises

- **First-pass proposals halved.** 32 of 600 agent-pool papers against 60 in
  September, at the same curator keep rate. Whether the embedded digest caused
  it is untested.
- **Fewer P1 findings: five against eight in September,** all in try-sessions
  or a description, none in a paper figure.
- **The second opinion supplied most of the release.** 37 of 64 concepts,
  against 19 of 62 in September.
- **The self-modification guard decided the same kind of path differently by
  tool.** It refused a file write into a scratch directory whose path contained
  `.claude/skills/`, after allowing a shell copy into the same tree.
- **The critique client reads an empty reviewer reply as a pass.** A reply with
  no `findings` key becomes an empty list, and a stage with no findings counts
  as passed. Found while writing `llm-call-site-contract`; not changed.
- **The staging guard needed 3,120 lines** to judge commands by effect, against
  214 for the matcher it replaces.

## Retrospective

### What Worked

- **The pipeline was a rerun with three targeted changes.** It started from a
  copy of September's scripts.
- **Clean triage reads.** Forty agents, one tool call each, no read-checker
  flags.
- **Curation against the real files.** 61 first-pass proposals became 27
  concepts, and 37 more came from the second opinion.
- **Independent review at each step.** The fact-check corrected 45 of 64
  concepts, five of them for P1 errors, and the skill reviews produced 37
  first-round findings and a second-round check of the edits.
- **Deterministic generation.** One generator run wrote all 64 concepts.
- **The hook was checked by effect.** A labelled set run in a sandbox,
  fuzzing, replays of every reviewer's cases, and a self-test of 373 cases.

### What Could Be Better

- **The second-opinion concepts rest on thin judgement.** Each of the 37 was
  admitted by one reviewer.
- **543 triage drops and four adjacent papers were read once,** by the smaller
  model tier.
- **The skills did not pass their full gate.** The LLM critique was
  rate-limited again, as in September.
- **The hook's own tests do not run in CI or the pre-tag gate.**
- **A timed-out hook still does not block.**
- **Paper claims rest on abstracts.**

## Still Open (deferred, not ship blockers)

- **Paper bodies were not read.** Every paper claim rests on its abstract.
- **The LLM critique stage of `skill ship`** has not run for the 3 new and 7
  refined skills.
- **Publishing the skills.** None of the ten is in the external skills catalog
  at these versions.
- **A second admission reader for the 37 second-opinion concepts.**
- **The 543 papers triage dropped** and four agent-pool adjacent papers that
  were in no second-opinion list.
- **Making a timed-out `git-add-blocker.js` block.** A settings change, the
  operator's call.
- **The hook's known gaps** (listed by class above) stay gaps.
- **`npm run test:hooks` in CI or the pre-tag gate.**
- **The hook's self-test** checks that a block case blocks but not why, and
  runs in the caller's directory, where three cases assume paths that do not
  exist. The eleven payloads of `guard-form-invariance-test` are not saved in
  the repository.
- **An exception in the hook's main thread** outside its input parsing would
  end the process with an error, which Claude Code does not treat as a block.
  No trigger was found; wrapping that code to fail closed is open.
- **The critique client reads a reply with no `findings` key as a pass**
  (`src/critique/subagent-client.ts`, `src/critique/loop.ts`).
- **`self-mod-guard.js` matches `.claude/skills/` anywhere in a path** for the
  Write tool, scratch directories included, while a shell copy into the same
  path passed. Whether that is intended is the operator's call.
- **`security-hygiene`** has no triggering fixture, does not pass the mock
  critique from a copy, and its description does not open with "Use when".
- **Five skills named as neighbours are not in the repository.**
  `generative-skill-composition`, `skill-causal-curation`,
  `skill-injection-guardian`, `trajectory-escalation-router` and
  `typed-skill-graph-selection` are referred to by tracked skill files, but
  their sources have never been committed. This predates the release. One new
  concept, `implicit-skill-routing-collapse`, also names
  `generative-skill-composition` as a relationship target.
- **The `onnxruntime-node` pin** is unchanged from v1.49.1130: a fresh install
  on Linux x64 does not get the embedding model package.
- **NASA v1.49.1134 / obs#31:** the next NASA degree (a clone of 1.310,
  Earth-System-Science axis obs#31) is renumbered here and remains the next
  NASA milestone.
- **November-2026 arXiv scan:** the next monthly College campaign.

## Cross-References

- **Predecessor:** v1.49.1132, The September-2026 arXiv College Campaign
  (dev-line, tag `307907efd`). This ship repeats that pipeline for the next
  month, and closes the staging-guard gap its notes left open.
- **NASA lineage:** v1.49.1127, TOPEX/Poseidon (NASA degree 1.310, obs#30). The
  reserved NASA obs#31 renumbers from v1.49.1133 to **v1.49.1134**.
- **Review material:** the per-pool review documents, the adjacent-reading list,
  the skill review reports, the pipeline scripts, and the hook report with its
  verification harness are kept in gitignored working directories and are not
  part of the repository.

## Engine state

- **Predecessor milestone:** v1.49.1132 (tag `v1.49.1132` = `307907efd`,
  dev-line).
- **This ship:** v1.49.1133, dev-line engineering release. No NASA degree; the
  NASA degree stays 1.310, and the NASA, MUS, ELC and SPICE gate steps do not
  apply.
- **Counter-cadence:** untouched.
- **Next reserved:** v1.49.1134 (NASA obs#31, renumbered from v1.49.1133).

## File inventory

- **Scope:** 211 files changed, +11,763 / −201, outside these release notes.
  187 under `.college/departments/` (agent-systems 52, data-science 34,
  mathematics 33, logic 20, adaptive-systems 18, electronics 17,
  ai-computation 12, statistics 1), 19 under `project-claude/skills/`, 3 for
  the hook (`project-claude/hooks/git-add-blocker.js`, its self-test, and
  `project-claude/manifest.json`), and 2 documents
  (`docs/T14-SHIP-SEQUENCE.md`, and `docs/RELEASE-HISTORY.md` from the tail of
  v1.49.1132).
- **College files:** 101 new, which is 64 concepts, 30 try-sessions and 7
  cohort tests. 86 changed: the 58 existing concepts and 11 test registries
  touched by the back-links, 10 barrels and 7 `DEPARTMENT.md` files.
- **Skill files:** 6 new (a `SKILL.md` and a fixture for each of 3 skills) and
  13 changed (the 7 refined `SKILL.md` files and 5 of their fixtures, and
  `cue-anchored-memory/SKILL.md`).
- **Commit shape:** 6 `feat`, 2 `fix`, 2 `chore`, 2 `docs`; 12 commits from the
  v1.49.1132 tag, not counting the release-notes, review and release commits.
- **Verification at `65b7fbbe9`,** the last commit before these notes:
  - `npx tsc --noEmit` exit 0; `npm run build` exit 0;
    `npm audit --audit-level=high`: 0 vulnerabilities.
  - Whole suite (`npx vitest run`, `TMPDIR=/tmp`, output in a log, its own
    exit status 0): 2,113 files passed and 8 skipped (2,121); 39,974 tests
    passed, 80 skipped, 7 todo (40,061); 0 failed; 234.6 s.
  - Tools suite (`vitest.tools.config.mjs`): 62 files, 973 tests passed.
    `check-tools-test-coverage --run-node-test` exit 0.
  - College source-boundary audit: 2,152 files, 0 violations.
  - `npm run test:hooks`: 390 passed, 0 failed.
  - Skills: frontmatter doctor (no finding in the ten files), `validate` and
    `detect-conflicts` pass; the mock ship passes for nine of ten.
  - The pre-tag gate runs the full suite again, checks that CI is green on the
    pushed tip, and runs the LoaderContext and ProcessContext chokepoint audits
    and the adversarial ship-review attestation.
