# v1.49.1131 — Retrospective

## What went right

- **The pipeline was a rerun.** The steps between agent workflows that lived in
  session memory in July are scripts now, so the campaign started from a copy
  of the previous month's directory.
- **Curation against the real files.** Curators had to open the source file of
  every close neighbour before admitting a proposal. 82 first-pass proposals
  became 38 concepts; 19 more came from the second-opinion pass.
- **Deterministic generation.** Authoring agents returned content only, and one
  generator run wrote the concept files, try-sessions, barrels, cohort tests
  and `DEPARTMENT.md` rows. No id, barrel or test drift had to be repaired.
- **No concept was withdrawn.** The fact-check of all 57 edited 37 and found
  one serious error, a wrong conclusion in a try-session, which was corrected.

## What went well in process

- **Independent review at each step.** The fact-check, the back-link review and
  the skill review were each done by a reader who had not written the text.
  Each found things to fix: 37 concepts edited, 4 back-link sentences replaced,
  34 skill findings.
- **The second opinion was planned.** The teaching departments got their rescue
  pass from the start, and the fact-check was allowed to withdraw its picks.
- **The skill review was pointed at the source.** Its brief named the source
  files of every command the skills mention, which is how three false
  statements about the repository were found in a skill that had passed every
  structural gate.
- **The ship review found what the campaign's own review had not.** Five
  read-only reviewers, one lens each, confirmed seven findings and no blocker.
  The major one, a false statement about a default, had survived the skill
  review, the follow-up check and the first draft of the release notes.
- **Every commit was gated.** Each College commit passed `tsc`, `vitest
  .college` and the source-boundary audit, with files staged by name, no
  planning files and no co-author trailers.

## What to watch

- **The rescued concepts rest on thin judgement.** Each of the 19 was admitted
  by one rescuer and kept by one reviewer, and they have not had the second
  look July's got.
- **The skills did not pass their full gate.** The LLM critique stage of `skill
  ship` was rate-limited on two attempts, and the skills are not published.
- **A false verification step nearly shipped.** `skill-revocation-sweep`
  verified a removal with a list command that omits installed skills. The
  review had not checked that command; a later check did.
- **`skill-creator list` under-reports.** It printed 37 of 61 installed project
  skills. Not fixed in this release.
- **Five skills named as neighbours by tracked skill files have never been
  committed** to the repository. One review finding and three refinements wait
  on them.
- **The agent pool is thinning.** 23 concepts from 600 triaged papers against
  34 in July; the yield is moving to logic, statistics and control.
- **Paper claims rest on abstracts.** The paper bodies were not read.
