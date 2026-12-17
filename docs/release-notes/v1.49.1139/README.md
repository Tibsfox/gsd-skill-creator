---
title: "v1.49.1139 — Scans, Self-Improvement and the College Review"
version: v1.49.1139
date: 2026-12-17
summary: >
  v1.49.1139 ships the work that landed on dev after v1.49.1138: two
  18-month arXiv scans (234 more College concepts, two studies and 38 skill
  refinements), a dream session's follow-up on finding identity and a shared
  sweep census, a deep dive on self-improving agents (an attempt ledger,
  a paired acceptance gate, an improve command, three dream phases, three new
  skills and a study), and a five-round review of the College that fixed its
  loader, cleared every broken reference and dependency cycle, wrote 137
  concepts and corrected the NASA-series electronics concepts against a
  sourced fact-check.
tags: [dev-line, college, skills, research, dream, self-improvement]
---

# v1.49.1139 — Scans, Self-Improvement and the College Review

**Shipped:** 2026-12-17
**Branch:** dev → main
**Type:** dev-line ship (not a NASA degree)

This release ships the work that landed on dev after v1.49.1138: two
18-month arXiv scans, a dream session's three follow-up ideas, a deep dive on
self-improving agents and a review of the College of Knowledge.

## Summary

The range is `85534f0e0..a7484231f`: 69 commits, not counting the
release-notes, release and post-ship commits. 1,708 files changed,
+71,737 / −5,641. Most of the files are College content: 1,509 under
`.college/departments/`, with 66 under `project-claude/skills/`, 40 under
`docs/research/`, 24 under `src/dream/`, 15 under `src/self-improvement/`,
11 under `src/cli/` and the rest in the College harness, tests and tools.
The ship review added one docs commit and four fix commits (`78a33b059` to
`a066f0a76`); with them and the two release-notes commits the shipped range
is 76 commits before the release commit, 1,713 files, +73,490 / −5,683.

The commits fall into five groups, in the order they landed:

- **The second 18-month arXiv scan** (4 commits, 2026-12-12): 86 College
  concepts with back-links, 13 refined skills and a 10-chapter study.
- **The third 18-month arXiv scan** (4 commits, 2026-12-12): 148 College
  concepts with back-links, 25 refined skills, one new skill and an
  18-chapter study.
- **Dream follow-up** (13 commits, 2026-12-12): one finding identity for the
  verdict ledger and the agenda, a sweep census shared by two phases, a
  reviewer timeout for critique and skill ship, and skill fixes from the
  scan-3 ship gate.
- **Self-improving agents** (21 commits, 2026-12-16): `src/self-improvement/`,
  the `improve` command, an advisory acceptance verdict in the A/B harness,
  three dream phases, 12 concepts, three new skills, eight refined skills and
  a study.
- **The College review** (27 commits, 2026-12-16 and 17): loader and CLI
  fixes, an integrity ratchet, wing maps, three new panel languages, reference
  pages for every department, 137 new concepts, and corrections to 16
  NASA-series electronics concepts.

College concept files went from 1,523 to 1,906. The skill library under
`project-claude/skills/` went from 71 to 75 skills, and 33 skills changed.

## Mission Overview

The two scans and the self-improvement campaign each read a body of recent
papers and turned what they found into three things: College concepts that
teach the ideas, refinements to the skills those ideas bear on, and a study
that records the reading. The dream follow-up came from the dream's own
agenda. The College review came from a request to review the College
department as a whole and fix what it found, and it ran five rounds, each
one working through what the round before left open.

One rule ran through all five: a fix is not done until a check would catch
it coming back. The College review in particular ends with a ratchet: the
integrity test fails on any new broken reference, dependency cycle or
concept outside a wing, and the recorded baseline it compares against is now
empty for every class but one.

## Key Features

### Two 18-month arXiv scans

- **Scan 2** picked 200 papers (100 computer science, 100 from other fields)
  from June 2025 to December 2026, excluding every paper an earlier campaign
  had seen. It added 86 concepts across seven departments, linked existing
  concepts back to them, refined 13 skills from 17 of the papers and wrote
  `docs/research/arxiv-18-month-scan-2025-2026/` (about 69,000 words).
- **Scan 3** doubled the mix to 400 picks (200 and 200), including two papers
  the operator asked for. It added 148 concepts with back-links, refined 25
  skills and added `failure-anchored-retry-guidance` (diagnose a failed
  attempt from its own evidence before retrying it), and wrote
  `docs/research/arxiv-18-month-scan-3-2025-2026/` (18 chapters, about
  136,000 words).

### Dream: one finding identity and a shared sweep census

- **Finding identity v3.** The verdict ledger and the agenda now key a finding
  the same way, so a reviewer's verdict follows the finding across sessions.
  `dream judge --migrate` rewrites an older ledger to the new keys. On the
  recorded findings, identity loss on replay fell from 3.07% to 0.90%.
- **Sweep census.** Provenance and index promotion share one census of the
  memory sweep (introduced at `ENGINE_VERSION` 2026-12-13.2; the engine is at 2026-12-16.1
  in this release). On the 2026-12-13 record the
  provenance headline's precision rose from 19.1% to 52.7%; that threshold was
  chosen after seeing that record, so it needs checking on later ones.
- **Reviewer timeout.** `critique` and `skill ship` take
  `--reviewer-timeout`, because the default 300 seconds was too short for the
  code-quality reviewer on seven skills.
- **Skill and CLI fixes.** `validate` reads the directory `--skills-dir`
  names; contradictions the critique found in 21 scan-3 skills are resolved;
  `skill-forge` gained an agent path that skips skill-only gates;
  `adversarial-pr-review` diffs the named branch in branch mode; four skills
  gained routing tests.

### Self-improving agents

A deep dive on the Gödel Agent, the Darwin Gödel Machine, ASGM and PhysHow
and related work: 79 papers read in full text. What it built records and reports;
nothing in it edits a skill, a hook or a memory by itself.

- **`src/self-improvement/`**: an attempt ledger
  (`.planning/self-improvement/attempts.jsonl`), a variant archive, integrity
  labels, a paired acceptance gate for a proposed change, and a recorder that
  writes each `skill ship` run to the ledger.
- **`skill-creator improve log|parents|calibration|check`** reads the ledger.
- **The A/B harness** reports an advisory acceptance verdict beside its sign
  test.
- **Three dream phases**: verdict integrity, memory worth and improvement. The
  lucid phase keeps an idea archive, and withheld ideas stay out of it.
- **Kill switches**: seven `*_disabled` keys under
  `gsd-skill-creator.feature_flags` (documented in `docs/feature-flags.md`),
  one of them for the `improve` command. Each behaviour is on while its key
  is missing or `false`.
- **Skills**: three new audits (`research-record-claim-audit`,
  `skill-collection-seam-audit`, `skill-edit-generalization-check`) and eight
  refined skills, each through two independent reviews and the live ship gate.
- **Research**: `docs/research/self-improving-agents-2026-12/` (8 chapters and
  a README, about 32,000 words) and 12 agent-systems concepts.

### The College review

Round 1 found that the College's own tooling misread it:

- The loader now reads concept sources statically and maps wings to
  directories; explanations print once; the concept fallback works.
- `skill-creator college` loads its modules from the built CLI, and the
  predictive skill loader builds its graph from concepts.
- The College type errors are cleared, and `npm run typecheck:college` checks
  the tree.
- `college-integrity.test.ts` records every broken reference against a
  baseline; a new one fails the test, a fixed one only warns.

Rounds 2 to 5 worked down the list that baseline recorded:

| Check | Before | After |
|---|---|---|
| Broken concept references | 366 | 0 |
| Dependency cycles | 65 | 0 (now a test) |
| Relationship types outside the supported three | 26 | 0 |
| Panel keys outside the panel union | 28 | 0 |
| Old-format try-sessions | 6 | 0 |
| Try-session concepts that do not resolve | 26 | 1 |
| Departments with reference pages | 1 | 45 |
| Departments the doctor flags | 45 of 45 | 0 of 44 |

- **Panels**: `typescript`, `rust` and `lean4` join the panel languages, with
  a chipset mapping and a renderer.
- **Wings**: eleven departments assign wings through `wing-map.json`; the test
  department no longer appears in listings.
- **Concepts**: 20 electronics fundamentals, 86 from department outlines and
  series links, 26 more that finished every outline, and five nutrition and
  environmental concepts. Every outline topic now has a concept, and the
  integrity test checks the ids an outline says teach it.
- **Reference pages**: a `references/` page in every department, read through
  each department's cross-references list.
- Web fact-checkers checked the new concepts in rounds 4 and 5; the
  round-5 fixes are in `a3a38cada`.

### NASA-series corrections

A sourced fact-check of the NASA-series electronics concepts found that
several taught hardware that did not fly. Commit `a7484231f` rewrites 16
concepts to teach the documented hardware and labels the rest as teaching
models: Vanguard 1's solar cells were silicon, not selenium; Pioneer 2's
third stage never ignited; Pioneer 4 ran on mercury batteries for about 82
hours; Echo 1's Holmdel receiver used a maser and FM feedback; Mariner 2's
radiometer was crystal-video, with no mixer; the Gemini rendezvous radar was
pulsed L-band with a transponder; Gemini 5's fuel cells were ion-exchange
membrane cells; Gemini 8's thruster was held on by an electrical short; and
Surveyor 1's descent radar ran at 13.3 GHz. Concept ids and relationships
are unchanged, so some ids keep their old words.

The same corrections went to the published ELC, NASA and MUS pages on
tibsfox.com (315 files, uploaded 2026-12-17). The site tree is not in git, so
those changes are not in this release's diff.

## Ship review

The adversarial ship review ran as five independent read-only reviewers
(`gsd-verifier` agents, one lens each) on `85534f0e0..452f6cc5f`:
self-improvement and CLI correctness, dream correctness, College harness
correctness and CI portability, security, privacy and skills, and docs
accuracy, tests and content sampling. No workflow run was used. Three of the
reviewers then read the fix commits in a second round.

The first round raised 48 findings: 3 MAJOR, 31 MINOR and 14 INFO, no
BLOCKER. Two were not real when checked: the Vanguard 1 beacon wiring matches
the concept's own circuit deck (three series pairs of two parallel cells), and
arXiv:2608.00223 was submitted on 31 July 2026, so "July-2026" is right. Three
security MINORs followed existing conventions and needed no change. The
second round raised 5 more MINORs and no MAJOR. Of 35 confirmed findings, 30
were fixed in code before the first push:

- **MAJOR: `dream judge --migrate` counted every migrated verdict twice.**
  Migration re-keyed the ledger and left the verdict log under the old keys,
  so verdict-integrity saw each verdict twice and could raise a false bulk
  burst. A re-keyed entry now keeps its old keys in `formerKeys`, old-key log
  lines are read under the new key, and a ledger migrated before the fix is
  matched by judgment time, verdict, phase and rule, one to one.
- **MAJOR: the DEPARTMENT.md concept-list check covered almost nothing.** It
  read only bullet lines, so the table-style lists in adaptive-systems and
  mathematics (219 rows) were never checked. It now reads table rows and
  fails a Concepts section that yields no id. It found three wrong ids, now
  fixed.
- **MAJOR: the release notes still had placeholder sections.** This section,
  Verification and Gate are filled.
- **Dream.** The fingerprint folds in a digest of the verdict ledger, each
  migrate keeps its own backup, migration lists verdict conflicts, a verdict
  stored under a fallback key is found once the key collision is gone, and
  one relation verdict goes to one finding per record.
- **`improve` and `skill ship`.** A value flag no longer takes the next
  flag as its value, `--json` errors are one JSON document, the ledger and
  kill switches are read from the repository root, the skill name skips the
  values of every value flag, a reviewer timeout above 2^31-1 ms is
  rejected, a pass after a rejected attempt is recorded, and a mistyped
  skill name no longer adds a warning.
- **College.** Concept paths sort the same on every platform, CI runs
  `npm run typecheck:college`, the built CLI names the Node.js version it
  needs (22.18.0) when a College import fails to load, and the concept-count
  floor rises to 1,800.
- **Docs and content.** The seventh kill switch (`improve_cli_disabled`) is
  seeded and documented, the dream guide's phase count and migrate notes are
  corrected, the Doppler receiver concept separates its predicted and
  measured system temperatures, and a test that could skip on a developer
  machine now runs everywhere.

The five open MINORs are listed under Still Open.

## Verification

- A scan of every added line in the range for personal details, machine
  paths, credentials and the names of withheld memories ran before the first
  push. It found only never-surface category labels that the published skills
  already carry.
- `npm run test:chokepoints` passes: the one new process call goes through
  `ensureProcessAllowed`, and no new file needs the loader or egress checks.
- `npx tsc --noEmit` and `npm run typecheck:college` are clean after the last
  fix commit.
- The test files touched by the fixes pass: the dream lane (52 files, 1,138
  tests), the self-improvement and CLI files (28 files, 495 tests) and the
  College files with the CI tool tests (52 files, 2,005 tests).
- The full suite, the tools suite and CI are recorded under Gate.

## Decisions Made

- **Release the whole unpushed range as one dev-line ship.** The scans, the
  dream follow-up and the self-improvement campaign were kept as local
  commits at the operator's choice; the College review followed them. They
  ship together.
- **The College baseline ratchets.** A new broken reference fails the test;
  a fixed one only warns, so content fixes never block a build.
- **Map relationship types onto the supported three** rather than add
  `sibling`, `related` or `predecessor` to the union.
- **Keep concept ids when the content changes.** Renaming an id breaks every
  edge that points at it; the NASA-series concepts keep legacy words in their
  ids, and their descriptions say what flew.
- **Self-improvement records and reports; it does not act.** The tools are on
  by default because they only write to the ledger and report.
- **Uncommitted operator work stays out.** Four dream files in the working
  tree (`docs/dream.md`, `src/dream/studio.ts`, `src/dream/wiki.ts` and a new
  test) are not part of this release.

## Lessons Learned

- **A reference checker must read what the loader reads.** The College's
  dangling-reference count was wrong until the checker read concept sources
  the way the loader does.
- **A count is a claim about a source.** The NASA-series errors came from
  pages written from memory; the fix came from a fact-check that kept a quote
  and a URL for every value.
- **Brief subagents from the facts file, not from recall.** One brief said a
  figure was unsourced when the facts file sourced it; the correction had to
  be undone.
- **A ratchet needs a baseline that can only shrink.** The integrity baseline
  turned a 366-item list into work that could be done in rounds without
  losing ground.

## Surprises

- The College doctor flagged every department, and much of that was the
  doctor's inputs, not the content: the loader misread wings and references.
- A dependency fix created a new cycle between two concepts in another
  department; the cycle test now catches that class.
- Pioneer 2's 42-minute flight was in the facts file all along; a brief that
  said otherwise removed it from three music pages, and it was put back.

## Retrospective

### What Worked

- Five rounds, each committed and each starting from the open list of the
  last, kept a 1,509-file change reviewable.
- Fact-checking with saved quotes and URLs, then checking every edit against
  the saved facts, caught errors that a second reading from memory would have
  repeated.
- Building the committed tree in a clean worktree before the push separated
  the release from uncommitted work in the same checkout.

### What Could Be Better

- The scans and the self-improvement campaign sat unpushed for days, so this
  release's range is large and its review has to sample.
- Some fact-check fixes on the website went beyond the College; the site is
  not in git, so those corrections live only in backups and on the server.

## Still Open (deferred, not ship blockers)

- **Self-improvement gaps**: no caller passes a score delta, so
  `instrument-changed` never fires on ship records; no non-test code writes
  `evaluatorHash`; `winnersCurse` is not a stage of `decideAcceptance`.
- **One try-session concept** still does not resolve (recorded in the
  integrity baseline).
- **NASA-series pages**: items found but left in the site sweep, including
  unsourced orbit periods and report citations, a mission length that differs
  between Gemini 8 pages, and teaching circuits that do not reproduce their
  pages' predictions (ELC 1.9, 1.11, 1.46 and 1.47).
- **Held skills**: four skills that name never-surface category labels are
  not published to Tibsfox/skills; their older versions are.
- **Open review MINORs**:
  - `.college/` is not in the npm package's `files`; the CLI reads the College
    from the working directory or `GSD_SKILL_CREATOR_CONFIG_ROOT`.
  - The College integrity test imports every concept in a 120-second setup
    hook, the likeliest timeout on a slow CI runner.
  - `skill ship` records a configuration error or a reviewer timeout as a
    REJECTED attempt.
  - In a ledger migrated before this release, old-key log lines that share a
    millisecond and every field stay unmapped, so they still count twice.
  - Eleven departments have no Concepts section in DEPARTMENT.md, so the
    concept-list check has nothing to read there.

## Cross-References

- `docs/research/arxiv-18-month-scan-2025-2026/` — scan 2 study.
- `docs/research/arxiv-18-month-scan-3-2025-2026/` — scan 3 study.
- `docs/research/self-improving-agents-2026-12/` — the self-improvement study.
- `docs/dream.md` — the dream guide, with the three new phases.
- `.college/CONCEPT-AUTHORING.md` — the authoring guide and integrity rules.
- `docs/release-notes/v1.49.1138/` — the predecessor.
- `docs/T14-SHIP-SEQUENCE.md` — the ship sequence followed here.

## Engine state

- **Predecessor milestone:** v1.49.1138 (dev-line).
- **This ship:** v1.49.1139, dev-line release. No NASA degree; the NASA degree
  stays 1.310.
- **Counter-cadence:** untouched.
- **Next reserved:** v1.49.1140 (NASA obs#31, renumbered from v1.49.1139).

## Gate

`TMPDIR=/tmp bash tools/pre-tag-gate.sh` on `8b7930648` (the pushed tip): all
22 checks PASS on the first binding run, with step 12 (STORY drift) a warning
until the story entry is appended in the release commit. Inside it:

- Full vitest suite: 2,404 files passed, 8 skipped; 48,674 tests passed, 80
  skipped, 7 todo.
- Tools suite: 65 files, 1,017 tests passed.
- Step 4: CI green on `8b7930648` (all nine jobs, Windows and macOS included,
  on the first run).
- Step 22: ship-review attestation valid (mode full, 35 confirmed, 30 fixed).

Two rehearsals with the CI step bypassed ran first. The one before the review
failed only step 22, because no attestation existed yet; the one after the
fixes passed every check. During all three runs the working tree also held
the operator's uncommitted dream-studio work (two source files, a test file
and part of `docs/dream.md`), which is not in this release; CI on the pushed
tip, which does not contain it, is the clean check.
