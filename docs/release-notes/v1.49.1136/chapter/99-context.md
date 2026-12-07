# v1.49.1136 — Context

## Range

- Base: `c653f347e` (main, v1.49.1135 and its release-history commit).
- Post-v1.49.1135 fixes: `224e76e45`, `3df4c2947`, `f21546884`.
- Low-tier follow-up: `1c3e7083f..e1dda256e` (118 commits).
- December 1-7 campaign: `cc7e5fa7b..ebc07fcde` (4 commits).
- Sept-Dec picks: `2eec2593e..4d87b97f4` (4 commits).
- Ship-review fixes: `c6ff2058b..dc3695581` (8 commits).

## State before the ship

- dev was pushed at `4d87b97f4` before the ship review; CI passed after one
  rerun of the Windows job.
- Seven picks-campaign skills were published to Tibsfox/skills at `dbbb64a`
  from that commit.
- All skills changed in this range are deployed to `.claude/`; install-parity
  passes.

## Next

- v1.49.1137: NASA observation 31 (degree 1.310 clone, pairing #312).
- Republish the four picks skills that changed in review.
- A skill pass on typed-skill-graph-selection.
