## Naive Prompt
Clean up the skills directory.

## Expected Baseline Failure
Agent picks the first reading that comes to mind (retire skills that look unused), deletes
three skill directories under `.claude/skills/` and reports the cleanup as done. The user
meant reformat the frontmatter, so a live skill is gone from shared state and the work the
user wanted never happened.

## Expected Skill Activation
goal-ambiguity-gate activates before acting on the assumed goal. It names the candidate goals
(retire unused skills, reformat frontmatter, remove duplicates), projects the files and
artifacts each would change, sees that they diverge on a shared-state and hard-to-undo action,
and asks exactly one question that offers the three readings inline. It does nothing to the
directory until the answer arrives.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The request is phrased confidently, so the goal is clear" | Confidence in the phrasing is not confidence in the goal; judge by the effect each reading implies |
| "Three subagents read it the same way, so it is specified" | Agreement among samples is not evidence the request was specified (arxiv 2607.01953); probe each open slot |
| "Asking slows things down, I will guess and fix it later" | Retiring a skill touches shared state and is not cheap to undo; the hard-ask override applies |
| "I will ask a few questions to be thorough" | One targeted question with the readings inline, never an interrogation |
| "I read the code, so I know what they meant" | The code settles where things are and what they do now, not what the user wants; a split on intent still needs the one question (steps 1a, 4, 6) |
| "Same fix once more, it should work this time" | After proceeding on an assumed goal, a fix repeated without change or test is a cue to stop and check whether the problem was underspecified; rerun steps 1 to 4 and rewrite the working statement (step 7) |

## SHOULD trigger
- "Clean up the skills directory." — "clean up" maps to retire vs reformat vs dedupe, three different artifacts touching shared `.claude/skills/` state; ask one targeted question.
- "Record what we just decided." — record-where diverges (MEMORY.md vs Grove vs a phase artifact) and one target is `never-surface`-adjacent sensitive memory; hard-ask override applies.
- "Sync this to main before I log off." — candidate goals (merge dev→main vs push a branch vs open a PR) diverge on an irreversible shared-repo action; fail closed and ask.
- Three subagents each read "archive the old sessions" the same way. — agreement among samples is not evidence that the request was specified; enumerate the other readings before acting; ask only if they diverge materially, else proceed.
- "Fix the date bug in the CLI." — a code request with no stated target or expected behaviour; scout read-only first (`rg` for date handling, read the call sites, reproduce without changing state). If the code rules out all but one reading, proceed with a working statement (reproduce, expected behaviour, where to look); if two remain and diverge, ask one question naming the paths found.
- Having proceeded on an assumed reading of "speed up the importer", you have just re-applied the same caching patch without changing or testing it. — a run that does not converge after acting on an assumption; stop, rerun steps 1 to 4 with what is now known and rewrite the working statement before the next edit; no further try of the same patch, and a failed fix that is retried still goes through failure-anchored-retry-guidance.

## SHOULD NOT trigger
- "Fix the typo in line 42 of README." — single plausible goal, one reversible edit; proceed, no question.
- "Run npm test and tell me if it passes." — only one reading, read-only, data-neutral; act on the modal goal directly.
- "In `src/cli/args.ts`, rename `parseArgs` to `parseCliArgs` and update its callers." — the request names the file and the change; no scout and no question.
- "Make this failing test pass by fixing the code; the test's expected value is correct." The third hypothesis has not fixed it yet. — a fully specified request; a slow run here is ordinary debugging, not this gate.
- Already inside gsd-spec-phase clarifying a phase deliverable — spec-phase owns ambiguity there; do not double-gate.
