---
title: "v1.49.1131 — The August-2026 arXiv College Campaign"
version: v1.49.1131
date: 2026-11-27
summary: >
  v1.49.1131 ships the August-2026 arXiv College campaign: 57 teaching concepts
  in seven departments, each grounded in a paper from the August-2026 arXiv
  scan and independently fact-checked against its abstract, plus 57 reciprocal
  back-links from existing concepts. It forges 5 skills from the new concepts
  and refines 5 existing skills. An independent review and a later check found
  and fixed four false statements about the repository in one of the new
  skills.
tags: [dev-line, college, arxiv, skills]
---

# v1.49.1131 — The August-2026 arXiv College Campaign

**Shipped:** 2026-11-27
**Branch:** dev → main
**Type:** dev-line engineering ship (not a NASA degree)

This release adds 57 College concepts drawn from the August-2026 arXiv month,
links them into the existing concept graph, and turns ten of them into skill
guidance: five new skills and five refinements.

## Summary

v1.49.1131 is a dev-line ship: 10 commits ahead of the v1.49.1130 tag
(`29c59cb78`), not counting the release-notes and release commits; 199 files
changed, +7,314 / −87 outside these release notes, with 177 of those files
under `.college/departments/`. Two of the 10 commits are the tail of the
previous release (its release-history refresh and a notes correction), six are
this campaign, and two are fixes from the ship review.

Its content is the August-2026 arXiv College campaign, run on 2026-11-27 with
the pipeline that produced v1.49.1130. The month was fetched and ranked,
triaged strictly, curated adversarially against the concepts already in the
College, authored, and fact-checked by reviewers who had not written the text.
The result is **57 new concepts in seven departments**. The total equals July's
by coincidence. The mix is different: the agent pool yielded 23 concepts from
600 triaged papers against July's 34, and logic went from 3 concepts to 10.

Two smaller pieces ship with it:

- 57 reciprocal back-links, one from an existing concept to each new one;
- 5 skills forged from the new concepts, and 5 existing skills refined to
  1.1.0.

No source code under `src/` changes in this release. Every changed file is
College content, a College test, a skill file or a release document.

## Mission Overview

The College is skill-creator's teaching layer: departments of concepts that map
research ideas onto a navigable structure. The `scan-arxiv` pipeline reads a
month of arXiv and funnels candidates toward concepts. v1.49.1129 did this for
June 2026 and v1.49.1130 for July; this release does it for August.

The funnel is strict by design. Triage defaults to drop. Curators are told to
refute each proposal and must open the source file of every near neighbour
before admitting one. Authoring agents return content only, and a deterministic
generator writes the concept files, try-sessions, barrels, cohort tests and
`DEPARTMENT.md` rows. An independent fact-check then reads every paper claim
against the abstract and every relationship sentence against the concept it
points at.

| Pool | Papers | Triaged | Proposed | After curation | Shipped |
|---|---|---|---|---|---|
| Agent and AI (13 categories) | 15,621 fetched, 11,229 after de-duplication | 600 | 52 | 23 | 22 in agent-systems and ai-computation, 1 in logic |
| Mathematics, statistics, logic, control (17 categories) | 6,219 | 360 | 29 | 14 kept + 13 on a second opinion | 27 |
| Electronics (7 categories) | 2,312 | 240 | 1 | 1 confirmed + 6 on a second opinion | 7 |

The second-opinion pass exists because a strict triage starves the teaching
departments: it proposed 1 concept from 240 electronics papers. A second
reviewer reread the papers the first pass had marked adjacent and admitted 19
of them (mathematics 6, logic 4, adaptive-systems 3, electronics 6). This pass
was budgeted from the start this time, and the fact-check was allowed to
withdraw any of the 19. It withdrew none.

## Key Features

### College: 57 concepts from August 2026

| Department | New | Form | Wings |
|---|---|---|---|
| agent-systems | 21 | description and relationships | Integration & Evaluation 6, Security & Governance 6, Skill Design 5, Multi-Agent Orchestration 2, Agent Memory 1, Agentic Code Generation 1 |
| ai-computation | 1 | description and relationships | Retrieval-Augmented Generation |
| logic | 10 | three panels and a try-session | Formal Logic 6, Applied Logic 3, Arguments & Reasoning 1 |
| data-science | 7 | three panels and a try-session | Statistical Inference |
| mathematics | 7 | three panels and a try-session | Algebra 2, Calculus 2, Geometry 2, Complex Analysis 1 |
| adaptive-systems | 4 | three panels and a try-session | Control-Theoretic Roots 3, Biological Roots 1 |
| electronics | 7 | description and relationships, teaching voice | frequency-response 2, data-conversion 2, test-measurement 1, power 1, radiation-hardening 1 |

The 28 concepts in the panel departments carry a Python panel, a C++ panel and
a third: Unison in logic and data-science (17 concepts), Lisp in mathematics
and adaptive-systems (11). Each has a try-session whose worked examples were
recomputed during the fact-check.

One concept is rated T1, `logic-ltl-finite-infinite-trace-semantics` (arXiv
2608.23096 and 2608.02454): what a finite prefix settles about a temporal
property of infinite traces, covering definitive prefixes, three-valued
verdicts, safety, liveness and monitorability. The other 56 are T2.

The concept ids, by department:

- **agent-systems (21):** `agent-memory-authority-collapse`,
  `agent-strategy-lock-in`, `agent-intra-skill-shapley-valuation`,
  `agent-correlated-failure-reliability-composition`,
  `agent-judge-panel-role-allocation`, `agent-trace-corpus-behavior-automaton`,
  `agent-geometric-horizon-reliability-decay`, `agent-canary-tool-probes`,
  `agent-incentive-compatible-task-market`, `agent-model-handoff-tax`,
  `agent-behavioral-skill-reconstruction`,
  `agent-skill-resource-amplification-attack`,
  `agent-taint-triggered-capability-confinement`,
  `agent-action-channel-model-identity-audit`,
  `agent-harness-instruction-privilege-escalation`,
  `agent-revoked-skill-resurrection`,
  `agent-coverage-constrained-skill-factoring`, `agent-silent-skill-staleness`,
  `agent-skill-lineage-contamination`,
  `agent-skill-selection-credit-starvation`,
  `agent-instruction-file-catastrophic-remembering`.
- **ai-computation (1):** `ai-computation-self-authored-retrieval-collapse`.
- **logic (10):** `logic-stochastic-workflow-substitution-equivalence`,
  `logic-ltl-finite-infinite-trace-semantics`,
  `logic-probabilistic-circuits-tractable-inference`,
  `logic-decidable-first-order-fragments`,
  `logic-evidential-argumentation-labelling-semantics`,
  `logic-local-verification-cohomological-obstruction`,
  `logic-selection-function-conditionals`,
  `logic-nonstandard-models-hoare-logic`, `logic-pessimistic-meta-induction`,
  `logic-intuitionistic-modal-logic`.
- **data-science (7):** `data-science-causal-estimands-unstructured-data`,
  `data-science-piecewise-deterministic-markov-samplers`,
  `data-science-causal-variance-decomposition`,
  `data-science-probabilities-of-causation-bounds`,
  `data-science-bipartite-graphical-causal-models`,
  `data-science-debiased-inference-multiple-measurements`,
  `data-science-plasmode-benchmark-validity-limits`.
- **mathematics (7):** `math-complex-step-harmonic-reconstruction`,
  `math-sylvester-product-spectrum-reduction`,
  `math-bernstein-functions-hausdorff-sequences`,
  `math-gromov-wasserstein-submetry-chain`, `math-discrete-convex-analysis`,
  `math-equivariant-hopf-wave-selection`,
  `math-metric-dimension-entropy-bound`.
- **adaptive-systems (4):** `adaptive-systems-recurrent-lyapunov-functions`,
  `adaptive-systems-consistent-model-chasing`,
  `adaptive-systems-infinitesimal-period-homeostasis`,
  `adaptive-systems-extremum-seeking-control`.
- **electronics (7):** `elec-bode-fano-matching-bound`,
  `elec-predictive-quantization-residual-saturation`,
  `elec-mixer-first-receiver-frequency-translation`,
  `elec-port-extension-de-embedding`, `elec-ring-down-logarithmic-adc`,
  `elec-crowbar-latchup-protection`,
  `elec-triple-modular-redundancy-granularity`.

Six concepts cite two papers each, because curation merged same-idea proposals
into one concept. Each department gains a cohort test that pins the exact ids
of the concepts it covers; the seven hold 384 tests.

### College: fact-check

Every concept was read by a reviewer that had not written it.

| Set | Concepts | Clean | Edited | P1 | P2 | P3 |
|---|---|---|---|---|---|---|
| agent-systems and ai-computation | 22 | 11 | 11 | 0 | 16 | 0 |
| logic, data-science, mathematics, adaptive-systems, electronics | 35 | 9 | 26 | 1 | 39 | 8 |

No concept was withdrawn. The single P1 was a wrong conclusion in the
try-session of `adaptive-systems-infinitesimal-period-homeostasis`, corrected
before the commit. In the first set the findings were sentences that
generalised beyond the abstract or mischaracterised a neighbouring concept;
none was a paper figure missing from its abstract. After generation every
relationship target resolves, no pair of concepts depends on each other in both
directions, and each concept has 3 or 4 relationships.

The paper bodies were not read. Paper claims are checked against abstracts
only, as in the two earlier campaigns.

### College: 57 reciprocal back-links

Each new concept gets one edge pointing back at it, from the first existing
concept it relates to. The reverse edge is an `analogy` when the forward edge
is one (11) and a `cross-reference` otherwise (46). A dependency is never
reversed, since that would make a two-way dependency.

The 57 edges land in 55 existing concept files, two of which receive two. The
files by department: agent-systems 19, mathematics 9, logic 8, data-science 7,
electronics 7, adaptive-systems 3, ai-computation 2. Twelve older cohort tests
resolve department-local targets against hand-listed arrays, so they gain 46
imports. A second agent read each sentence against both concept files and
replaced 4 of the 57.

### Skills: 5 forged, 5 refined

| Source concept | Outcome |
|---|---|
| `agent-revoked-skill-resurrection` | new `skill-revocation-sweep`: retiring a skill clears every place that carries it, and is tested by whether the behaviour can be rebuilt |
| `agent-memory-authority-collapse` | new `memory-authority-label`: a memory records who said it, what kind of statement it was and its scope, and a remembered approval is not a fresh one |
| `agent-correlated-failure-reliability-composition` | new `redundancy-independence-check`: checkers that share a model, brief and evidence count as one vote |
| `agent-silent-skill-staleness` | new `skill-staleness-check`: an upstream release triggers a review of the skills that describe it |
| `agent-taint-triggered-capability-confinement` | new `taint-capability-narrowing`: after reading third-party content, withhold the actions that content could steer |
| `agent-coverage-constrained-skill-factoring` | `operational-anchor-preservation` 1.1.0: shorten by factoring, with a coverage check |
| `agent-instruction-file-catastrophic-remembering` | `cue-anchored-memory` 1.1.0: prune an always-loaded file by recorded reason, as a proposal |
| `agent-harness-instruction-privilege-escalation` | `relay-sufficiency-gate` 1.1.0: untrusted content enters a brief as a path or as fenced data |
| `agent-skill-resource-amplification-attack` | `skill-coload-plan-diff` 1.1.0: a separate flag for cost detours |
| `agent-skill-lineage-contamination` | `trace-to-skill-inducer` 1.1.0: a lineage record with every induced spec |

A candidate became a new skill only when no existing skill owned its moment of
use; otherwise it refined the skill that did. Each skill says which of its
figures belong to the paper and which parts are its own design, and none
installs a hook, permission or setting: where enforcement would help, the skill
tells the agent to propose it.

The frontmatter doctor, `validate` and `detect-conflicts` pass for all ten. The
LLM critique stage of `skill ship` did not run: both attempts were rate-limited
on every reviewer call. In its place one independent read-only reviewer read
all ten skills against the source concept files and against the repository
source of every command the skills name. It reported 34 findings: 3 must-fix,
20 should-fix, 11 minor. Every paper figure matched its concept. The faults
were dropped qualifiers and wrong statements about this repository.

All three must-fix findings were in `skill-revocation-sweep`, which had passed
every structural gate:

1. Its retire command defaults to user scope, so run from the repository it
   needed `--project`.
2. It said the normal install replaces every copy of a skill. The installer
   does not overwrite a differing file without `--force` and never removes a
   directory left under an old name.
3. The retire command moves a skill aside and never deletes it, so a removal
   for cause ended with a complete copy one `restore` away, in a place the
   skill did not list.

A fourth defect of the same kind was found after the review, in a command the
reviewer had listed as not checked. The skill verified a removal with
`skill-creator list`. That command printed 37 project skills while 61 were
installed, so a skill that is installed and loading can be absent from its
output and the check passed without testing anything. The step now looks at the
installed directories.

33 of the 34 findings are applied. The one that is not concerns
`skill-causal-curation`, whose source is not in the repository. One finding was
adapted against the reviewer's stricter default: in `trace-to-skill-inducer`, a
session whose lineage is unknown sends the spec to the operator instead of
being excluded, because session-retro logs carry no skill field and exclusion
would have left the skill with almost no evidence to read.

## Ship review

Before the push, five independent read-only reviewers read this release's diff
and these notes, one lens each: correctness, scope and convention, test
soundness, documentation accuracy, and security. They ran as individual agents,
and the orchestrating session checked each finding against the source before
acting on it. The correctness and scope lenses were clean. There was no
blocker. Seven findings were confirmed, one of them major, and five were fixed
before the push:

- **Major: a wrong default.** `trace-to-skill-inducer` and these notes said
  that recording the skills used in a session is off by default. The schema
  default is on and the installer writes it on; only a configuration written
  while the key was opt-in carries an explicit `false`. The skill now says so
  and names the command that reports such a configuration. The decision to send
  unknown lineage to the operator stands, on a different ground: session-retro
  logs carry no skill field.
- `skill-staleness-check` and `skill-revocation-sweep` told the agent to
  redeploy an edited skill with the installer's `--force` flag and no approval
  step. Both now redeploy once the operator has accepted the edit.
- `skill-revocation-sweep` built shell commands from a skill name without
  checking it. A name now goes into a command only when it matches the
  validator's pattern for a skill name.
- The cohort tests in agent-systems, ai-computation and electronics did not pin
  concept ids, so an id changed to another valid one stayed green. All seven
  cohort tests now pin the exact id list. The new test was checked by changing
  one concept id and watching it fail.
- These notes gave per-department back-link counts that were counts of files,
  not of edges. The list is now labelled.

Two confirmed findings are left as they are:

- The cohort tests check that a relationship target resolves only when the
  target carries the department's own prefix, so a target with a wrong prefix
  is not checked. Two reviewers resolved the targets in the release across
  departments. In the new concepts the only targets that name no concept are
  two links that name a skill, an existing convention the tests accept.
- The cohort size is asserted against a list in the same test file. The
  reviewer judged that it needs no change.

Three reviewers also pointed at the five skill directories that tracked files
name and the repository does not contain. That is recorded under Still Open.

The reviewers sampled; they did not read every file. The correctness lens
recomputed the worked numbers in most of the 28 try-sessions (it names 7 it did
not reach) and three electronics formulas, and checked the other 27
descriptions structurally. No reviewer rechecked a paper claim against its
abstract, and two listed parts of the skills they had only searched, not read.

## Decisions Made

- **Take v1.49.1131 for this dev-line ship; renumber NASA obs#31 to
  v1.49.1132.** v1.49.1130's notes reserved v1.49.1131 for the next NASA degree
  (obs#31, a clone of degree 1.310). The operator directed shipping the August
  campaign as a version, so the NASA milestone moves forward one number, as it
  did for the three dev-line ships before this one.
- **Budget the second opinion up front.** July discovered after triage that the
  teaching departments had been starved. August planned the rescue pass from
  the start and let the fact-check withdraw its picks.
- **One generator run over all 57 specifications,** so no relationship to a
  concept written earlier in the same campaign is dropped.
- **Refine the skill that owns the moment; forge only for a new moment.** Five
  candidates became refinements for that reason. Three more were deferred
  because the skill that owns their moment is not in the repository.
- **Unknown lineage goes to the operator.** The reviewer proposed excluding
  sessions with no lineage record. Session-retro logs carry no skill field, so
  that would exclude most of the evidence the skill reads.
- **Never reverse a dependency** when adding a back-link.

## Lessons Learned

- **A skill can pass every structural gate and still state false facts about
  the repository.** Frontmatter lint, schema validation, conflict detection and
  a mock ship all passed a skill with four of them. A reviewer who is pointed
  at the source of each command the skill names found three; running the fourth
  command found the last.
- **Read a reviewer's "not checked" list as work still owed.** The fourth
  defect sat in exactly that list.
- **Read a default from the schema.** A skill and the first draft of these
  notes said that recording the skills used in a session is off by default. It
  has been on by default since the key stopped being opt-in. The ship review
  found it.
- **Back-links need the registries.** Older cohort tests resolve
  department-local targets against hand-listed arrays. A trial without
  extending them failed 18 tests in 9 files and was reverted before the real
  run.
- **Tell an author when a curator re-scoped a proposal.** Otherwise the author
  writes the first-pass idea under the new id.
- **Fix a post-review lint overflow in the specification, not in the generated
  file,** so that a rerun keeps the fix.
- **A strict triage starves teaching departments.** This held again: 1 proposal
  from 240 electronics papers.

## Surprises

- **The agent pool is thinning.** 23 concepts from 600 triaged papers, against
  34 in July. Logic, statistics and control carried the month.
- **A list command that under-reports.** `skill-creator list` showed 37 of 61
  installed project skills. Its index was built in June, and none of the skills
  installed in July or August appear in it.
- **Five concepts cite arXiv ids numbered 2609** (`2609.00052`, `2609.00484`,
  `2609.01660`, `2609.22116`, `2609.26186`) although the fetched records give
  August publication dates. The ids are cited as fetched.
- **The self-modification guard refused four shell commands** during the local
  redeploy of the skills. Each named an installed-skill path and carried an
  output redirect; one was a read-only comparison. Nothing was written by them
  and the guard's override was not used.
- **The whole suite passed on its first run,** with no rerun.

## Retrospective

### What Worked

- **The pipeline was a rerun.** The steps between agent workflows that lived in
  session memory in July are now scripts, so the campaign needed no rebuilding.
- **Curation against the real files.** 82 first-pass proposals became 38
  concepts, and 19 more came from the second opinion.
- **Independent review at each step.** The fact-check edited 37 of 57 concepts,
  the back-link review replaced 4 sentences, and the skill review produced 34
  findings.
- **Deterministic generation.** No id, barrel or cohort-test drift had to be
  repaired after authoring.

### What Could Be Better

- **The rescued concepts rest on thin judgement.** Each of the 19 was admitted
  by one rescuer and kept by one reviewer. July's rescues were read again
  afterwards; August's have not been.
- **The skills did not pass their full gate.** The LLM critique was
  rate-limited again, as it was in July.
- **A false verification step nearly shipped.** The list-command check survived
  the review and was caught only by a last look at what the reviewer had not
  checked.
- **Paper claims rest on abstracts.**

## Still Open (deferred, not ship blockers)

- **The LLM critique stage of `skill ship`** has not run for the 5 new and 5
  refined skills.
- **Publishing the skills.** None of the ten is in the external skills catalog
  at these versions.
- **A second look at the 19 rescued concepts.**
- **Five skills named as neighbours are not in the repository.**
  `generative-skill-composition`, `skill-causal-curation`,
  `skill-injection-guardian`, `trajectory-escalation-router` and
  `typed-skill-graph-selection` are referred to by tracked skill files, but
  their sources have never been committed. This predates the release. It blocks
  one review finding and three skill refinements that belong in those files.
- **`skill-creator list` omits installed skills.** Not fixed here.
- **Lineage for `trace-to-skill-inducer` is thin.** A session record lists the
  skills invoked in that session, and the setting that fills it is on by
  default, but session-retro logs carry no skill field, so most existing
  evidence has unknown lineage.
- **Whether the self-modification guard should fire on read-only commands** is
  the operator's call.
- **The `onnxruntime-node` pin** is unchanged from v1.49.1130: a fresh install
  on Linux x64 does not get the embedding model package.
- **NASA v1.49.1132 / obs#31:** the next NASA degree (a clone of 1.310,
  Earth-System-Science axis obs#31) is renumbered here and remains the next
  NASA milestone.
- **September-2026 arXiv scan:** the next monthly College campaign.

## Cross-References

- **Predecessor:** v1.49.1130, The July-2026 arXiv College Campaign (dev-line,
  tag `29c59cb78`). This ship repeats that pipeline for the next month.
- **NASA lineage:** v1.49.1127, TOPEX/Poseidon (NASA degree 1.310, obs#30). The
  reserved NASA obs#31 renumbers from v1.49.1131 to **v1.49.1132**.
- **Review material:** the per-pool review documents, the adjacent-reading list
  (528 papers judged relevant but not concept-worthy), the skill review report
  and the pipeline scripts are kept in a gitignored funnel directory and are
  not part of the repository.

## Engine state

- **Predecessor milestone:** v1.49.1130 (tag `v1.49.1130` = `29c59cb78`,
  dev-line).
- **This ship:** v1.49.1131, dev-line engineering release. No NASA degree; the
  NASA degree stays 1.310, and the NASA, MUS, ELC and SPICE gate steps do not
  apply.
- **Counter-cadence:** untouched.
- **Next reserved:** v1.49.1132 (NASA obs#31, renumbered from v1.49.1131).

## File inventory

- **Scope:** 199 files changed, +7,314 / −87, outside these release notes. 177
  under `.college/departments/` (agent-systems 46, logic 33, mathematics 28,
  data-science 26, electronics 21, adaptive-systems 17, ai-computation 6), 20
  under `project-claude/skills/`, and 2 documents from the tail of v1.49.1130
  (`docs/RELEASE-HISTORY.md` and that release's notes).
- **College files:** 92 new, which is 57 concepts, 28 try-sessions and 7 cohort
  tests. 85 changed: the 55 existing concepts and 12 test registries touched by
  the back-links, 11 barrels and 7 `DEPARTMENT.md` files.
- **Skill files:** 10 new (a `SKILL.md` and a fixture for each of 5 skills) and
  10 changed (the same pair for each of the 5 refined skills).
- **Commit shape:** 5 `feat`, 2 `fix`, 1 `test`, 1 `chore`, 1 `docs`; 10
  commits from the v1.49.1130 tag, not counting the release-notes and release
  commits.
- **Verification:** `npx tsc --noEmit` clean. `npx vitest run .college`: 174
  files, 4,000 passed, 5 todo (167 files and 3,616 passed before the campaign).
  The College source-boundary audit passes over 1,951 files with 0 violations.
  The whole suite (`npx vitest run`) at `69b43b2b0`: 2,099 files passed and 8
  skipped (2,107); 39,090 tests passed, 80 skipped, 7 todo (39,177); 0 failed.
  The three code commits after it change three skill markdown files and add one
  test to each of the seven cohort tests (7 tests); `tsc`, the College suite,
  the skill gates and the five test files that read the skill sources (271
  tests) were rerun on the last of them. The pre-tag gate runs the full suite
  again, checks that CI is green on the pushed tip, and runs the LoaderContext
  and ProcessContext chokepoint audits and the adversarial ship-review
  attestation.