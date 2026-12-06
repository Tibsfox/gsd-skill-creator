---
title: "Context"
chapter: 99-context
version: v1.49.1134
date: 2026-12-06
summary: "Where v1.49.1134 sits in the larger arc."
tags: [context, dev-line, college, skills]
---

# v1.49.1134 — Context

## Milestone metadata

- **Version:** v1.49.1134
- **Type:** `feat(college)` — The November-2026 arXiv College Campaign
  (dev-line ship)
- **Predecessor:** v1.49.1133 — The October-2026 arXiv College Campaign
  (dev-line, tag `6cc80ab64`)
- **NASA degree:** 1.310 (unchanged; dev-line ship, not a NASA degree)
- **Counter-cadence count:** n/a (dev-line; NASA counter cadence untouched)

## Where this sits

v1.49.1134 is a dev-line engineering release in the v1.49.x line. It follows
v1.49.1133 directly and repeats that release's month-to-College pipeline for
November 2026, with second-opinion lists routed by department and a second
admission reader for every second-opinion admission. It adds 67 concepts
against October's 64. It also takes to main the work done on dev between the
two campaigns: the live skill critique, which v1.49.1133 recorded as not having
run for its skills, a routing test that works, a `claude -p` route for the
opt-in LLM call sites, and three passes over the earlier campaign skills.

The NASA Mission Series is untouched. The reserved NASA obs#31 (a clone of
degree 1.310 on the Earth-System-Science axis) renumbers from v1.49.1134 to
**v1.49.1135** so that this dev-line work can take v1.49.1134, as v1.49.1128 to
v1.49.1133 renumbered the slot before it.

## Files changed

- **279 files, +11,006 / −1,079**, outside the release notes, from `f008a7037`
  to `1214a305b`.
- **197** under `.college/departments/`: 67 concepts, 31 try-sessions, 7 cohort
  tests, 11 barrels and 7 `DEPARTMENT.md` files, and the 61 existing concept
  files and 13 test registries touched by the back-links.
- **36** under `project-claude/skills/`: 2 new skills (a `SKILL.md` and a
  fixture each), a new fixture for `security-hygiene`, and 31 changed files.
- **43** under `src/`, 16 of them tests: the critique and routing test, the
  shared `claude -p` completion and the call sites that use it.
- **3** others: `package.json`, `package-lock.json`, `.gitignore`.
- Nothing under `src-tauri/` or `desktop/`.

## T14 ship sequence (operator-only authorization)

Per Lesson #10191 (atomic directive state) + Lesson #10184 (single-step main
FF) + Lesson #10197 (STORY-gate post-bump-version). Canonical sequence at
`docs/T14-SHIP-SEQUENCE.md`.

Milestone-specific notes:

- Dev-line ship: the NASA, MUS, ELC and SPICE gate steps and the trip-vocab
  step do not apply (no NASA page touched).
- The review base is main (`f008a7037`), so that the twelve commits pushed to
  dev after v1.49.1133 are reviewed with the campaign.
- Fifteen skill files were installed into the local `.claude/skills/` before
  the gate, on the operator's go, because the installed-copy parity test is
  part of the suite.
- The notes and review commits are pushed and CI is awaited on that tip before
  the pre-tag gate, so the gate's CI step reads this release's commits.

## Engine state at close

- **NASA degree:** 1.310 (unchanged).
- **Counter-cadence:** untouched.
- **Predecessor:** v1.49.1133 (`6cc80ab64`).
- **Next reserved:** v1.49.1135 (NASA obs#31, renumbered from v1.49.1134).
