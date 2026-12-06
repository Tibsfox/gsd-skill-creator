# v1.49.1134 — Summary

## The ship

v1.49.1134 is a dev-line release that ships the **November-2026 arXiv College
campaign**: 67 teaching concepts in seven departments, each grounded in a paper
from the November-2026 arXiv scan and independently fact-checked against its
abstract. It also adds 67 reciprocal back-links from existing concepts, forges
2 skills and refines 8, and takes to main twelve commits made on dev after
v1.49.1133: the skill critique and its routing test now run on the Claude Code
login, the opt-in LLM call sites get the same route, and twenty earlier
campaign skills were revised. 20 commits ahead of main, not counting the
release-notes, review and release commits; 279 files changed, +11,006 / −1,079
outside the release notes, 197 of them under `.college/departments/`, 36 under
`project-claude/skills/` and 43 under `src/`.

## What shipped

- **67 College concepts:** agent-systems 26, ai-computation 4, logic 8,
  data-science 11, mathematics 7, adaptive-systems 5, electronics 6, all T2.
  The 31 concepts in the panel departments carry language panels and a
  try-session.
- **Independent fact-check of all 67:** 24 passed as written, 43 corrected,
  none withdrawn; 85 issues, 4 of them P1, all fixed before generation.
- **A second admission reader.** The 38 concepts that came in on a second
  opinion were each admitted again by a reader on another model who did not see
  the first reviewer's reasoning; that reader rejected 3 of 41.
- **Department-routed second-opinion lists,** with an assertion that every
  adjacent paper is in exactly one list.
- **67 reciprocal back-links** in 61 existing concept files: 60
  cross-references and 7 analogies.
- **Skills:** `recovery-obligation-carryover` and `pre-action-refutation-check`
  are new; eight skills gain guidance from November papers. All ten were
  reviewed twice on another model and passed the live critique with no error;
  the seven edited after the second review were read whole as committed.
- **The live critique and the routing test work.** Reviewers run through
  `claude -p` when no API key is set, the critique reviews the file on disk
  once and fails closed, and the routing test chooses from the installed skill
  catalog.
- **A `claude -p` route for the opt-in LLM call sites,** selected by
  `SC_LLM_BACKEND` (the arXiv judge by its own `--judge-backend`).
- **Twenty earlier campaign skills revised,** nineteen for portability and all
  twenty for the critique's warnings, and ten open policy items settled by the
  operator in five of them.
- **Dependencies:** `tar` overridden to 8.1.2 and `cross-spawn` moved to 7.1.2;
  the audit reports no high or critical advisory.

## Verification

- College gate: `npx tsc --noEmit` exit 0; `npx vitest run .college` 195 files,
  5,292 passed; boundary audit PASS.
- Whole suite at `1214a305b` with the skills deployed: exit 0; 40,545 passed,
  80 skipped, 7 todo.
- Skill gates on the ten: strict frontmatter doctor, mock ship,
  harness-integrity test, conflict detection, live critique (0 errors) and
  routing test.

## What to know

- 38 of the 67 concepts rest on two readers of an abstract, and the second
  reader's discrimination was not measured.
- Seven skills were edited after their second review; two of those edits
  changed what an agent may do. The ship review read them and took one back.
  They are named in the README.
- The critique's warnings on the ten skills were recorded and not applied: 55
  at the campaign's final run, 49 on the text that ships.
- The ship review ran two rounds on another model: 90 findings, 3 of them
  blockers in these notes, 49 fixed. Its last fixes were read by the author
  only. `engines` stays at Node 18 while `tar` 8 declares 22; that decision is
  the operator's.
