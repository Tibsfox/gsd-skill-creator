# v1.49.1135 — Retrospective

## What went right

- **A settled baseline first.** Checking the register of earlier decisions
  against the tree corrected two stale claims before any reviewer started.
- **One upstream digest.** Every unit cited the same page of Claude Code and
  gsd-core facts.
- **Evidence-bound review.** Whole-file reads, `file:line` citations and quoted
  evidence, then verification of every finding above low severity on a
  different model: 132 confirmed, 23 partly, 1 refuted.
- **Test-first fixes.** 51 findings, each red at the baseline and green after.
- **Guards went to the operator before they changed,** and four changes were
  approved on 2026-12-07.
- **Three earlier open items closed:** the Node floor, the tracked mock status
  files and the self-modification guard matching scratch paths.

## What went well in process

- **Labelled cases in many surface forms** for the guards, so a defect in the
  path reader showed as a count of failing cases.
- **Cut reads were caught and redone.** Six lesson-triage agents had their
  reads cut; their clusters, and nine more first set aside as research content,
  were triaged again with the text inline.
- **The audit record was corrected in commits of its own** where commit bodies
  or earlier counts were wrong.
- **Unfixed security findings stayed generic** in the public record.

## What to watch

- **Sampled coverage.** Seventeen of the 35 units reached the cap.
- **Unverified low findings:** 185 in the workplan.
- **The approved guard changes needed follow-up fixes:** read-only copies out of
  a protected directory were blocked, and the emoji rule hid a selector after
  ASCII symbols.
- **Single-pass lesson statuses.** The 197 recurring statements were each read
  by one agent, and 5,199 lessons were not triaged.
- **Live-state writes from tests.** The save-work-state hook test had been
  overwriting the repository's work state on every suite run.
- **Commit subjects cut at 72 characters** mid-phrase in three commits.
