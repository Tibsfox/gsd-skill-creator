---
title: "Context"
chapter: 99-context
version: v1.49.1135
date: 2026-12-07
summary: "Where v1.49.1135 sits in the larger arc."
tags: [context, dev-line, alignment, hooks, node]
---

# v1.49.1135 — Context

## Milestone metadata

- **Version:** v1.49.1135
- **Type:** `fix` — The December-2026 Ecosystem Alignment (dev-line ship)
- **Predecessor:** v1.49.1134 — The November-2026 arXiv College Campaign
  (dev-line; main at `24ab693ee`)
- **NASA degree:** 1.310 (unchanged; dev-line ship, not a NASA degree)
- **Counter-cadence count:** n/a (dev-line; NASA counter cadence untouched)

## Where this sits

v1.49.1135 is a dev-line engineering release in the v1.49.x line. It follows
v1.49.1134 directly. Where v1.49.1129 to v1.49.1134 ran the monthly arXiv
College campaign, this one turns to the platform the repository runs on: it
re-reviews the code, skills, agents, hooks, examples and docs against Claude
Code 2.1.333 to 2.1.337, gsd-core 1.24.0 and Node 22 and 24, replacing the July
2026 alignment as the current record. It settles three items v1.49.1134 left
open (the Node floor, the tracked mock status files, the self-modification
guard matching scratch paths) and carries others into its workplan.

The NASA Mission Series is untouched. The reserved NASA obs#31 (a clone of
degree 1.310) renumbers from v1.49.1135 to **v1.49.1136** so that this dev-line
work can take v1.49.1135, as the slot was renumbered before it.

## Files changed

- **214 files, +11,258 / −1,067**, outside the release notes, from `24ab693ee`
  to `761d73c02`.
- **105** under `src/`, 46 of them tests.
- **24** under `project-claude/`: 9 hook files, the installer, two settings
  files, 8 skill files and 4 wrap commands.
- **38** under `examples/`, **15** under `.college/`, **9** under `docs/`
  (including the audit record), **7** new under `tests/`.
- **2** under `src-tauri/`; nothing under `desktop/`.
- **14** others, among them the CI workflow, `package.json`,
  `package-lock.json` and the two vitest configs.

## T14 ship sequence (operator-only authorization)

Per Lesson #10191 (atomic directive state) + Lesson #10184 (single-step main
FF) + Lesson #10197 (STORY-gate post-bump-version). Canonical sequence at
`docs/T14-SHIP-SEQUENCE.md`.

Milestone-specific notes:

- Dev-line ship: the NASA, MUS, ELC and SPICE gate steps and the trip-vocab
  step do not apply (no NASA page touched).
- The review base is main (`24ab693ee`).
- The Node 24 CI job is staged (`continue-on-error`) and does not block the
  ship.
- The gsd-core upgrade and the redeploy of the user-global `~/.claude` hooks
  come after the ship, with a snapshot of `~/.claude` first.

## Engine state at close

- **NASA degree:** 1.310 (unchanged).
- **Counter-cadence:** untouched.
- **Predecessor:** v1.49.1134.
- **Next reserved:** v1.49.1136 (NASA obs#31, renumbered from v1.49.1135).
