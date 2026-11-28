# v1.49.1130 — Summary

## The ship

v1.49.1130 is a dev-line release that ships the **July-2026 arXiv College
campaign**: 57 teaching concepts in seven departments, each grounded in an
arXiv paper published in July 2026 and independently fact-checked against its
abstract. It also adds 57 reciprocal back-links from existing concepts, fixes
the arXiv fetcher so a scan can reach a month that has left the newest
listings, forges 5 skills from the new concepts and refines 2 existing skills.
15 commits from the v1.49.1129 tag, not counting the release-notes and release
commits; 197 files changed, +7,012 / −295 outside the release notes, 161 of
them under `.college/departments/`.

## What shipped

- **57 College concepts:** agent-systems 31, ai-computation 2, data-science 7,
  mathematics 7, logic 3, adaptive-systems 2, electronics 5. One T1,
  `agent-relay-information-bottleneck`; the rest T2. The 19 concepts in the
  panel departments carry three language panels and a try-session.
- **Independent fact-check of all 57:** 25 clean, 32 edited, no fabricated
  paper claim, one false textbook statement corrected. The 12 concepts admitted
  on a second opinion were read again after the campaign with no defect found.
- **57 reciprocal back-links** (51 cross-reference, 6 analogy) across 49
  existing concept files, with 10 cohort-test registries extended.
- **5 skills forged:** test-oracle-independence, relay-sufficiency-gate,
  cue-anchored-memory, skill-name-provenance-check, skill-coload-plan-diff.
  **2 refined:** goal-ambiguity-gate 1.1.0, execution-grounded-selection 1.0.1.
- **scan-arxiv fetcher fix:** queries by `submittedDate` window, splits a
  window that exceeds arXiv's 10,000-result cap, paces every request and caches
  only complete pages.
- **Two small fixes:** a concept file that was a syntax error, and a test that
  failed only on Windows.
- **CI maintenance:** 24 dependency advisories cleared by a lockfile-only
  update, a type shim so the build no longer needs an optional package, one
  Clippy lint fixed, and 16 schema keys marked optional so they behave the same
  before and after the zod upgrade.

## Verification

- `npx tsc --noEmit` clean.
- `npx vitest run .college`: 167 files, 3,616 passed, 5 todo.
- Whole suite (`npx vitest run`) at `9837640da`: 2,092 files passed, 8 skipped;
  38,693 tests passed, 80 skipped, 7 todo; 0 failed.
- CI on `9837640da`: all eight jobs green, including the Ubuntu, macOS and
  Windows test legs.
- Pre-push ship review by five independent read-only reviewers: no blocker or
  major finding; six minor findings fixed before the push. A sixth reviewer
  read the CI-maintenance commits: no blocker or major finding.
- Skills: frontmatter doctor, `validate` and `detect-conflicts` pass; the LLM
  stages of `skill ship` were rate-limited and did not run.
- Pre-tag gate: full suite, LoaderContext and ProcessContext chokepoint audits,
  adversarial ship-review attestation.

## Engine state

- **NASA degree:** unchanged at 1.310 (dev-line ship; the NASA, MUS, ELC and
  SPICE gate steps do not apply).
- **Predecessor:** v1.49.1129 (dev-line, tag `41a2922e6`).
- **Renumber:** the reserved NASA obs#31 moves from v1.49.1130 to
  **v1.49.1131**.
