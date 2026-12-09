---
title: "v1.49.1137 — The Memory-Systems Campaign"
version: v1.49.1137
date: 2026-12-09
summary: >
  v1.49.1137 ships an arXiv campaign on machine-learning memory systems and the
  small follow-up to v1.49.1136. The campaign read 76 papers from June 2025 to
  December 2026 on working, long-term and consolidated memory, offline
  "dreaming", forgetting, model-internal memory and memory evaluation and
  security. It adds three tested memory modules wired in behind default-off
  flags, a new lesson-admission-gate skill, seven refined memory skills, five
  College concepts and a nine-chapter study. The follow-up adds a fan-out
  ledger tool, a peer protocol for swarm workers, three skill fixes and a bats path fix.
tags: [dev-line, memory, skills, college, arxiv, research]
---

# v1.49.1137 — The Memory-Systems Campaign

**Shipped:** 2026-12-09
**Branch:** dev → main
**Type:** dev-line ship (not a NASA degree)

This release ships the work that landed on dev after v1.49.1136: a deep
arXiv campaign on memory systems, with code, skills, College concepts and a
study built from it, and seven follow-up commits to v1.49.1136.

## Summary

The range is `bf2895e9c..648ab63f8`: 16 commits, not counting the
release-notes, release and post-ship commits. 77 files changed, +8,729 /
−942. By area: 11 files under `src/memory/` (+4,780 / −15), 23 under
`project-claude/` (+1,720 / −917), 24 under `.college/` (+524), 10 under
`docs/` (+1,001), 2 under `tools/` (+565) and 5 under `src/teams/`
(+137 / −9), with one line each in `tests/` and `vitest.tools.config.mjs`.

The commits fall into three groups:

- **v1.49.1136 follow-up** (`14a1739c6` to `6d98a03c7` inclusive, 7 commits).
- **Memory-systems campaign** (`5f7fe08bd` to `5d78c033c` inclusive, 8 commits).
- **Pre-publish fix** (`648ab63f8`): memory-hubness-gate gives generic examples of never-surface clusters instead of private project names.

## Mission Overview

### Memory-systems campaign

The request was a deep scan of arXiv over the last 18 months on machine-learning
memory systems (short-term, long-term, dreaming), with at least 50 papers, each
through the full ingestion pipeline, and a focus on new skills, tools,
procedures and workflows.

- **Corpus.** 54 keyword queries over ten categories, June 2025 to December 8,
  2026, returned 4,232 papers. Papers already cited in the project were
  excluded, and an embedding ranker spread a pool of 420 over eight areas.
- **Picks.** Two triage passes and a picker chose 75 papers, including two the
  operator required (2612.03740, 2612.03366). The operator added 2608.18486
  during the run, for 76 in all.
- **Reading.** Every paper that became a tool, skill or procedure was read in
  full: 56 extracts of mechanisms, numbers and limits, with 2,509 quotes kept
  after a script checked each against the paper text (63 dropped). The rest
  were read from their abstracts.
- **Outcomes by paper.** 19 tool, 24 skill, 8 procedure, 5 College concept,
  20 study.

### v1.49.1136 follow-up

- `tools/fanout-ledger.mjs`: an append-only JSONL ledger for parallel search
  workers (claim before working, report what was covered), with tests in the
  tools suite.
- Swarm-topology teams get a peer protocol in worker agent files
  (`src/teams/team-agent-generator.ts`); other topologies are unchanged.
- execution-grounded-selection, relay-sufficiency-gate and
  trace-to-skill-inducer gain fan-out sizing and coverage reports from
  2611.08615.
- Fixes: team-control's preflight verdict line and triggers,
  typed-skill-graph-selection's graph location and role, relay-sufficiency-gate
  step 5, and the bats suite path for `scripts/bootstrap.sh`.

## Key Features

### Three memory modules, wired in behind flags

- `src/memory/derived-memory-graph.ts`: tracks what was derived from which
  source, so retracting or superseding a source lists the derived memories it
  affects; also representative selection and echo measures.
- `src/memory/lifecycle-policy.ts`: admission (novelty, recency, conflict),
  credit from episode outcomes, perishability classes, retention scores and
  eviction selection.
- `src/memory/dream-pass.ts`: a deterministic offline consolidation pass
  with a cadence gate, provenance on every change, an undo record and
  recombination proposals that are never applied automatically.

Each module's expected values come from the papers, set down in a written
spec by one agent and implemented by another, with every number checked
against the full text: 35, 56 and 35 tests, plus 6 wiring tests. The wiring
adds scored eviction and perishable recency to short-term memory, an advisory
dream pass to reflection, and derived-impact listing to supersede relations in
the memory service. Four flags gate it (`memory_derived_invalidation`,
`memory_perishability_recency`, `memory_scored_eviction`,
`memory_dream_pass`); their tracked defaults are false, and turning one on
is a local operator setting.

### lesson-admission-gate

A new skill for saving a rule or a "next time do X" drawn from how a task went.
It requires external evidence for both the failure and the fix, a condition
that is false on a named look-alike case, and an independent check, and it
ends in one of four outcomes: admit, narrow once, reject or hold as pending.
Only an admit writes. It runs before cue-anchored-memory and draws on FGSE
(2611.14326), EDV (2606.24428), verified episodic memory (2611.20230) and
CounterMem (2609.31874).

### Seven memory skills refined

cue-anchored-memory, memory-authority-label, memory-retraction-sweep,
memory-hubness-gate, trace-to-skill-inducer, taint-capability-narrowing and
context-handoff, each from the campaign's papers. Among the changes:
cue-anchored-memory decides first whether a fact should be persisted at all and
keeps an edit to an always-loaded rule only on a go and a check;
memory-retraction-sweep invalidates a wrong fact that has no known correction
instead of guessing, and canonicalizes variants before deleting;
memory-hubness-gate links a contradicting write as superseding before any
near-duplicate rejection and holds posture-weakening writes for review.

### The study

`docs/research/memory-systems-2025-2026/`: nine chapters (agent, working
and long-term memory; consolidation and replay; dreaming; forgetting;
model-internal memory; evaluation and security; procedures), about 34,000
words, and a README listing all 76 papers with their outcomes. Chapter 09
gives three procedures: evaluating a memory change, curating always-loaded
memory files, and a memory health check.

### College

Five concepts: semantic-interference-collapse,
proactive-interference-working-memory and retention-selection-disentanglement
in agent-systems, spurious-forgetting in ai-computation, and
consolidation-granularity (with a try-session) in adaptive-systems, each with a
back-link from an existing concept and a cohort test.

## Ship review

The adversarial ship review (`tools/ship-review/adversarial-ship-review.mjs`,
run from a copy with the reviewer agent type set to `gsd-verifier`, which is
present in this environment) ran five lenses on `bf2895e9c..5d78c033c`
(before the two-line pre-publish fix `648ab63f8`):
correctness, scope, guard soundness, doc accuracy and security. It raised 4
findings and confirmed 0. Each refuted finding was a test-depth nit, not a
defect: wiring tests that check the flag gate rather than the enabled path, a
weak dream-pass assertion, at-least assertions in the generated College cohort
tests, and a wall-clock spin in the fan-out ledger's race test.

Before the ship, the campaign's own reviews: the skills went through two Opus
review rounds (91 and 49 findings, every one given a disposition), a live
critique pass (89 advisory notes, 88 applied) and a narrow third round on
those edits (38 findings, 15 of them P2, all fixed). The study's nine chapters
were fact-checked chapter by chapter (82 findings).

## Verification

Runs after the last code commit (`5d78c033c`):

- Live `skill ship` (critique through `claude -p` on the OAuth login, then a
  triggering test) on a fresh copy of each of the eight memory skills: 0
  errors, each routed correctly.
- `skill-frontmatter-doctor --strict`: 0 findings on the eight skills, each
  at most 15,000 characters. Harness integrity, skills source of truth and the
  triggering-fixture contract: 104 of 104.
- `src/memory`: 42 files passed, 1 skipped; 740 tests passed, 25 skipped.
- Full suite after the skills were deployed: 2,305 files passed, 8 skipped;
  44,964 tests passed, 80 skipped, 7 todo. install-parity passes. `tsc
  --noEmit` clean.

The pre-tag gate ran after the release-notes commit; its result is under Gate.

## Decisions Made

- **Flags default off.** The modules change memory behaviour, so each wiring
  point is behind a flag whose tracked default is false. Chapter 09 gives the
  evaluation procedure for turning one on.
- **The operator's added paper is study only.** 2608.18486 (WhiteMatter)
  concerns a model's KV cache and gives no rule for agent memory stores. It is
  covered in chapter 07 and is not a source for any skill.
- **Critique notes worked through once.** Each live critique run produces new
  advisory notes on the same text. The 89 notes from one run were given
  dispositions (88 applied, 1 declined), the edits were reviewed, and the pass
  stopped there.
- **Spec and build by different agents.** The tool specs were written and
  number-checked before any code, so the tests do not repeat an
  implementation's own values.

## Lessons Learned

- **Subagents act on the user's mid-run messages.** After the operator asked
  to include one more paper, every skill author, fixer and chapter writer
  running at the time cited it, where it did not belong. Each brief now states
  the disposition of operator additions, and the output is checked by grep.
- **Fixers at a size cap drop numbers.** Agents editing skills near the
  15,000-character limit removed cited figures to make room (Mem0's 47% and
  55% twice). Diff numbers and anchors against the last reviewed text after
  every pass.
- **Automatic replacements need reading.** Two fact-check replacements carried
  editing instructions ("... ; and in Open questions: ...") into the prose of
  chapter 05; they were caught by a scan for ellipses and repaired by hand.

## Surprises

- Removing the stray paper mechanically left orphan headings and sentences
  whose "it" pointed at nothing; the chapter fact-checkers found them.
- A critique pass that added a "pending" outcome to lesson-admission-gate
  left step 6 and the description without it; the live critique found the
  mismatch.

## Retrospective

### What Worked

- Writing each tool's oracle spec separately from its implementation, with
  every number checked against the paper text.
- A script check of every number in the study against the cited papers' text,
  before the per-chapter fact-check.
- The live `skill ship` gate on scratch copies after every edit pass.

### What Could Be Better

- Review rounds kept finding problems introduced by the previous fix round.
  Three rounds plus a critique pass were needed for the skills.
- Several reviewers and writers read their inputs in slices; the read check
  flagged them and the flags were accepted rather than rerun.

## Still Open (deferred, not ship blockers)

- **Flags.** The four memory flags are off by default. Turning them on for
  this project is a local setting; the evaluation in chapter 09 has not been
  run against live sessions.
- **A transfer-check skill.** A review suggested a separate skill for checking
  whether a recalled memory still applies; it was not built.
- **Never published:** execution-grounded-selection, typed-skill-graph-selection
  and team-control (project-internal).

## Cross-References

- `docs/research/memory-systems-2025-2026/` — the study and the paper list.
- `docs/release-notes/v1.49.1136/` — the predecessor.
- `docs/T14-SHIP-SEQUENCE.md` — the ship sequence followed here.

## Engine state

- **Predecessor milestone:** v1.49.1136 (dev-line).
- **This ship:** v1.49.1137, dev-line release. No NASA degree; the NASA degree
  stays 1.310, and the NASA, MUS, ELC and SPICE gate steps do not apply.
- **Counter-cadence:** untouched.
- **Next reserved:** v1.49.1138 (NASA obs#31, renumbered from v1.49.1137).

## Gate

`TMPDIR=/tmp bash tools/pre-tag-gate.sh` on `70c8c1534` (the release-notes
commit): all 22 checks PASS, with step 12 (STORY drift) a warning until the
story entry is appended in the release commit. Inside it:

- Full vitest suite: 2,305 files passed, 8 skipped; 44,964 tests passed, 80
  skipped, 7 todo.
- Tools suite: 64 files, 1,010 tests passed.
- Step 4: CI green on `70c8c1534` (all nine jobs, Windows and macOS included,
  on the first run).
- Step 22: ship-review attestation valid (mode full, 0 confirmed).
