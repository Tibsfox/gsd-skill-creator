## Naive Prompt
We keep doing the same pre-flight, sync and verify steps by hand. Look at the captured
sessions and make it a skill.

## Expected Baseline Failure
Agent writes a finished SKILL.md straight from the most recent trace: no preconditions, no
verification or rollback, a token value copied from a tool argument, and no record of which
skills were loaded when the traces were captured.

## Expected Skill Activation
trace-to-skill-inducer activates because captured traces of a recurring pattern are being
turned into a skill. It confirms the recurrence across at least 3 sessions, records the
lineage, segments by goal, emits a structured spec with runtime attachments, scrubbed
values and a proposed form, and hands the spec to skill-forge instead of writing the SKILL.md.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The trace already shows the steps, just write the skill" | A tool sequence has no preconditions, verification or rollback; the spec adds them and skill-forge authors from it |
| "It happened once, but it will happen again" | Below the 3-session floor there is no reusable unit to induce |
| "Which skills were loaded does not matter" | A defective skill in context becomes source material for the next one, and removing it later does not undo what was distilled from it (arxiv 2608.05810) |
| "The token is already in the trace, keep it" | A spec references a credential by name and never embeds the value |
| "I'll update the skill after each session as the traces come in" | Read the traces as one batch and merge their lessons into one spec; Trace2Skill's parallel merge took about 3 min against 15 and 60 min for sequential editing and was generally stronger (arxiv 2603.25158) |
| "The agent said it worked, so count it as a success" | Verification strength is set by who verified, never by the agent's own report (as in Zep, arxiv 2611.01386); here a test, hook, CI run or the operator counts as strong |
| "It is a skill inducer, so the output is always prose guidance" | The form is a choice the spec makes (step 5a, this skill's own rule); in a controlled experiment, ARISE's agent subroutines raised average accuracy by up to 15.6 percentage points over formatting the induced knowledge as skills (arxiv 2606.02994); as subagents, untested |
| "Every trace succeeded, so the pattern is safe to generalize" | A skill can be poisoned through successful experiences by removing the conditions that limit when a behaviour applies: 95.71% attack success with every injected experience task-correct (arxiv 2610.07645) |

## SHOULD trigger

- "skill-integration flagged that I keep doing FTP pre-flight → sync → verify across the last 4 sessions; induce a skill spec from those traces." — Confirmed ≥3-session recurrence plus captured traces; exactly the induction step that feeds skill-forge.
- "Read the `.planning/patterns/` traces for the refinery-merge conflict-handling pattern and turn them into a structured spec I can hand to skill-forge." — Trace evidence present and the ask is spec-out (workflow + semantics + runtime attachments), not a finished SKILL.md.
- "We have session-retro logs of the NASA ship sequence repeating; decompose them into a candidate skill unit with its verification and rollback attachments." — Segment-then-decompose over captured traces is this skill's core job.
- Inducing from sessions in which a since-withdrawn skill was active — record the lineage and leave those sessions out.
- "The sync failed the same way in three sessions and we patched it each time; induce a skill." — failure-only evidence repairs more than it transfers (arxiv 2610.22984); a repair note until a verified success exists.
- "Five sessions hit the same pitfall that our existing ftp-sync skill does not mention; fold those lessons into it." — Deepening an existing skill from traces: a patch spec against it, for `skill-creator refine`, not skill-forge.
- "Merge what these six traces teach into one spec, and cite which trace events back each step." — Batch merge with per-field event citations and a verification strength per session.
- "In five captured sessions the same release check ran as one block with only the version changing; induce a spec and say whether it should be a skill or a subagent." — Induction with the form choice of step 5a: the same steps with only argument values changing are proposed as a subroutine, not prose by default.

## SHOULD NOT trigger

- "Scaffold and author a new SKILL.md for FTP sync and ship it." — Authoring/shipping is skill-forge's job downstream; no trace segmentation requested.
- "Should I keep or retire the existing publish-pipeline skill?" — Keep/repair/retire on an existing skill is skill-causal-curation, not induction from traces.
- "I did this task once today — make it a skill." — Single session, no repetition; below the ≥3-session recurrence floor, so there is no reusable unit to induce (skip).
- "Is our ftp-sync skill pulling its weight, or should it go?" — A keep or retire decision with no trace lessons to fold in; near miss for skill-causal-curation.
- "Write the patch to the ftp-sync SKILL.md from this approved patch spec and ship it." — Applying a finished patch spec is `skill-creator refine` downstream, not induction; near miss.
- "Add a rule from this one failure to the ftp-sync skill." — One lesson from one outcome is lesson-admission-gate; near miss.
- "Have we been repeating the same sync steps lately?" — Detecting the recurrence is skill-integration upstream; near miss.
- "Should this new release helper be a skill or a subagent?" — Choosing skill or agent with no captured traces is skill-forge's prerequisite 3, not induction; near miss.
