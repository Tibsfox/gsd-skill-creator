# v1.49.1135 — Summary

## The ship

v1.49.1135 is a dev-line release that ships the **December-2026 ecosystem
alignment**: a full re-review of the repository against Claude Code 2.1.333 to
2.1.337, gsd-core 1.24.0 and Node 22 and 24, the fixes that came out of it, and
a workplan for the rest. The public record is
`docs/audits/2026-12-07-ecosystem-alignment.md`. 60 commits ahead of main
(`24ab693ee`), not counting the release-notes, review and release commits; 214
files changed, +11,258 / −1,067 outside the release notes, 105 of them under
`src/`, 38 under `examples/` and 24 under `project-claude/`.

## What shipped

- **The review:** 35 units, 423 raw findings merged to 359 canonical ones. The
  156 above low severity were checked again on a different model: 132
  confirmed, 23 partly confirmed, 1 refuted.
- **51 findings fixed** (5 high, 44 medium, 2 low), each test-first. The hook
  half of one is blocked upstream, and of another only the client detection is
  fixed.
- **Four guard changes approved by the operator:** the four policy PreToolUse
  guards fail closed (`onFailure: block`, 30 s timeout); the installer replaces
  the hook entries it owns; `self-mod-guard` judges the path an action really
  writes; the response scan stops warning on the harness envelope and on emoji.
- **Fixes from the three-round ship review:** the path reader judges only
  written operands (`e63a427c6`) and three forms that change let through are
  blocked again (`4ab387681`); the emoji rule sanctions U+FE0F only after an
  emoji-capable pictograph or a keycap base (`66a64ccbe`, `887ee37bc`).
- **Node:** floor raised to 22; tree-sitter 0.25.1 so `npm ci` works on Node
  24; a staged Node 24 CI job.
- **Test isolation:** the grove benchmarks skip without a local grove, the
  save-work-state hook test runs in a scratch directory, and a session-length
  check no longer trips the perf lint.
- **Release-history lessons:** 6,191 of 11,390 distinct lessons triaged; 197
  recurring statements, of which 55 are enforced by code, 73 written down only,
  62 not addressed and 7 obsolete; five recommendations for the tracker.

## Verification

- Each fix: failing tests confirmed red at the baseline, green after the fix,
  then `tsc`, `cargo check` and the full suite, as the audit records.
- Guard tests after the last fix: 1,376 self-mod cases, 100 config-guard
  cases, 459 git-add-blocker cases and 58 response-scan cases, all passing;
  each fix commit records how many of its new cases failed before it.
- A clean clone on Node 24.23.0 passed every step of the new CI job: the main
  suite with 2,248 files passed and 16 skipped, the tools suite with 61 files.

## What to know

- Coverage was sampled; seventeen units stopped at the 12-finding cap, and the
  low-severity findings were not verified.
- `onFailure: block` was not exercised on a real timeout in a live client.
- Still open: 34 operator decisions, 20 guard or policy items not approved, 33
  security findings (by ID and directory only in the audit record), 35 high or
  medium and 185 low workplan items, and 5 items from the ship review
  (four low; the guard residuals row is medium).
- After the ship: the gsd-core upgrade and a redeploy of the user-global
  `~/.claude` hooks, which predate these fixes and run twice.
- A clean `npm ci` with npm 11 installs none of the optional embedding
  packages, on Node 22 or 24; the cause is not known.
