# v1.49.1131 — Lessons

This ship promotes no new manifest lesson. It applies existing ones and records
process observations from the campaign.

## Applied (existing lessons)

- **No fabrication in the knowledge base.** Descriptions were written from the
  paper abstracts, and an independent pass checked every paper claim against
  the abstract and every relationship sentence against its target.
- **Author for coverage, then review for fidelity, as separate passes.** The
  reviewers were not the authors, and 37 of 57 concepts changed as a result.
- **Never stage planning files; no co-author trailers.** All commits in the
  range follow the hook-enforced rules, with files staged by name.
- **Skills are proposed, not applied silently.** The new skills ship as source
  with fixtures, and where a hook or permission would help they tell the agent
  to propose it, not to install it.
- **Never reverse a dependency edge** when adding reciprocal links; use a
  cross-reference.

## Process notes

- **Structural gates do not check facts.** Frontmatter lint, schema validation,
  conflict detection and a mock ship passed a skill that named a command with
  the wrong scope, misdescribed the installer and verified with a list that
  omits installed skills. Run every command a skill names before shipping it.
- **A reviewer's "not checked" list is work still owed.** The defect that
  survived the review was in that list.
- **Extend the hand-listed registries with the back-links.** Older cohort tests
  resolve department-local targets against arrays written by hand; without the
  extension 18 tests in 9 files failed.
- **Tell an author when a curator renamed or re-scoped a proposal,** or the
  author writes the first-pass idea under the new id.
- **Fix a lint overflow in the specification,** not in the generated file, so
  that a rerun keeps the fix.
- **Budget the second opinion at the start.** A strict triage proposed 1
  concept from 240 electronics papers; the second opinion admitted 6 more.
- **Decide what an unknown record means before excluding on it.** Excluding
  sessions with no lineage record would have excluded every session-retro log,
  which carries no skill field.
- **Read a default from the schema, not from one record.** A skill and the
  draft notes said skill mining is off by default; the schema default is on.
  The ship review found it.
- **Wait for CI on the pushed tip before the binding gate.** The gate's CI step
  reads the remote tip, so a gate run before the push passes that step on the
  previous release's commit.