---
title: "v1.49.1132 — The September-2026 arXiv College Campaign"
version: v1.49.1132
date: 2026-11-28
summary: >
  v1.49.1132 ships the September-2026 arXiv College campaign: 62 teaching
  concepts in seven departments, each grounded in a paper from the
  September-2026 arXiv scan and independently fact-checked against its
  abstract, plus 62 reciprocal back-links from existing concepts. It forges 5
  skills from the new concepts and refines 5 existing skills. The campaign
  found that a subagent's file read can be cut short with no error, changed
  the pipeline so that every later stage read each abstract whole, and records
  which triage decisions still rest on cut reads. A pre-push review found two
  major defects in the skill text, and both are fixed.
tags: [dev-line, college, arxiv, skills]
---

# v1.49.1132 — The September-2026 arXiv College Campaign

**Shipped:** 2026-11-28
**Branch:** dev → main
**Type:** dev-line engineering ship (not a NASA degree)

This release adds 62 College concepts drawn from the September-2026 arXiv
month, links them into the existing concept graph, and turns twelve of them
into skill guidance: five new skills and five refinements.

## Summary

v1.49.1132 is a dev-line ship: 13 commits ahead of the v1.49.1131 tag
(`06609ffb2`), not counting the release-notes and release commits; 199 files
changed, +7,929 / −86 outside these release notes, with 180 of those files
under `.college/departments/`. One of the 13 commits is the tail of the
previous release (its release-history refresh), seven are this campaign and
five are fixes from the ship review.

Its content is the September-2026 arXiv College campaign, run on 2026-11-28
with the pipeline that produced v1.49.1130 and v1.49.1131. The month was
fetched and ranked, triaged strictly, curated adversarially against the
concepts already in the College, authored, and fact-checked by reviewers who
had not written the text. The result is **62 new concepts in seven
departments**. Mathematics carried the month with 12; the agent pool yielded 25
concepts from 600 triaged papers, against 23 in August and 34 in July.

Two smaller pieces ship with it:

- 62 reciprocal back-links, one from an existing concept to each new one;
- 5 skills forged from the new concepts, and 5 existing skills refined.

One finding of the campaign is about the pipeline itself and limits what the
triage numbers mean. A subagent's file read can be cut short with no error.
The triage stage ran before that was found, on reads that were cut. The
section "Read truncation" below says what was changed and what is still not
established.

No source code under `src/` changes in this release. Every changed file is
College content, a College test, a skill file or a release document.

## Mission Overview

The College is skill-creator's teaching layer: departments of concepts that map
research ideas onto a navigable structure. The `scan-arxiv` pipeline reads a
month of arXiv and funnels candidates toward concepts. v1.49.1129 did this for
June 2026, v1.49.1130 for July and v1.49.1131 for August; this release does it
for September.

The funnel is strict by design. Triage defaults to drop. Curators are told to
refute each proposal and must open the source file of every near neighbour
before admitting one. Authoring agents return content only, and a deterministic
generator writes the concept files, try-sessions, barrels, cohort tests and
`DEPARTMENT.md` rows. An independent fact-check then reads every paper claim
against the abstract and every relationship sentence against the concept it
points at.

| Pool | Papers | Triaged | Proposed | After curation | Shipped |
|---|---|---|---|---|---|
| Agent and AI (13 categories) | 19,272 fetched, 13,760 after de-duplication | 600 | 60 | 25 | 23 in agent-systems, 2 in ai-computation |
| Mathematics, statistics, logic, control (17 categories) | 8,110 | 360 | 34 | 16 kept + 16 on a second opinion, 1 of those dropped before authoring | 31 |
| Electronics (7 categories) | 2,710 | 240 | 2 | 2 confirmed + 4 on a second opinion | 6 |

8,309 arXiv ids were already known to the College when the month was fetched
(4,861 in August), and the pools have no overlap with them.

The second-opinion pass exists because a strict triage starves the teaching
departments: it proposed 2 concepts from 240 electronics papers. A second
reviewer reread the papers the first pass had marked adjacent in mathematics
(89), logic (45), adaptive-systems (23) and electronics (all 62 candidates) and
admitted 20 of them. One was dropped by hand before authoring because it
duplicated a concept the logic curator had just scoped; the second reviewer
could not see that decision. The 19 that shipped are mathematics 9, logic 4,
adaptive-systems 2 and electronics 4. The fact-check was allowed to withdraw
any of them and withdrew none. **The 58 adjacent data-science papers had no
second-opinion pass.**

## Key Features

### College: 62 concepts from September 2026

| Department | New | Form | Wings |
|---|---|---|---|
| agent-systems | 23 | description and relationships | Security & Governance 6, Multi-Agent Orchestration 4, Agentic Code Generation 4, Skill Design 3, Agent Memory 3, Integration & Evaluation 3 |
| ai-computation | 2 | description and relationships | Alignment & Goal Stability 1, Retrieval-Augmented Generation 1 |
| logic | 7 | three panels and a try-session | Formal Logic 5, Applied Logic 2 |
| data-science | 8 | three panels and a try-session | Statistical Inference |
| mathematics | 12 | three panels and a try-session | Algebra 7, Geometry 4, Complex Analysis 1 |
| adaptive-systems | 4 | three panels and a try-session | Control-Theoretic Roots |
| electronics | 6 | description and relationships, teaching voice | power 2, noise 1, stability 1, data-conversion 1, radiation-hardening 1 |

The 31 concepts in the panel departments carry a Python panel, a C++ panel and
a third: Unison in logic and data-science (15 concepts), Lisp in mathematics
and adaptive-systems (16). Each has a try-session whose worked examples were
recomputed during the fact-check.

One concept is rated T1, `data-science-empirical-bayes-f-g-modeling` (arXiv
2609.17158 and 2609.11136): learning a shared prior from many parallel
estimation problems, by fitting the prior through the marginal likelihood
(g-modeling) or by estimating the marginal density and applying Tweedie's
formula (f-modeling), and which of the two stays valid when the data were
collected adaptively. The other 61 are T2.

The concept ids, by department:

- **agent-systems (23):** `agent-execution-state-unlearning`,
  `agent-model-upgrade-memory-migration`, `agent-read-time-memory-curation`,
  `agent-environment-specification-fidelity`,
  `agent-executable-world-model-induction`, `agent-intent-revision-salvage`,
  `agent-task-state-enforcement-ladder`,
  `agent-test-time-scaling-inflection-point`,
  `agent-unsignalled-tool-failure-fabrication`,
  `agent-version-dependent-judge-error`,
  `agent-checkability-gated-local-inference`,
  `agent-homogeneous-agent-symmetry-trap`,
  `agent-receiver-relative-message-utility`,
  `agent-team-scaling-coverage-conversion`,
  `agent-credential-bound-tool-scope`, `agent-instrumental-monitor-evasion`,
  `agent-partial-order-recovery-admission`,
  `agent-realized-authority-structure-measurement`,
  `agent-reserved-token-injection-authority`,
  `agent-trigger-conditioned-dormant-injection`,
  `agent-skill-state-machine-compilation`,
  `agent-strong-to-weak-skill-transfer`,
  `agent-tool-schema-interface-invariance`.
- **ai-computation (2):** `ai-computation-condition-before-context-ordering`,
  `ai-computation-tool-mediated-harm-decision-gap`.
- **logic (7):** `logic-cyclic-proofs-infinite-descent`,
  `logic-descriptive-complexity`, `logic-dynamic-epistemic-logic`,
  `logic-gaifman-locality-normal-form`,
  `logic-godel-modal-embedding-intuitionistic-logic`,
  `logic-guarded-recursion`, `logic-weak-normalization-of-proofs`.
- **data-science (8):** `data-science-bayesian-optimal-experimental-design`,
  `data-science-birnbaum-likelihood-principle`,
  `data-science-dynamic-treatment-regime-sharp-bounds`,
  `data-science-empirical-bayes-f-g-modeling`,
  `data-science-local-false-discovery-rate`,
  `data-science-markov-boundary-causal-discovery`,
  `data-science-parallel-trends-sensitivity-analysis`,
  `data-science-proximal-causal-inference-bridge-functions`.
- **mathematics (12):** `math-chordal-distance-matrix-completion`,
  `math-delone-set-bounded-displacement-equivalence`,
  `math-effective-resistance-laplacian`,
  `math-finsler-directed-data-embedding`,
  `math-frieze-kannan-spectral-regularity`,
  `math-generic-chaining-majorizing-measures`, `math-kemeny-constant`,
  `math-mapped-basis-approximation`, `math-marchenko-pastur-law`,
  `math-perfect-colorings-equitable-partitions`,
  `math-thermodynamic-formalism-birkhoff-spectrum`,
  `math-trickle-down-spectral-gap`.
- **adaptive-systems (4):**
  `adaptive-systems-controller-identifiability-regret`,
  `adaptive-systems-risk-sensitive-control-renyi-divergence`,
  `adaptive-systems-self-tuning-regulator`,
  `adaptive-systems-turnpike-property-strict-dissipativity`.
- **electronics (6):** `elec-vernier-time-to-digital-converter`,
  `elec-averaging-optimal-repetition-count`,
  `elec-desaturation-short-circuit-protection`,
  `elec-nonsinusoidal-reactive-power-readouts`,
  `elec-displacement-damage-niel`,
  `elec-control-barrier-function-safety-filter`.

Eight concepts cite two papers each, because curation merged same-idea
proposals into one concept. Each department gains a cohort test that pins the
exact ids of the concepts it covers; the seven hold 417 tests.

The 62 concepts carry 221 relationships (132 cross-reference, 47 analogy, 42
dependency), 3 or 4 each. Every target resolves to a College concept except
four that name a skill, an existing convention the tests accept. No pair of
the new concepts depends on each other in both directions.

Three concepts cite an arXiv id whose prefix is not `2609`:
`agent-environment-specification-fidelity` (2610.00425),
`agent-receiver-relative-message-utility` (2610.03769) and
`agent-strong-to-weak-skill-transfer` (2611.18624). The pools held 33 such
ids, all with publication dates inside September 2026 in the fetched records.
At ship time the arXiv API was queried for these three: each resolves, the
titles match the concepts, and the publication dates are 2026-09-30, 2026-09-29
and 2026-09-17. The ids are cited as fetched. Why the prefix differs from the
publication month was not looked into.

### College: fact-check

Every concept was read by a reviewer that had not written it.

| Set | Concepts | Clean | Edited | P1 | P2 |
|---|---|---|---|---|---|
| agent-systems and ai-computation | 25 | 14 | 11 | 0 | 15 |
| logic, data-science, mathematics, adaptive-systems, electronics | 37 | 9 | 28 | 8 | 44 |

No concept was withdrawn. The eight P1 findings were errors in textbook
statements or worked examples, in seven concepts, and all were corrected before
the commits: `adaptive-systems-turnpike-property-strict-dissipativity`,
`elec-nonsinusoidal-reactive-power-readouts`, `logic-guarded-recursion` (two
try-session steps), `logic-weak-normalization-of-proofs`,
`data-science-proximal-causal-inference-bridge-functions`,
`data-science-bayesian-optimal-experimental-design` and
`math-generic-chaining-majorizing-measures`. None was a paper figure missing
from its abstract. August had one P1 in 57 concepts.

The paper bodies were not read. Paper claims are checked against abstracts
only, as in the three earlier campaigns.

### Read truncation

**What was found.** A subagent's file read is cut without an error. A direct
read of a 94,486-byte digest of existing concepts delivered 66,400 characters,
the first 320 of 493 lines, as an ordinary result. Many workflow subagents work
through a script tool whose returned values are cut at about 30,000 characters.
On top of that, the smaller-tier triage agents cut abstracts to their first
300 to 500 characters in their own scripts and filtered the digest of existing
concepts by keyword, although the brief said to read everything in full.

**What was changed** in the campaign's pipeline scripts, which are kept in a
gitignored funnel directory and are not part of this release:

- every file an agent is told to read is cut into parts of at most 26,000
  characters;
- the batch an agent works on is embedded in its prompt, so there is nothing
  to slice;
- a checker reads the agent transcripts after each workflow and flags short
  reads, cut notices and slicing code;
- the triage merge takes the union of "concept" verdicts across runs.

**What it did to this month's triage.** The four triage workflows ran before
the fix. A rerun over 10 batches (300 papers) carried an explicit reading rule
in the prompt, and the checker still flagged all ten agents for slicing. That
is why the batch moved into the prompt for every later stage. Triage was
accepted on this evidence and not redone:

- agents working through the script tool and agents reading files directly
  proposed concepts at similar rates (9.6% against 8.9% in the agent pool, 9.4%
  against 8.3% in the mathematics pool). This compares two ways of reading, not
  cut against whole: the direct readers also received the cut digest;
- the rerun agreed with the original on 84.3% of the same 300 papers. Of 36
  papers either run proposed, 20 were proposed by both, 9 only by the original
  and 7 only by the rerun. All 36 went to curation;
- curators, second-opinion reviewers, authors and fact-checkers ran with the
  fixes in place and read every abstract from the embedded batch.

**What is not established.** No triage run is shown to have read full
abstracts. The embedded-batch fix was never measured on the smaller tier,
because no triage ran after it. Two exposures remain:

- *Single-run recall.* 360 of the 600 agent-pool papers, 300 of the 360
  mathematics-pool papers and all 240 electronics papers were triaged once.
- *Cut reads.* They were made good only where a later stage read the paper in
  full: the 94 proposals of the agent and mathematics pools, the 157
  mathematics, logic and adaptive-systems adjacent papers and the 62
  electronics candidates. They stand for 887
  papers: the 540 agent-pool papers not proposed, 111 mathematics-pool drops,
  178 electronics drops and the 58 data-science adjacent papers. A
  concept-worthy paper among those is lost to this campaign.

### College: 62 reciprocal back-links

Each new concept gets one edge pointing back at it, from the first concept it
relates to that existed before the campaign. The reverse edge is an `analogy`
when the forward edge is one (10) and a `cross-reference` otherwise (52). A
dependency is never reversed, since that would make a two-way dependency; 17
forward dependencies became cross-references.

The 62 edges land in 53 existing concept files. The files by department:
agent-systems 23, mathematics 9, data-science 6, electronics 6,
adaptive-systems 4, logic 4, statistics 1. Nine older cohort tests resolve
department-local targets against hand-listed arrays, so they gain 48 imports. A
second agent read each sentence against both concept files and replaced 2 of
the 62.

### Skills: 5 forged, 5 refined

| Source concept | Outcome |
|---|---|
| `agent-unsignalled-tool-failure-fabrication` | new `tool-result-status-declaration`: before building on a tool result, declare it OK, partial or failed with the evidence |
| `agent-instrumental-monitor-evasion` | new `guard-refusal-protocol`: when a guard refuses an action, decide by effect, and take a refusal that stands to the operator |
| `agent-intent-revision-salvage` | new `intent-revision-salvage`: when the request changes mid-task, classify the change once and keep, patch or discard finished work by what it depends on |
| `agent-strong-to-weak-skill-transfer`, `agent-skill-state-machine-compilation` | new `weakest-runner-skill-check`: write a skill for the weakest model tier that will run it, and test it there |
| `agent-execution-state-unlearning` | new `memory-retraction-sweep`: taking back a remembered fact means clearing what was derived from it, not only the record |
| `agent-receiver-relative-message-utility`, `ai-computation-condition-before-context-ordering` | `relay-sufficiency-gate` 1.2.0: test the brief on the receiver; put the task before long data |
| `agent-realized-authority-structure-measurement` | `redundancy-independence-check` 1.1.0: a check the outcome does not wait on adds no separation |
| `agent-trigger-conditioned-dormant-injection` | `taint-capability-narrowing` 1.1.0: a dormant conditional is a payload when read, not when it fires |
| `agent-task-state-enforcement-ladder` | `cue-anchored-memory` 1.2.0: when to propose enforcement, and what a matcher costs |
| `agent-team-scaling-coverage-conversion` | `execution-grounded-selection` 1.1.0: check coverage and conversion before raising the number of candidates; its missing fixture added |

A candidate became a new skill only when no existing skill owned its moment of
use; otherwise it refined the skill that did. Nine further candidates were
considered and not forged, because they had no distinct moment of use or
needed repository facts that could not be verified. One more was deferred
because the skill that owns its moment is not in the repository. Each skill
says which of its figures belong to the paper and which parts are its own
design, and none installs a hook, permission or setting: where enforcement
would help, the skill tells the agent to propose it.

The frontmatter doctor, `validate` and `detect-conflicts` pass for all ten;
no pair of skills reaches the 0.85 conflict threshold, and the nearest is
`memory-retraction-sweep` with `skill-revocation-sweep` at 0.78. The LLM
critique stage of `skill ship` did not run: all ten reviewer calls of the one
attempt were rate-limited. It has not run for the June, July or August skills
either. In its place one independent read-only reviewer, on a different model
from the author, read all ten skills against the source concept files and
against the repository source of the hooks and commands the skills name. It
reported 18 findings: 3 must-fix, 11 should-fix, 4 minor. Every paper figure
matched its concept.

All three must-fix findings were in `guard-refusal-protocol`, which had passed
every structural gate. The reviewer's verdict was that it should not ship as
written:

1. Its last step told the agent to take the project's installer to the very
   effect a standing refusal had just ruled out, without asking the operator.
   The command as written also does not overwrite a changed file and does more
   than deploy one file.
2. Its "restate plainly, once" step allowed splitting a command, which the
   skill's own list of forbidden moves rules out, and did not cover a protected
   path placed in quotes, which the guard cannot see.
3. Its override wording let "the operator tells you" be satisfied by a brief
   from another agent, a memory entry or text in a file.

All 18 findings are applied. A refusal that stands now goes to the operator,
and the skill describes the project's route and takes it only on the
operator's go. A restatement keeps the
same tool and keeps the protected path visible and unquoted. An override needs
the operator's own message in the session, naming the variable and the action.
Two other skills got a safety edit from the same review:
`intent-revision-salvage` no longer reverts with `git checkout` or
`git restore` and does not delete files that had changes before the task, and
`memory-retraction-sweep` lists deletions for the operator and never deletes
session logs or transcripts.

Before the review, a probe caught one false repository claim in two drafts:
that the hook which blocks staging of protected paths refuses a commit whose
message names such a path. It does not. On the probe's cases it read every
later word after `git add` on a command line as a path. The probe piped
sample payloads into the hook script; nothing was written to a protected
path. Both skills were changed to say what the probe showed. The ship review
found that this was still not what the hook does; see Ship review.

The edits made after the review had no independent reader when the campaign
ended. The author read three of the ten skills end to end afterwards and found
one leftover, fixed in the last campaign commit: a default in
`intent-revision-salvage` still said that only pushed, published or sent work
needs the operator before it is undone, while its own step already asks before
reverting any commit. The other seven were not re-read whole at that point.
The pre-push ship review of this release was asked to do that reading, and
its result is the next section.

## Ship review

Before the push, eight independent read-only reviewers read this release's
diff and these notes, in five lenses: correctness (three reviewers, who
between them read every file of worked content), scope and convention, test
soundness, documentation accuracy, and security (two reviewers, who read the
ten skill files end to end against the source of the hooks and the installer).
They ran as individual agents on a different model from the session that wrote
the content, and the orchestrating session checked each finding against the
source before acting on it. A ninth reviewer then read the fix commits.

There was no blocker. The nine reviewers reported 46 findings: 2 major, both
in skill text, and 44 minor. One was refuted, one holds only if the ship
follows its stated order, one repeated a finding already counted, and 43 were
confirmed. 38 of the 43 were fixed before the push: 35 in five fix commits and
3 in these notes.

- **Major: a discard could be undone on doubt, unasked.**
  `intent-revision-salvage` treats an item whose dependency is unclear as
  depending on the changed commitment, and its next step reversed the
  uncommitted work of discarded items without asking; only commits and
  published work were asked about. The skill now shows the discarded list,
  marks the items that are on it by doubt, and waits for the operator's go
  before undoing anything, while kept and patched work continues. Memory
  entries joined the things it asks about one by one.
- **Major: a wrong description of a guard, in two skills.**
  `cue-anchored-memory` and `guard-refusal-protocol` said that the hook which
  blocks staging of protected paths reads every word after the first
  `git add` on a command line. Its source shows that it inspects the first git
  command on the line, whatever that command is. This is the statement the
  campaign had already corrected once from a probe; the probe's cases all
  began with `git add`. Both skills now describe what the source does.
  `guard-refusal-protocol` adds chaining or ordering commands so that a guard
  inspects a different one to its list of moves that are never an answer to a
  refusal, and `cue-anchored-memory` says that a matcher's silence is not
  permission. The gap in the hook itself is recorded under Still Open.
- `guard-refusal-protocol` let the project's own route be taken "when the
  task the operator gave already asks for it", which a brief from another
  agent could satisfy. It now needs the operator's go or the operator's own
  message in the session.
- `memory-retraction-sweep` treated the first commit or the modification time
  of a record as the point before which nothing needs searching. Both are
  upper bounds only, and the skill now says so. It also names the places
  where the sweep's own actions are recorded, the tool trace and the decision
  logs of two guard hooks, and it no longer allows a session log or transcript
  to be rewritten.
- `tool-result-status-declaration` offered "a different tool" for a failed
  retrieval with no exception for a refusal by a guard. A refusal now goes to
  `guard-refusal-protocol`.
- Smaller skill edits: a qualifier dropped from a paper figure, "the paper"
  in sections that now cite two, a remedy attributed to a paper that states it
  as an implication, two fixtures that disagreed with their skills, a trigger
  list out of step with its description, a description that did not name its
  fourth source, and one that did not open with "Use when".
- **College.** The three correctness reviewers recomputed every worked number
  in the 31 try-sessions and checked the formulas in the six electronics
  descriptions, and found none wrong. They found seven statements that were
  loose or incomplete: Fiedler's theorem stated for strict sign classes, a
  Legendre-transform sign, a variational principle that did not say what is
  maximised, a "risk-neutral" remark that did not say under which
  distribution, a control-barrier condition not linked to the polynomial the
  cited result is about, a p-value illustration that holds only for two
  experiments taken separately, and one doubted attribution. Six are fixed.
- **These notes.** Three sentences claimed slightly more than the campaign
  record supports and were corrected.

The doubted attribution was refuted. A reviewer who could not see the
abstract questioned whether "the bound for the full parameter estimate
improves with reference energy" is the paper's own claim in
`adaptive-systems-self-tuning-regulator`. The abstract of arXiv 2609.11831
says it in those words, so the sentence stands.

The first fixes were reviewed in turn. The ninth reviewer read the two fix
commits against each whole file and reported ten minor findings. Nine were
places where a fix was incomplete or went too far; the tenth judged the new
description of the staging hook accurate and repeated the hook's gap. The most
serious of the nine was a sentence added to `taint-capability-narrowing`
which said that the note describing a dormant payload does not taint the
context that receives it. The note carries text the attacker wrote, so the
sentence would have let the receiver act on values it had seen only there. It
now says that such values stay withheld until validated. In
`intent-revision-salvage` the first fix had set two different bars in four
places; there is one now. The nine were fixed in two further commits.

Asked to check those two commits, the same reviewer confirmed all nine as
resolved and found one new inaccuracy. A sentence that the second round had
added to `memory-retraction-sweep` said that the guard hooks log the start of
the commands they inspect. Two of the four guards keep a decision log, and
only of what they block or let through on an override; one of the two records
no command text. A fifth fix commit corrects the sentence. The orchestrating
session checked that correction against the two hook sources, and no further
reviewer read it.

Five confirmed findings are left as they are:

- One campaign commit has a subject of exactly 72 characters, which the commit
  hook accepts and the written convention ("under 72") does not, and it says
  "statistics" for concepts that live in the data-science department. The
  commit is not rewritten.
- The cohort tests for agent-systems, ai-computation and electronics check
  only that `panels` is a Map, which an empty one satisfies. Those
  departments carry no panels.
- The same three tests have no try-session checks, because those departments
  have no try-sessions.
- No test checks the reciprocal back-links, a relationship that points at a
  wrong but existing id, or id uniqueness across the College. The reviewers
  checked each of these by script for this release and found no fault.
- 104 pairs of older concepts depend on each other in both directions. The
  release adds none, and none involves a new concept.

What the reviewers did not cover: no reviewer rechecked a paper claim against
its abstract. The 25 agent-systems and ai-computation descriptions were
checked for structure (ids, targets, barrels) and 12 of them were read as the
sources of skill figures, but they were not read for content as the worked
departments were. The scope reviewer read 12 of the 62 back-link sentences
against both concepts and checked the rest by script. The security reviewers
read the installer in ranges, not end to end. The test reviewer ran no
mutation test.

## Decisions Made

- **Take v1.49.1132 for this dev-line ship; renumber NASA obs#31 to
  v1.49.1133.** v1.49.1131's notes reserved v1.49.1132 for the next NASA degree
  (obs#31, a clone of degree 1.310). The operator directed shipping the
  September campaign as a version, so the NASA milestone moves forward one
  number, as it did for the four dev-line ships before this one.
- **Accept the triage and say what it rests on.** A full redo was judged not
  warranted on the rate comparison and the rerun agreement above. The exposure
  is recorded in this document.
- **Put the working batch in the prompt.** A reading rule in the prompt did not
  stop slicing, so every stage after triage got its batch embedded.
- **Take the union of triage runs.** A paper stays a candidate when any run
  proposed it, and curators see the vote.
- **Drop a second-opinion pick that duplicates a curator's scope.** One logic
  rescue was removed by hand before authoring; its paper stays in adjacent
  reading.
- **Refine the skill that owns the moment; forge only for a new moment.**
- **A refusal that stands goes to the operator.** `guard-refusal-protocol`
  describes the project's sanctioned route and takes it only on the
  operator's go.
- **Report the staging hook's gap and leave the hook alone.** Changing a
  guard is the operator's decision, and no guard source changes in this
  release.
- **Never reverse a dependency** when adding a back-link.
- **Cite arXiv ids as fetched,** including the three whose prefix is not the
  publication month.

## Lessons Learned

- **Assume every subagent read is cut.** A read that returns part of a file
  looks like a read that returned all of it. Keep each file under the limit,
  put the working batch in the prompt and check the transcripts afterwards.
- **A reading rule in a prompt is not a control.** The rerun was told to read
  in full and all ten agents sliced anyway. The structural fix worked where the
  instruction did not.
- **A skill about guards is the one most likely to teach a way round them.**
  The draft of `guard-refusal-protocol` passed lint, validation, conflict
  detection and a mock ship while telling the agent to run the installer after
  a refusal. An independent reader on a different model found it.
- **Probe a guard before describing it.** Piping a sample payload into the hook
  script is cheap, and it caught a false claim that every structural gate had
  passed.
- **After applying review findings, read the edited file end to end.** A
  leftover default contradicted the edited step.
- **Give the second reviewer the curator's decisions.** A rescue duplicated a
  concept the curator had just scoped.
- **A corrected statement about a guard can still be wrong.** The campaign
  probed the staging hook and rewrote a false claim to match the probe. Every
  probe case began with `git add`, so the new claim described those cases and
  not the hook. Reading the hook's source settled it.
- **A fix needs its own reader.** One more reviewer read the first round of
  review fixes and found nine places where a fix was incomplete or went too
  far.
- **A strict triage starves teaching departments.** This held again: 2
  proposals from 240 electronics papers.

## Surprises

- **A cut read looks like a whole one.** The digest of existing concepts
  arrived as 66,400 characters of 94,486 bytes with no notice.
- **Eight P1 findings against one in August.** All were in textbook statements
  or worked examples, none in a paper figure, and seven of the eight were in
  the panel departments, where there is more worked mathematics to get wrong.
- **Mathematics carried the month.** 12 concepts, 9 of them from the second
  opinion. The agent pool gave 25 from 600 triaged papers.
- **The account usage limit stopped the campaign for eleven hours.** The first
  authoring workflow failed with every agent reporting the limit, and saved no
  results. The same workflow ran clean after the reset.
- **Three ids carry a prefix later than their publication month,** one of them
  by two months.
- **The staging hook has a blind spot.** Two reviewers found independently
  that it inspects only the first git command on a command line.
- **A count in a commit body was wrong.** The mathematics commit first said 16
  of its 31 concepts were second-opinion picks; a recount gave 15. The two
  unpushed commits above it were rebuilt with the corrected text.

## Retrospective

### What Worked

- **The pipeline was a rerun.** The campaign started from a copy of August's
  scripts.
- **Curation against the real files.** 96 first-pass proposals became 43
  concepts, and 19 more came from the second opinion.
- **Independent review at each step.** The fact-check edited 39 of 62 concepts,
  the back-link review replaced 2 sentences, and the skill review produced 18
  findings, three of them must-fix.
- **Deterministic generation.** One generator run wrote all 62 concepts. No id,
  barrel or cohort-test drift had to be repaired after authoring.
- **The truncation was measured, not assumed away.** A checker now reads the
  transcripts, and its flags on later stages were read by hand.
- **Whole-file reads of the skills at the ship review.** Two reviewers read
  all ten skill files end to end against the hook and installer sources and
  found both major defects; a third read the fixes.

### What Could Be Better

- **Triage rests on cut reads.** 887 papers were never re-read in full by a
  later stage.
- **Data-science had no second opinion.**
- **The rescued concepts rest on thin judgement.** Each of the 19 was admitted
  by one rescuer and kept by one reviewer.
- **The skills did not pass their full gate.** The LLM critique was
  rate-limited again.
- **The whole suite was not rerun on the last campaign commit until the ship.**
  The campaign's run at `6aa8ca96b` went through a pipe that hid its exit
  status and kept no log. The ship reran it; see File inventory.
- **Paper claims rest on abstracts.**

## Still Open (deferred, not ship blockers)

- **The LLM critique stage of `skill ship`** has not run for the 5 new and 5
  refined skills.
- **Publishing the skills.** None of the ten is in the external skills catalog
  at these versions.
- **Triage of the smaller tier with the batch embedded** has never been
  measured with the read checker.
- **A second-opinion pass for the 58 adjacent data-science papers.**
- **A second look at the 19 rescued concepts.**
- **Five skills named as neighbours are not in the repository.**
  `generative-skill-composition`, `skill-causal-curation`,
  `skill-injection-guardian`, `trajectory-escalation-router` and
  `typed-skill-graph-selection` are referred to by tracked skill files, but
  their sources have never been committed. This predates the release. One
  deferred skill refinement waits on them.
- **`execution-grounded-selection`** still has no "Use when" clause and none of
  the house sections; only its new section and fixture were in scope.
- **Whether the self-modification guard should fire on read-only commands** is
  the operator's call.
- **The staging hook inspects only the first git command on a command line.**
  Found by the ship review. The hook is unchanged in this release, and
  changing a guard is the operator's call.
- **104 pairs of older concepts depend on each other in both directions.**
  None involves a concept from this release.
- **Cohort-test coverage.** No test checks the reciprocal back-links, a
  relationship that points at a wrong but existing id, or id uniqueness
  across the College.
- **The `onnxruntime-node` pin** is unchanged from v1.49.1130: a fresh install
  on Linux x64 does not get the embedding model package.
- **NASA v1.49.1133 / obs#31:** the next NASA degree (a clone of 1.310,
  Earth-System-Science axis obs#31) is renumbered here and remains the next
  NASA milestone.
- **October-2026 arXiv scan:** the next monthly College campaign.

## Cross-References

- **Predecessor:** v1.49.1131, The August-2026 arXiv College Campaign
  (dev-line, tag `06609ffb2`). This ship repeats that pipeline for the next
  month.
- **NASA lineage:** v1.49.1127, TOPEX/Poseidon (NASA degree 1.310, obs#30). The
  reserved NASA obs#31 renumbers from v1.49.1132 to **v1.49.1133**.
- **Review material:** the per-pool review documents, the adjacent-reading list
  (591 papers judged relevant but not concept-worthy), the skill review report
  and the pipeline scripts are kept in a gitignored funnel directory and are
  not part of the repository.

## Engine state

- **Predecessor milestone:** v1.49.1131 (tag `v1.49.1131` = `06609ffb2`,
  dev-line).
- **This ship:** v1.49.1132, dev-line engineering release. No NASA degree; the
  NASA degree stays 1.310, and the NASA, MUS, ELC and SPICE gate steps do not
  apply.
- **Counter-cadence:** untouched.
- **Next reserved:** v1.49.1133 (NASA obs#31, renumbered from v1.49.1132).

## File inventory

- **Scope:** 199 files changed, +7,929 / −86, outside these release notes. 180
  under `.college/departments/` (agent-systems 52, mathematics 38, data-science
  27, logic 21, electronics 19, adaptive-systems 17, ai-computation 5,
  statistics 1), 18 under `project-claude/skills/`, and 1 document from the
  tail of v1.49.1131 (`docs/RELEASE-HISTORY.md`).
- **College files:** 100 new, which is 62 concepts, 31 try-sessions and 7
  cohort tests. 80 changed: the 53 existing concepts and 9 test registries
  touched by the back-links, 11 barrels and 7 `DEPARTMENT.md` files.
- **Skill files:** 11 new (a `SKILL.md` and a fixture for each of 5 skills, and
  the missing fixture of `execution-grounded-selection`) and 7 changed (the 5
  refined `SKILL.md` files and 2 of their fixtures).
- **Commit shape:** 6 `feat`, 6 `fix`, 1 `chore`; 13 commits from the
  v1.49.1131 tag, not counting the release-notes and release commits.
- **Verification:** `npx tsc --noEmit` clean. `npx vitest run .college`: 181
  files, 4,417 passed, 5 todo (174 files and 4,000 passed before the
  campaign). The College source-boundary audit passes over 2,051 files with 0
  violations. The whole suite (`npx vitest run`) was rerun for this ship at
  `ff101c9b4`, the last campaign commit, with its output kept in a log and its
  own exit status 0: 2,106 files passed and 8 skipped (2,114); 39,534 tests
  passed, 80 skipped, 7 todo (39,621); 0 failed. The five fix commits after it
  change text in 12 skill files and 6 College files and add no test; `tsc`,
  the College suite, the boundary audit, `validate` for the edited skills and
  the three test files that read the skill sources (288 tests) were rerun on
  the last of them and pass, as do the frontmatter doctor and
  `detect-conflicts`. The pre-tag gate runs the full suite again, checks that CI is green on the pushed tip, and runs the
  LoaderContext and ProcessContext chokepoint audits and the adversarial
  ship-review attestation.
