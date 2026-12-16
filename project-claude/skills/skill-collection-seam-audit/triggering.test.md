## Naive Prompt
We added a dozen skills this month. Before we cut the release, make sure the skill library is in good
shape.

## Expected Baseline Failure
Agent runs the frontmatter check and validate on each skill file, sees every file pass, tries a few
requests that each name one skill's own topic, sees the expected skill load each time, and reports the
library healthy. It never compares skills with each other. Two new skills both claim the moment before a
commit and load together for one request, one body points to a references file that the install step
does not deploy, and a new description that says only "helps with memory quality" pulls in on unrelated
memory requests. The agent may also suggest deleting skills because there are "too many".

## Expected Skill Activation
skill-collection-seam-audit activates because the library is being audited as a whole before a release.
It runs the static pass (anchors in source and deployed copy, load size, triggers with no observable
condition, overlapping pairs, mis-sized and never-activated skills), writes paraphrase, hard-negative and
ownership probes for the suspect pairs before any run, routes them through a description-only subagent in
two arms that differ in one property, reports counts per channel with audit and direct rates apart, and
proposes fixes one seam at a time in principle order for the operator to apply, editing nothing itself.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "Every file passes the frontmatter check and validate" | Per-file checks cannot see a seam between files. With overlapping lanes, reported duplicate ownership rose from 0/16 to 14/16 in candidate-ownership audits (arxiv 2609.13321) |
| "I tried a request per skill and each routed correctly" | Positive-only tasks hide competition between skills: on the positive-task ladder an alias and a deleted lane boundary each produced a 0pp adjacent accuracy change (arxiv 2609.13321). Probe with paraphrases and hard negatives |
| "Add a 'not for X' line to both skills" | A label describes the boundary without making it observable. Prose not-for labels in an unmanaged N16 collection lowered valid-only accuracy from 0.910 to 0.857 (arxiv 2609.13321). Restate the trigger as a condition the router can see |
| "Accuracy barely moved, so the vague trigger is harmless" | Bland triggers sent 27 paired tasks into routing conflict and none out, and loaded tokens rose from 552 to 2,061 (3.7x), while accuracy moved only -3.1pp (arxiv 2609.13321). Count conflicts and tokens |
| "14 of 16 audits flagged a conflict, so it fails most of the time" | The audit is a diagnostic. In the same study direct-execution violations moved only 0/32 to 3/32 (p = .25); report the two rates in separate fields (arxiv 2609.13321) |
| "We have too many skills; cut some" | Skill count alone showed no monotone accuracy trend over N4, N16 and N64 (arxiv 2609.13321). Report the seam, not the size |
| "The re-run probe improved, so the fix works" | The re-run uses a stand-in router and tasks the fix's author may have fitted. In ASGM an evolved Reproducer role wrote a check that contradicts the hidden tests and the Coding role then fitted the wrong check (arxiv 2612.12732). Check the set-aside tasks, then compare with real activation records |
| "The fix did not help, so try a different fix" | First write what the diff actually changed beside the finding's label. Keeping diagnosis apart from implementation means a failed change points either to a wrong diagnosis or to a wrong implementation (arxiv 2612.12732) |

## SHOULD trigger
- "Before the release, check the skill library for overlaps and broken references."
- "Two skills both load whenever I ask to prepare a commit; which one should own that?"
- "Which of our installed skills never activate?"
- "We reworded ten skill descriptions; did routing between them get worse?"
- "Several skills changed this release; check whether any of them now spans two regimes or has nothing of its own."
- "A skill body points to a references file; does the deployed library still resolve it?"

## SHOULD NOT trigger
- "Is it safe to load these two skills together on this task?" — co-load safety; skill-coload-plan-diff.
- "Which skills should I load for this task, and in what order?" — one task's loadout; generative-skill-composition.
- "Record that skill A depends on skill B." — a typed edge; typed-skill-graph-selection.
- "Fix the tools array in this agent's frontmatter." — one file's frontmatter; skill-frontmatter-doctor.
- "Should we retire this one skill?" — a keep or retire decision; skill-causal-curation.
- "Write a new skill for release notes." — authoring one skill; skill-forge.
