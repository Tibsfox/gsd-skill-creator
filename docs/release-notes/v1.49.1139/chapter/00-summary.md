# v1.49.1139 — Summary

## The ship

v1.49.1139 is a dev-line release of everything on dev after v1.49.1138. The
work range is 69 commits (`85534f0e0..a7484231f`); with the ship-review fixes
and the release-notes commits it is 76 commits ahead of main before the
release commit, 1,713 files changed, +73,490 / −5,683. Most of the files are
College content.

## What shipped

- **Two 18-month arXiv scans:** 234 more College concepts, two studies and 38
  skill refinements.
- **Dream follow-up:** finding identity v3, with `dream judge --migrate`, and
  one sweep census shared by the provenance and index-promotion phases.
- **Self-improving agents:** an attempt ledger written by `skill ship`, a
  paired acceptance gate, the `improve` command, three dream phases, three new
  skills and a study, each behind a kill switch.
- **College review:** five rounds that fixed the loader, cleared every broken
  reference and dependency cycle, gave every department a reference page,
  wrote 137 concepts and added integrity tests that fail on new breakage.
- **NASA-series corrections:** 16 electronics concepts corrected against a
  sourced fact-check; the same corrections went to the published site pages,
  which are not in git.

## Verification

Five review lenses raised 48 findings (3 MAJOR, no BLOCKER); a second round on
the fix commits raised 5 more MINORs. Of 35 confirmed findings, 30 were fixed
in code before the first push, and 5 MINORs are listed as open. CI passed on
the first run on every job, Windows and macOS included, and the binding
pre-tag gate passed all 22 checks. The numbers are in the README under Gate.

## Engine state

No NASA degree in this ship; the degree stays 1.310. Counter-cadence
untouched. Next reserved: v1.49.1140 (NASA observation 31).
