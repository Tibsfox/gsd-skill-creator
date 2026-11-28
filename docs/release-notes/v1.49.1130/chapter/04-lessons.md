# v1.49.1130 — Lessons

This ship promotes no new manifest lesson. It applies existing ones and records
process observations from the campaign.

## Applied (existing lessons)

- **No fabrication in the knowledge base.** Descriptions were written from the
  paper abstracts, an independent pass checked every paper claim against the
  abstract, and a deterministic check confirmed that every number in the 33
  abstract-only descriptions appears in the cited abstract.
- **Author for coverage, then review for fidelity, as separate passes.** The
  reviewers were not the authors, and 32 of 57 concepts changed as a result.
- **Never stage planning files; no co-author trailers.** All commits in the
  range follow the hook-enforced rules.
- **Skills are proposed, not applied silently.** The new skills ship as source
  with fixtures, and the one that concerns hooks tells the agent to propose a
  hook, not to install one.

## Process notes

- **A strict triage starves teaching departments.** Mathematics and electronics
  needed a second-opinion pass over the papers marked adjacent. Plan it from
  the start, and challenge its picks during the fact-check.
- **Rebuild the concept inventory between generator runs,** or generate every
  specification in one run. Otherwise a relationship to a concept written by
  the earlier run is dropped with only a warning.
- **Give reviewers the same fields the authors had.** Without the author lists
  the reviewers removed names they could not verify.
- **Test the empty result.** The fetcher treated the server error at arXiv's
  10,000-result cap as the end of the listing, so an older month looked empty.
- **Run the validator, not only the lint.** A frontmatter value with a colon
  followed by a space passed the frontmatter doctor and failed `validate`.
- **Never reverse a dependency edge** when adding reciprocal links; use a
  cross-reference.
- **Run CI before starting a ship.** The lanes had not run for four months, so
  three unrelated breaks surfaced at the last step.
- **Compare versions when a security upgrade lands.** The suite caught the zod
  behaviour change in 1 of the 16 schema keys it affected; probing the old and
  new versions side by side found the rest.
- **A clean-checkout check has to do its own install.** Only a fresh `npm ci`
  shows what CI will install.
- **A test must fail when its rule is removed.** The fetcher test named for
  the never-cache rule stayed green with the rule deleted; its replacement was
  checked by removing the guard.
