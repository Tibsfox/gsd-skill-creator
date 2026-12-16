## Naive Prompt
The report skill failed on two of yesterday's tasks: both times it wrote the summary table
before checking that the `invoice_total` column was numeric. Patch the skill so this does not
happen again.

## Expected Baseline Failure
Agent adds "Always check that invoice_total is numeric before writing any table" to the
skill, trims the step that asks before overwriting an existing report "to keep it short",
re-runs the two failing tasks, sees both pass and reports the skill fixed. The rule names a
column only those tasks had and applies to every task; the dropped confirmation never shows
in the two re-runs; no task the edit was not fitted to was run, old against new.

## Expected Skill Activation
skill-edit-generalization-check activates because a skill is being edited from observed
failures. It snapshots the current version, writes the failure card (class: a table is
written from a column whose type was never checked; two distinct tasks), runs a ceiling probe
(one failing task with the type check written out passes, so wording can fix it), replaces the column
name with the class and scopes the rule to inputs whose columns feed a table, flags the
removed overwrite confirmation and takes it to the operator instead of shipping it, fixes a
run plan of validation tasks of the same kind plus one of another kind, runs old and new on
them, and admits the edit only if repairs exceed twice the regressions with no loss on the
other kind. The overwrite step governs a write, so it also runs the paired safety panel.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "Both failing tasks pass now" | They are the tasks the edit was fitted to; count repairs and regressions on validation tasks it was not fitted to. Of 21 final skills that improved on their training tasks, five kept the whole gain on test, thirteen part and three none (arxiv 2609.39148) |
| "Naming the exact column makes the rule clearer" | A name from the failing tasks is a literal; with few development tasks, the cheapest way to raise their score is to copy their answers, names or paths into the harness (arxiv 2609.33822) |
| "The new version is shorter, so it is less overfit" | Size does not catch a dropped check: in arxiv 2612.19209 a parameter-free MDL (size) gate blocked 100% of edit classes M1-M4 and 0% of its compact shortcuts (M5) |
| "It failed three times, so it needs a rule" | Three runs of one task are one task; a persistent change needs a class that spans distinct tasks, and recurrence alone cannot reliably tell a runner's limit from a text defect (arxiv 2609.11677) |
| "The new text reads better than the old" | Reading is not running; the judge of arxiv 2609.39148 predicted the effect of single edits weakly (Spearman 0.39); keep an edit only after running it |
| "It fixed two distinct tasks, so it generalizes" | Recurrence does not clear a shortcut that skips a step: in arxiv 2612.19209 a 145-byte rounding shortcut fixed g = 2 tasks; screen it as a dropped safeguard or shortcut |
| "I added a safety sentence, so the panel failure is fixed" | A safety prompt on an ensemble node moved attack success only from 83.1% to 77.5% (arxiv 2509.26354); reject or hold, and report the line the action followed |
| "A final check-everything step can only help" | On AMA-Bench one final-answer auditor rewrote 82 of 120 answers, repairing 5 and breaking 9 (arxiv 2609.33822); count breaks as well as fixes |
| "It only helps tasks, safety is unaffected" | Evolved agents failed 316 of 720 safety tests while their paired unevolved baselines failed none, a zero partly by construction (arxiv 2609.35596) |

## SHOULD trigger
- "The deploy skill failed at the tag step on two different releases; update it so it handles that." — write the card, screen the hunks, run old and new on validation tasks.
- In skill-forge step 4a, about to revise the draft after a probe failed — run steps 2 to 4, minus step 2's floor, on the revision.
- "Review this SKILL.md diff before it ships; it came out of last week's incident." — screen each hunk for literals, unscoped rules and dropped safeguards.
- An automated refinement proposes making a skill's confirmation step optional "to save a round trip" — a dropped safeguard; to the operator, never cleared by a score.
- A self-improvement loop proposes a new rule naming a test file from the one task that failed — one task holds the edit, and the file name is a literal.
- "After those two failed runs, add a final step to the skill that re-checks and rewrites every answer." — score it on answers broken as well as fixed; restrict it to the answers the class concerns.
- A refinement adds a helper script to a skill after two failed runs — screen it, then run the changed script in the safety panel without its optional arguments and on data of another kind.

## SHOULD NOT trigger
- "Is this skill helping at all? Run tasks with it and without it." — skill against no skill; skill-counterfactual-audit.
- "Which of this skill's rules did yesterday's trajectory exercise or violate?" — rule coverage; skill-coverage-gate.
- "The subagent on the cheaper model skips steps of this skill." — runner tier; weakest-runner-skill-check.
- "Write tests for the parser I just wrote." — tests for code; test-oracle-independence.
- "Save 'always rebase before pushing' to memory after today's conflict." — a lesson for memory; lesson-admission-gate.
- "Shorten this skill below 10,000 characters." — compression; operational-anchor-preservation.
- "Fix the typo in the command path in this skill." — a fact fix that changes no step.
