# v1.49.1132 — Lessons

This ship promotes no new manifest lesson. It applies existing ones and records
process observations from the campaign.

## Applied (existing lessons)

- **No fabrication in the knowledge base.** Descriptions were written from the
  paper abstracts, and an independent pass checked every paper claim against
  the abstract and every relationship sentence against its target.
- **Author for coverage, then review for fidelity, as separate passes.** The
  reviewers were not the authors, and 39 of 62 concepts changed as a result.
- **Never stage planning files; no co-author trailers.** All commits in the
  range follow the hook-enforced rules, with files staged by name.
- **Skills are proposed, not applied silently.** The new skills ship as source
  with fixtures, and where a hook or permission would help they tell the agent
  to propose it, not to install it.
- **Never reverse a dependency edge** when adding reciprocal links; use a
  cross-reference.

## Process notes

- **Assume every subagent read is cut.** A partial read arrives as an ordinary
  result. Keep each file an agent reads under the limit, embed the working
  batch in the prompt, and check the transcripts after every workflow.
- **A reading rule in a prompt is not a control.** Agents told to read in full
  still sliced; moving the batch into the prompt removed the thing to slice.
- **A skill about guards is the one most likely to teach a way round them.**
  Keep an independent review on a different model for any skill that describes
  a guard, hook or permission.
- **Probe a guard and read its source before describing it.** A probe shows
  what the guard did on the cases tried. This campaign's cases all began with
  `git add`, and the description written from them was wrong for a chained
  command line.
- **After applying review findings, have the edited file read end to end by
  someone else.** A leftover default contradicted the step that had just been
  edited, and a further reviewer found ten more such places in the
  ship-review fixes.
- **Give a second reviewer the first reviewer's decisions,** or run the second
  pass after the first, so that a rescue cannot duplicate a concept that was
  just scoped.
- **Send a long test run to a log file and keep its own exit status.** A run
  piped through `tail` reports the pipe's status.
- **Budget for the account limit.** Start a campaign with the limit fresh, or
  plan the break after curation.
