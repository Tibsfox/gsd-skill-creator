---
title: "Context"
chapter: 99-context
version: v1.49.1130
date: 2026-11-27
summary: "Where v1.49.1130 sits in the larger arc."
tags: [context, dev-line, college]
---

# v1.49.1130 — Context

## Milestone metadata

- **Version:** v1.49.1130
- **Type:** `feat(college)` — The July-2026 arXiv College Campaign (dev-line ship)
- **Predecessor:** v1.49.1129 — The June-2026 arXiv College Campaign (dev-line, tag `41a2922e6`)
- **NASA degree:** 1.310 (unchanged; dev-line ship, not a NASA degree)
- **Counter-cadence count:** n/a (dev-line; NASA counter cadence untouched)

## Where this sits

v1.49.1130 is a dev-line engineering release in the v1.49.x line. It follows
v1.49.1129 directly and repeats that release's month-to-College pipeline for
July 2026, with a stricter funnel: where June authored 219 concepts and then
refined them against their sources, July curated against the existing inventory
before authoring and shipped 57.

The NASA Mission Series is untouched. The reserved NASA obs#31 (a clone of
degree 1.310 on the Earth-System-Science axis) renumbers from v1.49.1130 to
**v1.49.1131** so that this dev-line work can take v1.49.1130, as v1.49.1128
and v1.49.1129 renumbered the slot before it.

## Files changed

- **197 files, +7,012 / −295**, outside the release notes.
- **161** under `.college/departments/`: 57 concepts, 19 try-sessions, 7 cohort
  tests, barrels and `DEPARTMENT.md` rows, and the 49 existing concept files
  and 10 test registries touched by the back-links.
- **13** under `project-claude/skills/`: 5 new skills (a `SKILL.md` and a
  fixture each) and 3 files of the 2 refined skills.
- **2** under `src/scan-arxiv/`: the fetcher and its tests.
- **1** test under `src/observation/`, and `docs/RELEASE-HISTORY.md` (the
  post-ship refresh of the previous release).
- **19** for the CI maintenance: 15 schema files, the type shim under
  `src/embeddings/`, the characterization test, the memory-arena allocator and
  `package-lock.json`.

## T14 ship sequence (operator-only authorization)

Per Lesson #10191 (atomic directive state) + Lesson #10184 (single-step main FF)
+ Lesson #10197 (STORY-gate post-bump-version). Canonical sequence at
`docs/T14-SHIP-SEQUENCE.md`.

Milestone-specific notes:
- Dev-line ship: the NASA, MUS, ELC and SPICE gate steps and the trip-vocab
  step do not apply (no NASA page touched).
- Adversarial ship review (step P) ran on the `e179dfe91..HEAD` diff as five
  individual read-only lens reviewers, with each finding checked by the
  orchestrating session. The workflow script was not used.
- The first CI run failed in four jobs because of drift since the previous run
  (dependency advisories, a withdrawn binary download, a Clippy lint). Four
  commits fixed it forward, and one more read-only reviewer read those commits.

## Engine state at close

- **NASA degree:** 1.310 (unchanged).
- **Counter-cadence:** untouched.
- **Predecessor:** v1.49.1129 (`41a2922e6`).
- **Next reserved:** v1.49.1131 (NASA obs#31, renumbered).
