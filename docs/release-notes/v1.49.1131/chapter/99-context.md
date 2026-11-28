---
title: "Context"
chapter: 99-context
version: v1.49.1131
date: 2026-11-27
summary: "Where v1.49.1131 sits in the larger arc."
tags: [context, dev-line, college]
---

# v1.49.1131 — Context

## Milestone metadata

- **Version:** v1.49.1131
- **Type:** `feat(college)` — The August-2026 arXiv College Campaign (dev-line
  ship)
- **Predecessor:** v1.49.1130 — The July-2026 arXiv College Campaign (dev-line,
  tag `29c59cb78`)
- **NASA degree:** 1.310 (unchanged; dev-line ship, not a NASA degree)
- **Counter-cadence count:** n/a (dev-line; NASA counter cadence untouched)

## Where this sits

v1.49.1131 is a dev-line engineering release in the v1.49.x line. It follows
v1.49.1130 directly and repeats that release's month-to-College pipeline for
August 2026. The funnel is the same: curate against the existing inventory
before authoring, then fact-check independently. The count is the same by
coincidence, 57 concepts, with a different mix: fewer agent-systems concepts
and more logic.

The NASA Mission Series is untouched. The reserved NASA obs#31 (a clone of
degree 1.310 on the Earth-System-Science axis) renumbers from v1.49.1131 to
**v1.49.1132** so that this dev-line work can take v1.49.1131, as v1.49.1128,
v1.49.1129 and v1.49.1130 renumbered the slot before it.

## Files changed

- **199 files, +7,314 / −87**, outside the release notes.
- **177** under `.college/departments/`: 57 concepts, 28 try-sessions, 7 cohort
  tests, 11 barrels and 7 `DEPARTMENT.md` files, and the 55 existing concept
  files and 12 test registries touched by the back-links.
- **20** under `project-claude/skills/`: 5 new skills (a `SKILL.md` and a
  fixture each) and the same pair for each of the 5 refined skills.
- **2** documents from the tail of v1.49.1130: `docs/RELEASE-HISTORY.md` (the
  post-ship refresh) and a correction to that release's notes.
- Nothing under `src/`, `src-tauri/` or `desktop/`.

## T14 ship sequence (operator-only authorization)

Per Lesson #10191 (atomic directive state) + Lesson #10184 (single-step main
FF) + Lesson #10197 (STORY-gate post-bump-version). Canonical sequence at
`docs/T14-SHIP-SEQUENCE.md`.

Milestone-specific notes:

- Dev-line ship: the NASA, MUS, ELC and SPICE gate steps and the trip-vocab
  step do not apply (no NASA page touched).
- Adversarial ship review (step P) ran on the `48b830961..HEAD` diff as five
  individual read-only lens reviewers, with each finding checked by the
  orchestrating session. The workflow script was not used.
- The notes and review commits were pushed and CI was awaited on that tip
  before the pre-tag gate, so the gate's CI step read this release's commits.

## Engine state at close

- **NASA degree:** 1.310 (unchanged).
- **Counter-cadence:** untouched.
- **Predecessor:** v1.49.1130 (`29c59cb78`).
- **Next reserved:** v1.49.1132 (NASA obs#31, renumbered).
