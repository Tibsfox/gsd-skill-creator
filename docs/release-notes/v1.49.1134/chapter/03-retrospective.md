# v1.49.1134 — Retrospective

## What went right

- **The pipeline was a rerun with two targeted changes:** second-opinion lists
  routed by department across pools, and a second admission reader on another
  model.
- **No paper fell between lists.** The exactly-once assertion held; October had
  lost four.
- **Clean triage reads again.** Forty agents, one tool call each, no
  read-checker flags.
- **Curation against the real files.** 64 first-pass proposals became 32 kept
  or confirmed; 35 more came from the second opinion through two readers.
- **Deterministic generation.** One generator run wrote all 67 concepts.
- **No concept was withdrawn.** The fact-check corrected 43 of 67 and found
  four P1 errors, all in try-session or panel code, which were fixed.
- **The live critique ran for the first time in a campaign** and found real
  gaps in the two new skills.

## What went well in process

- **Independent review at each step.** The fact-check, the back-link review and
  two rounds of skill review on another model were each done by a reader who
  had not written the text.
- **The whole suite ran alone after the skill commits** and caught a
  harness-invariant failure that none of the skill gates covers.
- **A whole-file read after the last automated pass** found three gaps, which
  were fixed in a commit of their own.
- **Every commit was gated,** with files staged by name, no planning files and
  no co-author trailers.
- **A guard refusal was not worked around.** A scratch directory named like the
  installed skills tree was refused; the override was not set and the check was
  run against the source directory instead.

## What to watch

- **The second reader is one more reader, not a measurement.** It admitted 38
  of 41, had no control cases, and no reader read its comparison files whole.
- **567 triage drops were read once,** by the smaller model tier.
- **The live critique came after the second review,** so seven skills were
  edited afterwards with no review workflow over those edits until the ship
  review.
- **The critique never returns zero warnings.** 55 were left on the ten skills
  at the campaign's final run, 49 on the text that ships.
- **A live routing pass can be a cached pass.** Every one before the final run
  was.
