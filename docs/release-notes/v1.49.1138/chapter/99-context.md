---
title: "Context"
chapter: 99-context
version: v1.49.1138
date: 2026-12-11
summary: "Where v1.49.1138 sits in the larger arc."
tags: [context, dev-line]
---

# v1.49.1138 — Context

## Milestone metadata

- **Version:** v1.49.1138
- **Type:** `feat(dream)` — The Dream Function

## Range

- Base: `64d76c584` (main, v1.49.1137 and its release-history commit).
- Work: `56125ddeb` to `4bca5188e` inclusive (20 commits).
- Ship-review fixes: `0a768fcd3` to `c563b4f8b` inclusive (four commits).
- CI fixes: `82211b780` and `a32d79f34` (two commits, after the
  release-notes commit `ba8b0680f`).
- Gate-rehearsal fix: `d520a635f` (one commit, a test that failed at
  random).

## Where this sits

v1.49.1137 shipped a study of memory systems and three memory modules behind
flags. This release turns that study on the project's own memory files. It
is a dev-line ship, so the NASA series is unchanged.

## State before the ship

- Nothing in the range was pushed before the ship.
- The two changed hooks were deployed to `.claude/` before the release;
  install-parity passes.

## T14 ship sequence (operator-only authorization)

Canonical sequence at `docs/T14-SHIP-SEQUENCE.md`. Milestone-specific notes:

- Step P ran as individual reviewer agents with one lens each, not as a
  workflow run; the attestation says so.
- The first CI run on the pushed notes commit failed on Windows and macOS.
  Those two fix commits and one for a randomly failing test found in a gate
  rehearsal were pushed with the updated notes, and the attestation was
  rewritten on the new tip; it records that the three commits were checked
  by reproduction and CI, not by a reviewer.

## Next

- v1.49.1139: NASA observation 31 (degree 1.310 clone, pairing #312).
