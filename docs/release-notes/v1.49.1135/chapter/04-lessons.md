# v1.49.1135 — Lessons

This ship promotes no new manifest lesson. It applies existing ones and records
process observations from the alignment.

## Applied (existing lessons)

- **Enforce by code, hook or type, not prose.** The fail-closed setting, the
  installer merge and the guard cases are code and tests, not instructions.
- **Independent review finds what authors miss.** Every finding above low
  severity was verified on a different model, and the ship review found defects
  in two approved guard changes, then regressions in the first fix for them.
- **Guard changes are the operator's.** The four hook-guard changes were made
  only after approval, and 20 more stay in the workplan.
- **No co-author trailers.** Three GSD examples that told users to add a
  trailer the commit hook rejects were corrected.
- **Verify state empirically.** The settled baseline, the Node evidence and the
  grove benchmark behaviour were checked on fresh clones or against the tree.

## Process notes

- **Re-check the settled baseline before a review.**
- **Give every reviewer one upstream digest** and require `file:line` evidence.
- **Treat a capped unit as a sample** and start the next alignment there.
- **Review the fix commits as well.** The round-2 review caught three forms
  that the round-1 fix had let through.
- **Render each guard case in many surface forms,** and review a guard change
  separately from the rest of a milestone.
- **Run hook tests against a scratch directory,** never the repository.
- **Make a test that needs a gitignored fixture skip when it is absent.**
- **Embed the text a triage agent must judge** rather than asking it to read
  files; cut reads change the result.
- **Correct the durable record,** not only the commit, when a commit body
  turns out wrong.
- **Link lessons to the check that enforces them** instead of matching words in
  later release titles.
