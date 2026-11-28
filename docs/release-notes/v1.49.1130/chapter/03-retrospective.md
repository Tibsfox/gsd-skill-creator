# v1.49.1130 — Retrospective

## What went right

- **Curation against the real files.** Curators had to open the source file of
  every close neighbour before admitting a proposal. That cut 102 proposals to
  45 (the other 12 concepts came from the second-opinion pass) and kept out
  near-duplicates, the weakest part of June's corpus.
- **Deterministic generation.** Authoring agents returned content only, and a
  generator wrote the concept files, try-sessions, barrels, cohort tests and
  `DEPARTMENT.md` rows. No id, barrel or test drift had to be repaired.
- **No fabricated paper claim.** The fact-check of all 57 concepts found none.
  The one serious finding was a false textbook generalisation in a try-session
  hint, which was corrected.

## What went well in process

- **Independent review at each step.** The fact-check, the back-link review and
  the skill review were each done by a reader who had not written the text.
  Each found things to fix: 32 concepts edited, 13 back-link sentences
  replaced, 14 skill findings addressed.
- **The rescue was challenged twice.** The 12 concepts admitted on a second
  opinion were challenged for admission during the fact-check and read again in
  full after the campaign; no defect was found.
- **The ship review earned its place.** Five read-only reviewers, one lens
  each, found no blocker or major defect and six minor ones, among them two
  fetcher behaviours and a test that did not pin the rule it was named for.
  All six were fixed before the push.
- **Every commit was gated.** Each College commit passed `tsc` and
  `vitest .college`, with no planning files staged and no co-author trailers.

## What to watch

- **The rescued concepts rest on thin judgement.** Each was admitted by one
  rescuer and kept by one reviewer, and the second look was not a domain
  expert's.
- **The skills did not pass their full gate.** The LLM critique and
  test-triggering stages of `skill ship` were rate-limited, and the skills are
  not published.
- **Reviewers lacked author lists** and removed author names from six
  descriptions; the names have not been restored.
- **Five skills named as neighbours by tracked skill files have never been
  committed** to the repository.
- **CI had not run for four months.** The first run of this release failed in
  four jobs for reasons outside the release: 24 new dependency advisories, a
  withdrawn binary download that broke the build on Linux, and a new Clippy
  lint. All three were fixed forward, and the zod upgrade among them needed 16
  schema keys marked optional to keep their behaviour.
- **A fresh Linux install no longer gets the embedding model package,** because
  the pinned `onnxruntime-node` downloads a GPU binary that is gone. Embeddings
  then use the heuristic fallback. The pin has not been changed.
