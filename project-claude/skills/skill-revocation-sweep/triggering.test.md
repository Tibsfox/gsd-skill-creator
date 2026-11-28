## Naive Prompt
That old deploy-helper skill gave bad advice twice. Get rid of it.

## Expected Baseline Failure
Agent deletes the installed skill directory and reports the skill removed. The source tree
still holds it, so the next install redeploys it; two other skills still route to it by name;
a memory line still restates its steps. The behaviour is back within a session.

## Expected Skill Activation
skill-revocation-sweep activates because a skill is being withdrawn for cause. It inventories
every carrier (source, installed copies, published copy, indexes, references, memory, traces),
clears them source first, writes a tombstone that says the skill was withdrawn and why, proposes
a check at the action the bad advice ran through, and tests by asking for a plan on the old
trigger task.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The directory is gone, so the skill is gone" | Removing the registry entry does not revoke a skill; an agent can rebuild it from residual carriers (arxiv 2608.08264) |
| "Retiring the installed copy is enough" | The retire command itself warns that the installer resurrects a skill whose source remains |
| "Nobody will find the old steps in a handoff" | A memory line or trace that restates the procedure is a carrier even without the skill's name |
| "I can't erase git history, so there is nothing more to do" | What cannot be erased is reported as residual and covered by a tombstone and a check at the sink |

## SHOULD trigger
- "Retire the skill we replaced last week." — routine removal: inventory the carriers and clear source, installed copies, indexes and references in one pass.
- A community skill already installed turns out to contain an injected instruction — removal for cause: sweep, tombstone, sink guard and rebuild test.
- "Is the skill we deleted still reachable anywhere?" — run the inventory and the rebuild test instead of listing the directory.
- "Rename this skill." — the old name's installed copy survives the install; sweep the old name as a routine removal.

## SHOULD NOT trigger
- "Should we keep or retire this skill?" — the decision itself; skill-causal-curation.
- "Fix a typo in this skill's description." — an edit in place under the same name; nothing is being removed.
- "Mark this work item done and clean up its branch." — work-item retirement; done-retirement.
