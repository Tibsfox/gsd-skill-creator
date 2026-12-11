# v1.49.1138 — Lessons

This ship promotes no new manifest lesson. It records process observations.

## Observed

- **A trace can look blind where it is not.** Check a suspected gap with a
  probe before building on it: script-tool calls turned out to be traced
  line by line, and the real gaps were a 200-character cut and calls made
  from a subdirectory.
- **A consolidated lesson needs a default-reject reviewer.** Give the
  reviewer the code, not the conclusion.
- **Counts add up only under one counting rule.** Fix one rule for every
  part of a split experiment before it runs.
- **A test without its directory flag reads the real one.** A default that
  points at the home directory needs a test that fails when the flag is
  missing.
