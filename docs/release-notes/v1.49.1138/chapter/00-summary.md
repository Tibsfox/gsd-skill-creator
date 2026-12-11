# v1.49.1138 — Summary

## The ship

v1.49.1138 is a dev-line release of everything on dev after v1.49.1137: the
dream, an offline advisory pass over the agent's memory and session traces,
with the memory, hook and command changes that came out of it. 27 commits
ahead of main (`64d76c584`), not counting the release-notes, release and
post-ship commits; 155 files changed, +34,427 / −279.

## What shipped

- **Dream:** `src/dream/`, 16 phases, a JSON record per run, a static local
  wiki, verdicts on findings, session agendas and the guide `docs/dream.md`.
  It never edits memory.
- **Memory:** forget across tiers, a merge guard that refuses merges which
  drop facts, a reader for Claude Code memory files and streamed transcript
  ingest.
- **Hooks:** cue-fired memory injection from an operator-owned registry, with
  an injection log; the tool-trace hook records file creation and traces
  calls made from a subdirectory.
- **Commands:** six previously unreached modules behind `budget`, `dacp`,
  `validate` and `cartridge`; read-only dream tools on the MCP gateway.
- **Research:** a 16-paper addendum on offline consolidation.

## Verification

Five review lenses raised 31 findings (2 MAJOR, no BLOCKER); 16 were fixed in
code before the first push, one more fix came from the review of the fixes,
and 5 MINOR findings are listed as open. The first CI run failed on two
Windows test assumptions and a macOS build that ran out of heap, and a gate
rehearsal found a new test that failed at random; three commits fix them. The type check is clean. The full suite, the tools suite and CI are
in the README under Gate.

## Engine state

No NASA degree in this ship; the degree stays 1.310. Counter-cadence
untouched. Next reserved: v1.49.1139 (NASA observation 31).
