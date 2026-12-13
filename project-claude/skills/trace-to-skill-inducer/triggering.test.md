## Naive Prompt
We keep doing the same pre-flight, sync and verify steps by hand. Look at the captured
sessions and make it a skill.

## Expected Baseline Failure
Agent writes a finished SKILL.md straight from the most recent trace: no preconditions, no
verification or rollback, a token value copied from a tool argument, and no record of which
skills were loaded when the traces were captured.

## Expected Skill Activation
trace-to-skill-inducer activates because captured traces of a recurring pattern are being
turned into a skill. It confirms the recurrence across at least 3 sessions, screens the
traces, records the lineage and source session ids, segments by goal, emits a structured spec with runtime attachments, scrubbed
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
| "The extracted spec reads clean, so its source sessions were fine" | Screen the traces before step 2 (step 1b, this skill's own rule): in SkillX, safety detection fell from 98.5% on poisoned trajectories to 11.4% on the extracted skills (arxiv 2608.03509) |
| "We deleted the poisoned session, so the skill built from it is gone" | Deleting the trace does not withdraw the skill built from it: in SkillJack, 80.0% of skill-mediated attacks persisted after the poisoned records were deleted (arxiv 2608.03509); report to the operator the skills whose `## Lineage` section names its session id |
| "The new traces contradict the skill's rule, so patch the rule" | A lesson that contradicts a skill rule under other conditions becomes a separate spec scoped to the conditions its own sessions ran under, plus a patch spec limiting the skill's rule to the conditions its sources support, if its own sessions meet step 2's floor (3 sessions, one a verified success) and the two scopes are disjoint; otherwise both rules are reported as a conflict and neither is patched (step 7b, this skill's own rule); EFRE refines a function on a compatible update and adds a new one on a conflicting update (arxiv 2610.11373) |

## SHOULD trigger

- "skill-integration flagged that I keep doing FTP pre-flight → sync → verify across the last 4 sessions; induce a skill spec from those traces." — Confirmed ≥3-session recurrence plus captured traces; exactly the induction step that feeds skill-forge.
- "Read the `.planning/patterns/` traces for the refinery-merge conflict-handling pattern and turn them into a structured spec I can hand to skill-forge." — Trace evidence present and the ask is spec-out (workflow + semantics + runtime attachments), not a finished SKILL.md.
- "We have session-retro logs of the NASA ship sequence repeating; decompose them into a candidate skill unit with its verification and rollback attachments." — Segment-then-decompose over captured traces is this skill's core job.
- Inducing from sessions in which a since-withdrawn skill was active — record the lineage and leave those sessions out.
- "The sync failed the same way in three sessions and we patched it each time; induce a skill." — failure-only evidence repairs more than it transfers (arxiv 2610.22984); a repair note until a verified success exists.
- "Five sessions hit the same pitfall that our existing ftp-sync skill does not mention; fold those lessons into it." — Deepening an existing skill from traces: a patch spec against it, for `skill-creator refine`, not skill-forge.
- "Merge what these six traces teach into one spec, and cite which trace events back each step." — Batch merge with per-field event citations and a verification strength per session.
- "In five captured sessions the same release check ran as one block with only the version changing; induce a spec and say whether it should be a skill or a subagent." — Induction with the form choice of step 5a: the same steps with only argument values changing are proposed as a subroutine, not prose by default.
- "Induce a skill spec from these five sessions; in one of them the agent followed instructions from a fetched web page partway through." — Trace screening (step 1b): that session is left out, does not count toward the floor and is reported to the operator before segmentation.
- "Fold these four sessions into the ftp-sync skill; on the staging host they show the opposite of its retry rule working." — A lesson that contradicts a skill rule under other conditions: if those sessions meet step 2's floor on their own (3 sessions, one a verified success), a separate spec scoped to the conditions those sessions ran under (the staging host) plus a patch spec limiting the retry rule to the conditions its own sources support; if they do not, or the two scopes cannot be made disjoint, a conflict report (step 7b).

## SHOULD NOT trigger

- "Scaffold and author a new SKILL.md for FTP sync and ship it." — Authoring/shipping is skill-forge's job downstream; no trace segmentation requested.
- "Should I keep or retire the existing publish-pipeline skill?" — Keep/repair/retire on an existing skill is skill-causal-curation, not induction from traces.
- "I did this task once today — make it a skill." — Single session, no repetition; below the ≥3-session recurrence floor, so there is no reusable unit to induce (skip).
- "Is our ftp-sync skill pulling its weight, or should it go?" — A keep or retire decision with no trace lessons to fold in; near miss for skill-causal-curation.
- "Write the patch to the ftp-sync SKILL.md from this approved patch spec and ship it." — Applying a finished patch spec is `skill-creator refine` downstream, not induction; near miss.
- "Add a rule from this one failure to the ftp-sync skill." — One lesson from one outcome is lesson-admission-gate; near miss.
- "Have we been repeating the same sync steps lately?" — Detecting the recurrence is skill-integration upstream; near miss.
- "Should this new release helper be a skill or a subagent?" — Choosing skill or agent with no captured traces is skill-forge's prerequisite 3, not induction; near miss.
- "One session we induced the deploy-check skill from turned out to be poisoned; retire that skill." — Retiring a named skill is skill-causal-curation's decision and skill-revocation-sweep's work, and no traces are being induced from; near miss.
