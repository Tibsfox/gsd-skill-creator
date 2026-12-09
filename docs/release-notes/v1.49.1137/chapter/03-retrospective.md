# Retrospective — v1.49.1137

## What Worked

- Each tool's oracle spec was written and number-checked by one agent and
  implemented by another, so the tests come from the papers, not the code.
- A script checked every number in the study against the cited papers' text
  before the per-chapter fact-check.
- The live `skill ship` gate ran on scratch copies after every edit pass.

## What Could Be Better

- Each skill fix round introduced problems the next round found; three review
  rounds and a critique pass were needed.
- Subagents running during the operator's mid-run request cited the requested
  paper everywhere, and every output had to be cleaned by grep.
- Read checks flagged sliced reads by several writers and reviewers; the flags
  were accepted rather than rerun.
