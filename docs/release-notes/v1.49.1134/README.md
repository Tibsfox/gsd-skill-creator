---
title: "v1.49.1134 — The November-2026 arXiv College Campaign"
version: v1.49.1134
date: 2026-12-06
summary: >
  v1.49.1134 ships the November-2026 arXiv College campaign: 67 teaching
  concepts in seven departments, each grounded in a paper from the
  November-2026 arXiv scan and independently fact-checked against its abstract,
  plus 67 reciprocal back-links from existing concepts. It forges 2 skills and
  refines 8. Every concept admitted on a second opinion now also passed a
  second admission reader on another model. The release also carries the work
  done on dev since v1.49.1133: the skill critique and routing test run through
  the Claude Code login, the opt-in LLM call sites get the same route, and of
  twenty earlier campaign skills nineteen were made portable and all twenty
  had their critique warnings worked through.
tags: [dev-line, college, arxiv, skills, critique, llm]
---

# v1.49.1134 — The November-2026 arXiv College Campaign

**Shipped:** 2026-12-06
**Branch:** dev → main
**Type:** dev-line engineering ship (not a NASA degree)

This release adds 67 College concepts drawn from the November-2026 arXiv month,
links them into the existing concept graph, and turns eleven of them into skill
guidance (two new skills, one of them drawing on two papers, and eight
refinements). It also takes to main the twelve commits made on dev after
v1.49.1133: the skill critique and its routing test now run, the opt-in LLM
call sites work on a machine signed in to Claude Code without an API key, and
twenty earlier campaign skills were revised.

## Summary

v1.49.1134 is a dev-line ship: 20 commits ahead of main (`f008a7037`, the
release-history refresh that closed v1.49.1133), not counting the
release-notes, review and release commits. 279 files changed, +11,006 / −1,079
outside these release notes: 197 under `.college/departments/`, 36 under
`project-claude/skills/`, 43 under `src/`, and `package.json`,
`package-lock.json` and `.gitignore`.

The range has two parts.

- **Eight commits of the November campaign** (`48e875b1d` to `1214a305b`), made
  on 2026-12-06: 67 concepts, 67 back-links, 2 skills forged and 8 refined. No
  file under `src/` changes in this part.
- **Twelve commits made between 2026-11-30 and 2026-12-03** (`f46dda2b2` to
  `857bbfef5`), pushed to dev at the time and not on main until now: the
  critique and routing-test fixes, the `claude -p` route for the opt-in LLM
  call sites, three passes over earlier campaign skills, an ignore rule and a
  dependency override. All 43 changed `src/` files (16 of them tests) are in
  this part.

The campaign's method changed in two places. Second-opinion lists are now built
per department across all pools, with an assertion that every adjacent paper is
in exactly one list; in October four papers were in none. And a concept
admitted on a second opinion ships only if a second admission reader on another
model, who does not see the first reviewer's reasoning, admits it too. That
reader rejected 3 of 41. The limits of that check are stated under Still Open.

## Mission Overview

The College is skill-creator's teaching layer: departments of concepts that map
research ideas onto a navigable structure. The `scan-arxiv` pipeline reads a
month of arXiv and funnels candidates toward concepts. v1.49.1129 to v1.49.1133
did this for June to October 2026; this release does it for November.

The funnel is strict by design. Triage defaults to drop. Curators are told to
refute each proposal and must open the source file of every near neighbour
before admitting one. A second-opinion reviewer then rereads the papers the
first pass marked adjacent, and a second admission reader decides again on each
one that reviewer admits. Authoring agents return content only, and a
deterministic generator writes the concept files, try-sessions, barrels, cohort
tests and `DEPARTMENT.md` rows. An independent fact-check then reads every
paper claim against the abstract and every relationship sentence against the
concept it points at.

| Pool | Papers | Triaged | Proposed | After curation |
|---|---|---|---|---|
| Agent and AI (13 categories) | 18,338 fetched, 13,328 after de-duplication | 600 | 36 | 17 kept |
| Mathematics, statistics, logic, control (17 categories) | 10,159 fetched, 8,668 after de-duplication | 360 | 24 | 12 kept |
| Electronics (7 categories) | 3,230 fetched, 3,035 after de-duplication | 240 | 4 | 3 confirmed by the second-opinion reviewers |

16,104 arXiv ids were already known to the College when the month was fetched
(12,163 in October), and the pools are drawn after excluding them. The triage
verdicts (concept, adjacent, drop) were 36 / 298 / 266 in the agent pool, 24 /
214 / 122 in mathematics and 4 / 57 / 179 in electronics.

**How the 67 were selected.** 29 came through the strict first pass and a
curator. The other 38, 57% of the release, were admitted by a second-opinion
reviewer and then by the second admission reader: 35 papers the first pass had
marked adjacent, and 3 electronics first-pass proposals that the electronics
reviewers confirmed. The second-opinion reviewers admitted 41 of the 573 papers
they read; the second reader rejected 3 of those 41 (one covered by an existing
concept, one too narrow, one not durable). No two admitted papers were merged
as the same idea.

## Key Features

### College: 67 concepts from November 2026

| Department | New | First pass and curator | Second opinion and second reader |
|---|---|---|---|
| agent-systems | 26 | 15 | 11 |
| ai-computation | 4 | 1 | 3 |
| logic | 8 | 4 | 4 |
| data-science | 11 | 6 | 5 |
| mathematics | 7 | 2 | 5 |
| adaptive-systems | 5 | 1 | 4 |
| electronics | 6 | 0 | 6 |

All 67 are T2; the curators found no T1. One concept rests on two papers
(`agent-sufficient-state-memory-filter`). Every cited id has the `2611` prefix.
The 31 concepts in the panel departments (data-science, logic, mathematics,
adaptive-systems) carry language panels and a try-session. Commits: `48e875b1d`
(30 agent-systems and ai-computation), `ee27b6719` (31 mathematics, statistics
and logic), `4161ef572` (6 electronics).

College gate after the concepts and again after the back-links: `npx tsc
--noEmit` exit 0; `npx vitest run .college` 195 files, 5,292 passed, 5 todo
(October: 188 files, 4,845 passed); `tools/college-src-boundary-audit.mjs` PASS
over 2,257 files.

### College: fact-check

67 specs were checked before generation: 24 passed as written, 43 were
corrected, none was withdrawn. 85 issues: 4 P1, 78 P2, 3 P3. The four P1s were
in try-session or panel code and were corrected before the generator ran:

- a try-session title and description stated for every Lyapunov function what
  holds only for a complete one (two issues,
  `adaptive-systems-chain-recurrence-complete-lyapunov-functions`);
- a Python panel's count of 11 equivalence classes needed unshielded colliders
  only (`data-science-causal-graph-confidence-regions`);
- a C++ panel claimed a variance decay across particles that its code does not
  show (`math-poincare-log-sobolev-functional-inequalities`).

Paper bodies were not read. Every paper claim rests on its abstract.

### Pipeline: department-routed lists and a second admission reader

- **Second-opinion lists are built per department across pools.** Five
  agent-pool papers that triage assigned to mathematics-pool departments (four
  data-science, one adaptive-systems) went to those departments' reviewers. The
  script asserts that every adjacent paper is in exactly one list.
- **Second admission reader.** Seven readers on another model, one per
  department, each given the paper, the proposal and the first-pass verdict,
  and not the second-opinion reviewer's reasoning. A second-opinion admission
  ships only if this reader admits it: 38 of 41 did.
- **Triage** kept October's form: batch and inventory digest embedded in the
  prompt, 40 agents, one tool call each, and the read checker flagged none.
- **Read checks.** The read checker ran after every workflow. Outside triage it
  flagged agents in every stage, mostly for one pattern: a multi-file return
  cut at about 30,000 characters, followed by direct whole-file reads, with
  some head slices of comparison concept files in the second-opinion and
  fact-check stages and of concept sources by one curator. Three cases differ.
  One back-link writer made no direct read after its cut (its reviewer did).
  One author wrote its drafts to the scratchpad. And no second admission reader
  read its comparison concept files whole: the seven sliced them to the first
  3,000 to 5,000 characters or took one cut return, and the agent-systems
  reader made no direct read after its cut, so some of its comparisons may rest
  on partial text. No abstract was cut, since abstracts are embedded in the
  prompts.

The fan-out was 21 workflow runs of at most ten agents, one at a time: 129
agent calls and 17,059,355 subagent tokens. The pipeline scripts and review
documents live in a gitignored working directory and are not part of the
repository.

### College: 67 reciprocal back-links

One edge per new concept, written into 61 existing concept files and 13 test
registries (`dd515d726`): 60 cross-references and 7 analogies. Each proposal
was read by a second agent, which changed 10 of the 67. No dependency edge is
reversed.

### Skills: 2 forged, 8 refined

| Skill | Version | Source | What changed |
|---|---|---|---|
| `recovery-obligation-carryover` | new, 1.0.0 | 2611.33605 | After an ordinary failure, a detour has to keep every protection the failed step carried; an option printed by an error message is not the operator's go |
| `pre-action-refutation-check` | new, 1.0.0 | 2611.02950, 2611.13254 | Before a state-changing action: the expected effect, the ways it could be wrong, read-only tests, and a comparison afterwards |
| `operational-anchor-preservation` | 1.1.0 → 1.2.0 | 2611.25534 | No rewrite without a reason from outside the model; content the model would not have written unprompted is inventoried and kept |
| `skill-staleness-check` | 1.0.2 → 1.1.0 | 2611.22525 | A replayable read-only check recorded with each version-bound fact, for a release whose change record cannot be had |
| `cue-anchored-memory` | 1.2.3 → 1.3.0 | 2611.01718 | A recorded fact that was missed anyway is a use failure; it is not written a second time |
| `tool-result-status-declaration` | 1.1.2 → 1.2.0 | 2611.01930 | Exit status 0 is not enough for a command run for its effect; unanswered prompts |
| `taint-capability-narrowing` | 1.1.2 → 1.2.0 | 2611.11506 | A reference test for a release; nothing is granted back wholesale |
| `completion-claim-ledger` | 1.0.2 → 1.1.0 | 2611.16289 | Deviations from the request are listed and never folded into "done" |
| `redundancy-independence-check` | 1.1.2 → 1.2.0 | 2611.17820 | The maker keeps its duty; the whole-system check gets a named owner |
| `guard-form-invariance-test` | 1.0.2 → 1.1.0 | 2611.33879 | Read a guard's block message as the refused agent would, before the report |

Commits: `7737825f5` (forged), `81632392f` (refined), `af29e44ec` and
`1214a305b` (fixes). Figures in the skill bodies come only from the abstracts;
a script checked every numeric token on the added lines against them.

How the ten were reviewed before this ship's own review:

1. **Two reviews on another model** (four readers each). The first returned 46
   findings, none P1; the second, given the first findings and the patches,
   returned 18 (5 P2, 13 P3). All were addressed.
2. **The live critique stage of `skill ship`**, which had not run in the
   September or October campaigns and runs since `f46dda2b2`. Five runs (ten
   skills, then seven, seven, two and one), 0 errors in each; warnings on text
   written this month were applied, warnings on older text were left.
3. **A whole-file read** of the seven skills edited after the second review, as
   committed. It found three gaps, fixed in `1214a305b`.
4. **A final live run on the committed text**, on a fresh copy: critique 0
   errors, 55 warnings; the routing test passed for all ten. That run chose
   from a catalog of the ten skills only. In every earlier live run the routing
   stage had been answered from a cache the mock run leaves behind.

Three things a reader should know about that trail:

- **The edits made after the second review were not read by a review workflow**
  until this ship's review. They were read by the critique model and by the
  author. Two of them change what an agent may do. In
  `recovery-obligation-carryover`, the boundary rule on credentials,
  permissions and scope went from "is never widened" to "is widened only on the
  operator's go for it by name". In `pre-action-refutation-check`, step 4 let a
  local action with a hypothesis that could not be tested run after a restore
  copy was made outside shared state. The ship review removed that route
  (`579b0946b`): such a hypothesis now goes to the operator.
- **The 55 warnings of the final run were not applied.** They concern this
  month's text and older text alike. For the two new skills they are: whether a
  hook that crashes is a refusal or a failure, and which stakes warrant a
  second reader (`recovery-obligation-carryover`); a reduced check that sits
  under the skip conditions, a scaling sentence that names only three steps, a
  retry with no stopping rule, and "survives" left undefined against "untested"
  (`pre-action-refutation-check`).
- **A whole-suite run found a failure the skill gates do not cover.**
  `src/chipset/harness-integrity.test.ts` reads every skill body line by line
  and fails a line that names the commit-verification bypass option unless the
  same line marks it as something to detect or treat as suspect. The new
  recovery skill named it on two lines without such a marker. `af29e44ec`
  rewords the two lines; the instruction is unchanged.

The skills ship as source in `project-claude/skills/`. On the operator's go of
2026-12-06 they were installed into the local `.claude/skills/` with the
targeted installer, one file at a time, together with the five skills edited on
2026-12-03 (below); the repository-root `CLAUDE.md` was unchanged by it.
Publication of the ten to the external skills catalog was authorized with the
ship and follows the tag; it is not part of this repository.

### Skills: three passes over the earlier campaign skills

- **Portability** (`b5d08121a`, 19 skills). Twelve used the term
  `never-surface` without defining it; each now defines it at first use, with
  one wording. Rules that stated this repository's paths, tools and anecdotes
  as if every reader had them are now stated generally, with the local item
  kept as a labelled example and one scope sentence near the top. No rule,
  step, command, threshold or number was removed.
- **Critique warnings** (`871babe79`, 20 skills). Each warning the live
  critique left was fixed, declined with a reason, or left for the operator
  when the fix needed a value that no skill or code sets. A second reviewer
  read every diff for weakened rules, new contradictions and unbacked policy.
  The ship review still found one rule this pass narrowed, in
  `memory-authority-label` (see Still Open).
- **The operator's decisions on ten open policy items** (`8ecc55a76`, five
  skills: `security-hygiene`, `skill-coload-plan-diff`,
  `skill-name-provenance-check`, `trace-to-skill-inducer`,
  `test-oracle-independence`), and one more on `security-hygiene`
  (`a5b93e9a4`): confirmation is asked before installing or activating a skill
  or agent file in `.claude/` or applying a suggested one, not before a source
  edit the user asked for.
- `d40cc399f` gives `security-hygiene` links that resolve from a published
  package and a routing fixture; `1c91516b2` puts each skill's own trigger into
  two routing-test prompts. `930bf06b9` ignores the staging directory that
  `security-hygiene` now names as the quarantine for outside skills.

Descriptions were not changed by these passes, and each touched skill took a
patch version bump per pass.

### Critique and routing test run on the Claude Code login

Until this release the LLM critique stage of `skill ship` could not pass. Every
call returned HTTP 429, because the Messages API does not accept a
subscription's OAuth token for direct SDK calls; and the loop behind it had
unfilled template placeholders, reviewed the reviser's in-memory rewrite after
the first round, and failed on a finding of any severity.

- `f46dda2b2`: reviewers run through `claude -p` (no tools, safe mode, no saved
  session, prompt on standard input) when no API key is set. Critique reviews
  `SKILL.md` as it is on disk, once, and passes when no stage reports an error.
  A reply without a findings array, an unknown severity, a failed or timed-out
  call and a stage that throws each count as an error.
- `b6c7fa7c5`: the routing test's section parser returned an empty string for
  every section, so the router saw an empty prompt and no list of skills.
  Sections are now read line by line; the router gets the name and description
  of every skill in the skills directory and must answer one name or none; the
  test passes only on an exact match. Fewer than two skills or an empty prompt
  fail closed. The expected skill is the first installed skill that the
  fixture's expected-skill section names, or else the skill under test; when
  that one is not in the catalog the test fails closed.

### LLM opt-in call sites: a `claude -p` route

`04a43b0a5` gives the opt-in LLM call sites (the rewrite suggester, the
activation analyzer, the three completion factories, the arXiv judge) one
shared, isolated `claude -p` completion that fails closed and passes the
ProcessContext check. For the suggester, the analyzer and the three factories,
`SC_LLM_BACKEND` selects `claude-cli` or `sdk`; the default is the SDK with a
key and the CLI without one. The arXiv judge keeps its own `--judge-backend`
option and does not read that variable. `detect-conflicts` gains `--llm`:
without it a model is asked only when an API key is set, so on a machine with
no key a plain run starts no model call. The API-key-only sites (token
counting has no CLI equivalent) say so in their documentation. `6128860ce`
corrects three CLI messages that still told the user to set a key.

### Dependencies

`857bbfef5` overrides `tar` to 8.1.2 and moves `cross-spawn` to 7.1.2 in the
lockfile. `npm audit --audit-level=high` reports 0 vulnerabilities. CI on dev
was red at the two commits before it, in the Security Audit job only, and green
at `857bbfef5`. `tar` 8 declares Node 22 or later while `engines` stays at 18
(see Still Open); the `onnxruntime-node` pin is unchanged.

## Ship review

Before the push, independent readers on another model read the release in two
rounds. Round one had eleven readers, one per lens: the critique and routing
test, the LLM call sites, tests and dependencies, the two new skills, the eight
refined skills in two groups, the earlier skills, these notes, and three
readers for the College concepts and back-links. Round two had three readers
for the fix commits. Every fix is a new commit; nothing was amended.

| Round | What it read | Findings | Blockers | Major | Confirmed | Fixed | Fix commits |
|---|---|---|---|---|---|---|---|
| 1 | the release, eleven lenses | 65 | 3 | 14 | 65 | 32, and 1 in part | `40be11f6f`, `d1971e9f7`, `d7c479710`, `62a1ae7ea`, `4fce3e04b`, `5f10bb527`, and for two findings `8c7793ecd` |
| 2 | the round-one fix commits | 25 | 0 | 7 | 25 | 17, and 1 in part | `948da432e`, `8c7793ecd`, `579b0946b`, `0e31e2842`, and the commit that adds this section |

Every finding was checked against the files and none was shown to be false. Of
the 90, 49 were fixed and 2 fixed in part; 1 describes a behaviour that is kept
and that these notes had misstated; 4 are the operator's decisions; 3 fell away
when the Node floor change was taken back; and 31 minor findings are left open
(27 and 4), listed by class at the end of this section.

**Round one** found 3 blockers, 14 major and 48 minor points. The blockers were
three false statements in these notes: that all ten skills had been read whole
(seven were), and two counts in the file inventory (16 test files, not 17; 23
skills, not 24). They and six smaller statements were corrected in `5f10bb527`.
The major findings that were fixed:

- **A mock run recorded a pass.** `critique --mock` and `test-triggering
  --mock` make no model call, yet they wrote the status file a real run writes,
  with the true hash. The publish gates and the routing-test cache read that
  file as a review. This is how every live routing pass of the campaign but the
  last came from a cache. A mock run now writes its log and no status file
  (`40be11f6f`).
- **The untrusted block could be closed from inside.** Skill text is sent to
  the reviewer between delimiters, and a copy of the closing delimiter in the
  text was passed through. It is now defanged (`d1971e9f7`). The same commit
  makes a timed-out reviewer process that ignores the first signal get a kill
  after a grace period.
- **One CLI process per item.** On the `claude -p` route the try-session author
  and the cartridge namer started one process per concept or cluster with no
  bound. The shared completion now runs four at a time (`d7c479710`).
- **Skill rules that let the agent do more than their fail-closed defaults
  say** (`62a1ae7ea`): in `tool-result-status-declaration`, answering a
  command's prompts with `--yes` or `--no-input`; in
  `taint-capability-narrowing`, releasing a forbidden outcome on validation
  alone; in `skill-staleness-check`, a rebuild rule with no floor; in
  `operational-anchor-preservation`, a step that left open whose wish to
  shorten counts; and the restore-copy route of `pre-action-refutation-check`,
  which round two then removed.
- **Two department rows the abstracts do not back** (`4fce3e04b`): an
  unconditional uniqueness claim in logic, and independence of supply in
  electronics.
- **Two statements in these notes about the LLM route** (`--llm` and
  `SC_LLM_BACKEND`), corrected in `5f10bb527`.

Four findings, three of them major, were not fixed because each is the
operator's decision: the `memory-authority-label` exception, the two
`security-hygiene` texts, and the Node floor. They are under Still Open. One
more major finding was about the routing test: a fixture that names no
installed skill is tested against the skill under test instead of failing.
Five fixtures rely on that, so the behaviour stays; a test for the closed case
was added in `40be11f6f` and the sentence in these notes was corrected.

**Round two** found 7 major and 18 minor points in the fixes.

- **The mock fix was incomplete.** Records written before it still passed the
  publish gate, which compared the fixture hash only; five such records are
  tracked in the repository. The gate now requires a catalog hash and a
  matching `SKILL.md` hash (`8c7793ecd`).
- **The Node floor change rested on a false premise.** Round one reported that
  `tar` 8 needs Node 22 while `engines` says 18, and `b7c89dc7a` raised the
  floor on the reasoning that such an install was already refused. Round two
  showed from the lockfile and the npm source that it is not: the package is
  optional and is skipped. `948da432e` restores the floor and leaves the
  decision to the operator. Two findings about other places that still say Node
  18 fell away with it.
- **The restore-copy exception could not be checked.** Its condition, that the
  copy holds every file the action affects, is unknowable when the doubt is
  about target or scope. It drew a major finding in both rounds and was removed
  (`579b0946b`): a hypothesis that cannot be tested goes to the operator.
- **The taint fix left five passages saying validation releases.** The rule now
  sits in the table row those passages point at (`579b0946b`). The skill's
  description still gives the short form; that is left open.
- **These notes** pointed at a Still Open entry that did not exist, described
  `pre-action-refutation-check` as wider than it ships, and disagreed with
  their own chapters in four places. All are corrected in the commit that adds
  this section. The logic row went back under its 170-character limit in
  `0e31e2842`.

**What was not independently reviewed.** The round-two fix commits were read by
the author only. The three skills in which more than a phrase changed
(`pre-action-refutation-check`, `taint-capability-narrowing`,
`skill-staleness-check`) were read whole as committed, and the gates below were
run after the last of them.

**Read checks.** The read checker flagged 3 of the 8 lens readers and all 3
College readers in round one, for reads made through scripts, the College
readers for sliced text. In round two it flagged 2 of 3, and the notes reader
received 207,946 of about 494,202 characters it asked for. A part of the
release that drew no finding is therefore weaker evidence than a part that drew
one.

**Verification after the last fix commit** (`0e31e2842`):

- `npm run build` clean; `npx tsc --noEmit` exit 0.
- Whole suite (`npx vitest run`, alone, output in a log with its own exit
  status), with the edited skills redeployed: exit 0; 2,125 test files passed,
  8 skipped; 40,567 tests passed, 80 skipped, 7 todo; 335.84 s.
- Skill gates: strict frontmatter doctor (no finding in the edited skills),
  `harness-integrity.test.ts` 46 passed, mock ship on the ten skills passes
  and leaves no status file.
- Live gate on the ten skills as they ship, on a fresh copy of the 70 skill
  directories in source, reviewer on the opus tier through `claude -p`:
  critique 0 errors in each, 49 warnings in all, not applied. The routing test
  passed for all ten, each chosen by the router from the 70. The installed
  tree holds one skill more (`uc-observatory`, which has no source directory);
  a guard refused the copy from the installed tree, its override was not set,
  and the source tree was used.
- The publish gate, run on the records that live run wrote: all ten pass, each
  with a skill hash equal to the file's. Run on two of the five older records:
  both refused for the missing catalog hash.

**Findings left open, by class** (31 minor findings, and the unfixed part of 5
more):

- **Source (13).** The router answer is read from its first line only, which
  fails closed. A fixture section parser that treats a heading inside a code
  fence as a heading. A ProcessContext denial that two call sites turn into the
  heuristic fallback where the repository's convention is to rethrow. Five
  small points on the `SC_LLM_BACKEND` route: an invalid value throws inside a
  constructor, the suggester stays heuristic without a warning when no key is
  set, `isAvailable` changed for library callers, a stale class comment, and
  tests that do not clear the variable. Factory tests that do not assert which
  backend was chosen. No test for `skill ship --mock`. Delimiter forms written
  with zero-width or full-width characters. The rewrite suggester and the
  activation analyzer send skill text unfenced. The concurrency cap is not
  exact when callers pass different limits; no caller does.
- **Skills (15).** `cue-anchored-memory`: a gap and an overlap among its three
  opening cases, and a description that omits the new paper.
  `completion-claim-ledger`: the same in its description, and the order of
  steps 4 to 7. `operational-anchor-preservation`: "a measured cost" in step 6
  does not say whose, the marking sentence, and a line naming private
  categories that predates this release and is already public.
  `skill-staleness-check`: no test for "authored in this project".
  `tool-result-status-declaration`: how a refusal is classed.
  `taint-capability-narrowing`: the description.
  `recovery-obligation-carryover`: one sentence under When to skip.
  `redundancy-independence-check`: a wording slip in step 8.
  `guard-form-invariance-test`: a reduced run listed under When to skip.
  `guard-refusal-protocol`: its fixture. `trace-to-skill-inducer`: an
  escalation target that no longer exists.
- **College (8).** Scope or strength of wording in five concepts
  (`icl-gated-key-value-lookup`, `local-error-response-propagation`,
  `in-flight-code-metric-feedback`, `cost-controllability-predictive-control`,
  `omitting-types-theorem`), a try-session hint written for the pipeline and
  not the learner, one relationship typed as a dependency that is a
  cross-reference, and one relationship target that is among the five untracked
  skill directories.

## Decisions Made

1. **Fan-out by workflows of at most ten agents, one at a time** (the
   operator's choice at the start of the campaign), with the smaller model tier
   for triage and the session's tier for curation, authoring and fact-check.
2. **A second admission reader on another model for every second-opinion
   admission** (the operator's choice). A concept from that route needs both
   readers.
3. **Local commits first, then the ship.** The campaign ended with local
   commits only, by the operator's choice; the operator then authorized deploy,
   ship and publish together on 2026-12-06.
4. **Fifteen skill files were deployed, not ten.** The installed-copy parity
   test fails while any edited skill source is undeployed, and five skills
   edited on 2026-12-03 were in that state before the campaign began. The ship
   gate needs the suite green.
5. **Critique warnings were scoped.** The scope was text written this month
   from the first run. After three runs (ten, seven and seven skills) the
   remaining warnings were no longer applied; the final run's 55 warnings were
   recorded and left.
6. **Fix commits, not amendments.** The two skill fixes after the campaign
   commits are commits of their own.
7. **Only the ten campaign skills are published with this ship.** The five
   skills edited on 2026-12-03 are deployed here and not republished.
8. **The reserved NASA obs#31 renumbers** from v1.49.1134 to v1.49.1135.

## Lessons Learned

- **Route second-opinion lists by department and assert exactly-once.** No
  paper fell between lists this month.
- **A second reader needs control cases.** An admission rate of 38 in 41 cannot
  be read without known duplicates and known-sound proposals mixed in.
- **Run the live critique before the last review on another model,** not after,
  so that the last edits are still covered by a review.
- **Run the live gate on a fresh copy.** In this campaign a mock run left a
  status file in the copy, and a later live run then reported the routing stage
  as a cached pass. The ship review closed that: a mock run writes no status
  file (`40be11f6f`) and the publish gate rejects the older records
  (`8c7793ecd`).
- **Add the harness-integrity test to the skill gates.** It is line-based, so a
  later re-wrap can move the marker word off the line.
- **Read every edited skill whole, as committed, after the last automated
  pass.** That read found three gaps the critique rounds had not closed.
- **Stage explicit paths.** The skills source directory holds untracked skill
  directories that are not part of the campaign.

## Surprises

- **The live critique ran.** It had failed on every call in September and
  October; with `f46dda2b2` it took about a minute per skill.
- **It never returns zero warnings.** Each run surfaces new ones on the same
  text.
- **Every live routing pass before the last one was a cached pass** from the
  mock run in the same copy. The logs said so; it was noticed only when they
  were checked at the end.
- **The suite caught what ten skill gates did not:** two lines of a new skill
  that named a bypass option without calling it suspect.
- **No second reader read its comparison files whole.** Each sliced them to
  their head or took one cut return.

## Retrospective

### What Worked

- Department-routed second-opinion lists with an exactly-once assertion.
- A second admission reader on another model for every second-opinion
  admission.
- Triage with batch and digest in the prompt: 40 agents, one tool call each, no
  read-checker flags.
- One generator run for all 67 concepts; none withdrawn at fact-check.
- The whole suite, run alone after the skill commits.
- Explicit staging paths, compared with the expected list before each commit.

### What Could Be Better

- The live critique ran after the second review, so seven skills were edited
  afterwards with no review workflow over those edits until the ship review.
- Three critique rounds were spent before the remaining warnings were left.
- A new skill was committed before the whole suite ran and needed a follow-up
  fix commit; the whole-file read came after the commits too and produced
  another.
- The second reader had no control cases.
- A re-wrap helper swallowed a frontmatter line (caught by the
  description-length check before any gate ran), and a scratch directory named
  like the installed skills tree was refused by the self-modification guard;
  the override was not set.

## Still Open (deferred, not ship blockers)

- **Paper bodies were not read.** Every paper claim rests on its abstract.
- **The second reader's discrimination is not established.** It admitted 38 of
  41. No control cases were mixed in, no reader read its comparison files
  whole, and a different model reduces shared failure with the
  first reviewer without making the two readings independent.
- **The 567 papers triage dropped** were read once, by the smaller model tier.
- **49 critique warnings** from the live run on the ten skills as they ship
  (55 at the campaign's final run, before the ship review's edits), on this
  month's text and on older text.
- **Three descriptions** (`operational-anchor-preservation`,
  `cue-anchored-memory`, `completion-claim-ledger`) do not mention this month's
  additions; there is no room under the length limit.
- **The five skills edited on 2026-12-03** are not republished to the external
  catalog at their current versions.
- **Five skill directories from June are still untracked**, and tracked skills
  refer to them.
- **The self-modification guard matches the installed-skills path inside
  scratch paths,** for Bash as for the Write tool. Whether that is intended is
  the operator's call.
- **`tar` 8 declares Node 22 or later, while `engines` says 18 or later.**
  `tar` reaches the tree only through the optional `@huggingface/transformers`
  chain, and the lockfile marks it optional. npm 11.12.1 marks an optional
  package with an unmet engine inert and installs the rest, and the embedding
  service falls back to its heuristic embedder. So on Node 18 or 20 the install
  is expected to succeed without local embeddings. That is read from the
  lockfile and the npm source, not tested on those versions. No 7.x release of
  `tar` is outside the advisory. The ship review raised the floor to 22
  (`b7c89dc7a`) on the wrong premise that such an install was already refused,
  and took it back (`948da432e`): raising it is a support decision for the
  operator.
- **`memory-authority-label`: a restriction that comes from external content.**
  `871babe79` added an exception to "a memory that narrows what you may do is
  followed as written, labelled or not": a memory labelled external content
  stays data only, so a restriction it states is not followed. Restoring the old
  sentence would let external content issue instructions, against the skill's
  own table; following such a restriction and reporting it is a third option.
  Left as it is for the operator. The skill is already published in this form.
- **`security-hygiene`: two texts from the operator's decisions of 2026-12-03.**
  The definition of skill application (`a5b93e9a4`) covers installing or
  activating a file under `.claude/` and applying a suggestion. It no longer
  names editing, renaming or deleting an installed file, which the skill's
  description and fixture still expect to be confirmed. The Tier C rule
  (`8ecc55a76`) allows "the one designated sink of a writer labelled Tier C",
  an exception the decision record does not state. Both are left for the
  operator.
- **Five tracked `.triggering-status.json` files** (two under
  `project-claude/skills/`, three under `examples/skills/`) were written by the
  mock client in `61e45ef6e`. The publish gate now rejects them; the files are
  still in the tree.
- **Carried from v1.49.1133:** the staging hook's recorded gaps and its timeout
  setting; `npm run test:hooks` runs in neither CI nor the pre-tag gate.

## Cross-References

- **Predecessor:** v1.49.1133, The October-2026 arXiv College Campaign
  (dev-line, tag `6cc80ab64`). This ship repeats that pipeline for the next
  month and takes up three of its open items: the live critique stage, a second
  admission reader, and department-routed second-opinion lists.
- **NASA lineage:** v1.49.1127, TOPEX/Poseidon (NASA degree 1.310, obs#30). The
  reserved NASA obs#31 renumbers from v1.49.1134 to **v1.49.1135**.
- **Review material:** the per-pool review documents, the adjacent-reading
  list, the second-reader report, the skill review reports and the pipeline
  scripts are kept in gitignored working directories and are not part of the
  repository.

## Engine state

- **Predecessor milestone:** v1.49.1133 (tag `v1.49.1133` = `6cc80ab64`,
  dev-line).
- **This ship:** v1.49.1134, dev-line engineering release. No NASA degree; the
  NASA degree stays 1.310, and the NASA, MUS, ELC and SPICE gate steps do not
  apply.
- **Counter-cadence:** untouched.
- **Next reserved:** v1.49.1135 (NASA obs#31, renumbered from v1.49.1134).

## File inventory

- **Scope:** 279 files changed, +11,006 / −1,079, outside these release notes,
  from `f008a7037` to `1214a305b`.
- **College files (197, +6,947 / −4):** 105 new, which is 67 concepts, 31
  try-sessions and 7 cohort tests. 92 changed: the 61 existing concepts and 13
  test registries touched by the back-links, 11 barrels and 7 `DEPARTMENT.md`
  files. By department: agent-systems 55, data-science 36, logic 29,
  mathematics 26, electronics 19, adaptive-systems 19, ai-computation 12,
  statistics 1.
- **Skill files (36, +1,855 / −551):** 5 new (a `SKILL.md` and a fixture for
  each of the 2 forged skills, and the `security-hygiene` fixture) and 31
  changed, across 23 skills.
- **Source files (43, +2,192 / −453):** `src/critique` 14, `src/cli` 12,
  `src/chips` 4, and two each in `src/scan-arxiv`, `src/conflicts`,
  `src/college`, `src/citations`, `src/cartridge` and `src/activation`, and one
  in `src/application`. 16 of the 43 are test files.
- **Other:** `package.json`, `package-lock.json`, `.gitignore`.
- **Commit shape:** 7 `feat`, 10 `fix`, 1 `test`, 1 `chore`, 1 `build`; 20
  commits, not counting the release-notes, review and release commits.
- **Verification at `1214a305b`,** the last commit before these notes:
  - `npx tsc --noEmit` exit 0 and the College gate as given above.
  - Skill gates on the ten: frontmatter doctor in strict mode (no finding in
    the ten files), mock ship passes for all ten, `harness-integrity.test.ts`
    46 passed, `detect-conflicts` reports no conflict for any of the ten
    against the 70 skill directories in the working tree (65 tracked, 5
    untracked).
  - `npm audit --audit-level=high`: 0 vulnerabilities. Module reachability: no
    new orphan and no stale allowlist entry.
  - Whole suite (`npx vitest run`, `TMPDIR=/tmp`, alone, output in a log with
    its own exit status) before the deploy: exit 1 with one failure, the
    installed-copy parity test, which listed the 13 changed skills not yet
    deployed; 40,544 passed, 80 skipped, 7 todo. After the deploy, at the same
    commit: exit 0; 2,125 files passed and 8 skipped (2,133); 40,545 tests
    passed, 80 skipped, 7 todo (40,632); 0 failed; 221.1 s.
