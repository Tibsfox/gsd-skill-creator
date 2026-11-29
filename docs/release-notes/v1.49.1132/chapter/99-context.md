---
title: "Context"
chapter: 99-context
version: v1.49.1132
date: 2026-11-28
summary: "Where v1.49.1132 sits in the larger arc."
tags: [context, dev-line, college]
---

# v1.49.1132 — Context

## Milestone metadata

- **Version:** v1.49.1132
- **Type:** `feat(college)` — The September-2026 arXiv College Campaign
  (dev-line ship)
- **Predecessor:** v1.49.1131 — The August-2026 arXiv College Campaign
  (dev-line, tag `06609ffb2`)
- **NASA degree:** 1.310 (unchanged; dev-line ship, not a NASA degree)
- **Counter-cadence count:** n/a (dev-line; NASA counter cadence untouched)

## Where this sits

v1.49.1132 is a dev-line engineering release in the v1.49.x line. It follows
v1.49.1131 directly and repeats that release's month-to-College pipeline for
September 2026. The funnel is the same: curate against the existing inventory
before authoring, then fact-check independently. It adds 62 concepts against
August's 57, with mathematics the largest department this month and a read
checker added to the pipeline after the campaign found that agent file reads
can be cut short.

The NASA Mission Series is untouched. The reserved NASA obs#31 (a clone of
degree 1.310 on the Earth-System-Science axis) renumbers from v1.49.1132 to
**v1.49.1133** so that this dev-line work can take v1.49.1132, as v1.49.1128,
v1.49.1129, v1.49.1130 and v1.49.1131 renumbered the slot before it.

## Files changed

- **199 files, +7,929 / −86**, outside the release notes.
- **180** under `.college/departments/`: 62 concepts, 31 try-sessions, 7 cohort
  tests, 11 barrels and 7 `DEPARTMENT.md` files, and the 53 existing concept
  files and 9 test registries touched by the back-links.
- **18** under `project-claude/skills/`: 5 new skills (a `SKILL.md` and a
  fixture each), the missing fixture of one refined skill, and 7 changed files
  of the 5 refined skills.
- **1** document from the tail of v1.49.1131: `docs/RELEASE-HISTORY.md` (the
  post-ship refresh).
- Nothing under `src/`, `src-tauri/` or `desktop/`.

## T14 ship sequence (operator-only authorization)

Per Lesson #10191 (atomic directive state) + Lesson #10184 (single-step main
FF) + Lesson #10197 (STORY-gate post-bump-version). Canonical sequence at
`docs/T14-SHIP-SEQUENCE.md`.

Milestone-specific notes:

- Dev-line ship: the NASA, MUS, ELC and SPICE gate steps and the trip-vocab
  step do not apply (no NASA page touched).
- Adversarial ship review (step P) ran on the `3b38a4dd5..HEAD` diff as
  individual read-only lens reviewers, with each finding checked by the
  orchestrating session. A ninth reviewer read the fix commits. The workflow
  script was not used.
- The notes and review commits were pushed and CI was awaited on that tip
  before the pre-tag gate, so the gate's CI step read this release's commits.

## Engine state at close

- **NASA degree:** 1.310 (unchanged).
- **Counter-cadence:** untouched.
- **Predecessor:** v1.49.1131 (`06609ffb2`).
- **Next reserved:** v1.49.1133 (NASA obs#31, renumbered).
