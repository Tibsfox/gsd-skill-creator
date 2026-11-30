---
title: "Context"
chapter: 99-context
version: v1.49.1133
date: 2026-11-29
summary: "Where v1.49.1133 sits in the larger arc."
tags: [context, dev-line, college, hooks]
---

# v1.49.1133 — Context

## Milestone metadata

- **Version:** v1.49.1133
- **Type:** `feat(college)` — The October-2026 arXiv College Campaign
  (dev-line ship)
- **Predecessor:** v1.49.1132 — The September-2026 arXiv College Campaign
  (dev-line, tag `307907efd`)
- **NASA degree:** 1.310 (unchanged; dev-line ship, not a NASA degree)
- **Counter-cadence count:** n/a (dev-line; NASA counter cadence untouched)

## Where this sits

v1.49.1133 is a dev-line engineering release in the v1.49.x line. It follows
v1.49.1132 directly and repeats that release's month-to-College pipeline for
October 2026, with triage that reads nothing from disk and a second-opinion
pass for every pool. It adds 64 concepts against September's 62. It also
closes the staging-guard gap that v1.49.1132 recorded as open: the operator
asked for `git-add-blocker.js` to be fixed, and the rewrite judges each
command on a line.

The NASA Mission Series is untouched. The reserved NASA obs#31 (a clone of
degree 1.310 on the Earth-System-Science axis) renumbers from v1.49.1133 to
**v1.49.1134** so that this dev-line work can take v1.49.1133, as v1.49.1128
to v1.49.1132 renumbered the slot before it.

## Files changed

- **211 files, +11,763 / −201**, outside the release notes, before the ship
  review; **+12,438 / −255** with its thirteen fix commits.
- **187** under `.college/departments/`: 64 concepts, 30 try-sessions, 7 cohort
  tests, 10 barrels and 7 `DEPARTMENT.md` files, and the 58 existing concept
  files and 11 test registries touched by the back-links.
- **19** under `project-claude/skills/`: 3 new skills (a `SKILL.md` and a
  fixture each), and 13 changed files of the 7 refined skills and
  `cue-anchored-memory`.
- **3** for the staging hook: `project-claude/hooks/git-add-blocker.js`, its
  self-test, and `project-claude/manifest.json`.
- **2** documents: `docs/T14-SHIP-SEQUENCE.md`, and `docs/RELEASE-HISTORY.md`
  from the tail of v1.49.1132.
- Nothing under `src/`, `src-tauri/` or `desktop/`.

## T14 ship sequence (operator-only authorization)

Per Lesson #10191 (atomic directive state) + Lesson #10184 (single-step main
FF) + Lesson #10197 (STORY-gate post-bump-version). Canonical sequence at
`docs/T14-SHIP-SEQUENCE.md`.

Milestone-specific notes:

- Dev-line ship: the NASA, MUS, ELC and SPICE gate steps and the trip-vocab
  step do not apply (no NASA page touched).
- This release corrects the sequence document itself: `git add` runs alone on
  its line and `git commit` runs as a separate command.
- The notes and review commits are pushed and CI is awaited on that tip before
  the pre-tag gate, so the gate's CI step reads this release's commits.

## Engine state at close

- **NASA degree:** 1.310 (unchanged).
- **Counter-cadence:** untouched.
- **Predecessor:** v1.49.1132 (`307907efd`).
- **Next reserved:** v1.49.1134 (NASA obs#31, renumbered).
