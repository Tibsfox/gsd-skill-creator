# v1.49.1132 — Retrospective

## What went right

- **The pipeline was a rerun.** The campaign started from a copy of August's
  scripts. The stages stayed the same; what changed was how agents are given
  their input, after the read truncation was found.
- **Curation against the real files.** Curators had to open the source file of
  every close neighbour before admitting a proposal. 96 first-pass proposals
  became 43 concepts; 19 more came from the second-opinion pass.
- **Deterministic generation.** Authoring agents returned content only, and one
  generator run wrote the concept files, try-sessions, barrels, cohort tests
  and `DEPARTMENT.md` rows. No id, barrel or test drift had to be repaired.
- **No concept was withdrawn.** The fact-check of all 62 edited 39 and found
  eight serious errors, all in textbook statements or worked examples, which
  were corrected.

## What went well in process

- **Independent review at each step.** The fact-check, the back-link review and
  the skill review were each done by a reader who had not written the text.
  Each found things to fix: 39 concepts edited, 2 back-link sentences replaced,
  18 skill findings.
- **The read truncation was found and measured.** A checker now reads agent
  transcripts after every workflow, and the working batch travels in the
  prompt. The flags it raised on later stages were read by hand.
- **The skill review was on a different model and pointed at the source.** It
  found three must-fix defects in `guard-refusal-protocol`, a skill that had
  passed every structural gate.
- **Hook behaviour was probed, not assumed.** Sample payloads piped into the
  hook script corrected a false claim in two skill drafts before the skill
  review. The probe was not enough: see What to watch.
- **The ship review read the skills whole.** Two reviewers read all ten skill
  files end to end against the hook and installer sources and found both
  major defects, and a further reviewer read the fixes.
- **Every commit was gated.** Each College commit passed `tsc`, `vitest
  .college` and the source-boundary audit, with files staged by name, no
  planning files and no co-author trailers.

## What to watch

- **Triage rests on cut reads.** The triage stage ran before the fix, and no
  triage run is shown to have read full abstracts. 887 papers were never
  re-read in full by a later stage.
- **Data-science had no second-opinion pass.** 58 adjacent papers were not
  reread.
- **The rescued concepts rest on thin judgement.** Each of the 19 was admitted
  by one rescuer and kept by one reviewer.
- **The skills did not pass their full gate.** The LLM critique stage of `skill
  ship` was rate-limited, and the skills are not published.
- **Five skills named as neighbours by tracked skill files have never been
  committed** to the repository. One deferred refinement waits on them.
- **The account usage limit can stop a campaign mid-stage.** It cost eleven
  hours and one workflow's results.
- **Paper claims rest on abstracts.** The paper bodies were not read.
- **A corrected claim about a guard was still wrong.** Every probe case began
  with `git add`, so the claim written from the probe described those cases
  and not the hook, which inspects only the first git command on a command
  line. The two skills now say what the source does. The hook is unchanged,
  and changing it is the operator's call.
- **Fixes need a reader too.** The first round of ship-review fixes had nine
  places where a fix was incomplete or went too far, and the second round
  had one.
