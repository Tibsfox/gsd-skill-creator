---
title: "Context"
chapter: 99-context
version: v1.49.1139
date: 2026-12-17
summary: "Where v1.49.1139 sits in the larger arc."
tags: [context, dev-line]
---

# v1.49.1139 — Context

## Milestone metadata

- **Version:** v1.49.1139
- **Type:** `feat(college)` — Scans, Self-Improvement and the College Review

## Range

- Base: `85534f0e0` (main, v1.49.1138 and its release-history commit).
- Work: `c6d817090` to `a7484231f` inclusive (69 commits): scan 2, scan 3, the
  dream follow-up, the self-improvement campaign and the College review.
- Release notes: `452f6cc5f` and `8b7930648`.
- Ship-review fixes: `78a33b059` to `a066f0a76` inclusive (five commits).

## Where this sits

v1.49.1138 shipped the dream. This release carries the work that followed
it: two arXiv scans into the College, the dream's own follow-up, a study of
self-improving agents turned into recording tools, and a review of the College
itself. It is a dev-line ship, so the NASA series is unchanged.

## State before the ship

- Nothing in the range was pushed before the ship.
- The corrected NASA-series site pages were uploaded on 2026-12-17, before
  the release; they are not in git.

## T14 ship sequence (operator-only authorization)

Canonical sequence at `docs/T14-SHIP-SEQUENCE.md`. Milestone-specific notes:

- Step P ran as individual reviewer agents with one lens each, not as a
  workflow run; the attestation says so. Three of the reviewers read the fix
  commits in a second round.
- CI passed on the first run on the pushed notes commit.

## Next

- v1.49.1140: NASA observation 31 (degree 1.310 clone).
