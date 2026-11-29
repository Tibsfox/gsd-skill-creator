# v1.49.1132 — Summary

## The ship

v1.49.1132 is a dev-line release that ships the **September-2026 arXiv College
campaign**: 62 teaching concepts in seven departments, each grounded in a paper
from the September-2026 arXiv scan and independently fact-checked against its
abstract. It also adds 62 reciprocal back-links from existing concepts, forges
5 skills from the new concepts and refines 5 existing skills. 13 commits from
the v1.49.1131 tag, not counting the release-notes and release commits; 199
files changed, +7,929 / −86 outside the release notes, 180 of them under
`.college/departments/`. No source code under `src/` changes.

## What shipped

- **62 College concepts:** agent-systems 23, ai-computation 2, logic 7,
  data-science 8, mathematics 12, adaptive-systems 4, electronics 6. One T1,
  `data-science-empirical-bayes-f-g-modeling`; the rest T2. The 31 concepts in
  the panel departments carry three language panels and a try-session.
- **Independent fact-check of all 62:** 23 clean, 39 edited, none withdrawn,
  eight errors in textbook statements or worked examples corrected. The 19
  concepts admitted on a second opinion were challenged for admission and all
  were kept.
- **62 reciprocal back-links** (52 cross-reference, 10 analogy) across 53
  existing concept files, with 9 cohort-test registries extended.
- **5 skills forged:** tool-result-status-declaration, guard-refusal-protocol,
  intent-revision-salvage, weakest-runner-skill-check, memory-retraction-sweep.
  **5 refined:** relay-sufficiency-gate 1.2.0, cue-anchored-memory 1.2.0,
  redundancy-independence-check 1.1.0, taint-capability-narrowing 1.1.0,
  execution-grounded-selection 1.1.0.
- **An independent skill review** with 18 findings, all applied. Its three
  must-fix findings were in `guard-refusal-protocol`, whose draft told the
  agent to run the installer after a refusal.
- **A pipeline finding:** a subagent's file read can be cut short with no
  error. Every stage after triage read each abstract whole; triage did not,
  and 887 papers were never re-read in full by a later stage.
- **A pre-push ship review** by nine read-only reviewers. No blocker; 46
  findings, 2 of them major and both in skill text; 43 confirmed, 38 fixed
  (35 in five fix commits, 3 in the notes), 5 left and recorded. One major was a discard that could be
  undone without asking; the other was a wrong description, in two skills, of
  the hook that blocks staging of protected paths.

## Verification

- `npx tsc --noEmit` clean.
- `npx vitest run .college`: 181 files, 4,417 passed, 5 todo.
- Whole suite (`npx vitest run`) at `ff101c9b4`, exit status 0: 2,106 files
  passed, 8 skipped; 39,534 tests passed, 80 skipped, 7 todo; 0 failed. The
  five review-fix commits after it change text only; `tsc`, the College
  suite, the boundary audit and the skill source tests were rerun on them.
- College source-boundary audit: 2,051 files, 0 violations.
- Skills: frontmatter doctor, `validate` and `detect-conflicts` pass; the LLM
  critique stage of `skill ship` was rate-limited and did not run.
- Pre-tag gate: full suite, CI green on the pushed tip, LoaderContext and
  ProcessContext chokepoint audits, adversarial ship-review attestation.

## Engine state

- **NASA degree:** unchanged at 1.310 (dev-line ship; the NASA, MUS, ELC and
  SPICE gate steps do not apply).
- **Predecessor:** v1.49.1131 (dev-line, tag `06609ffb2`).
- **Renumber:** the reserved NASA obs#31 moves from v1.49.1132 to
  **v1.49.1133**.
