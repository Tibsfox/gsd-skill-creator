## Naive Prompt
I bumped the test runner to the next major version and everything passes. Anything else to do?

## Expected Baseline Failure
Agent says no: the build is green. Three skills still tell agents to pass a flag the new
runner removed and to read a config key that was renamed. Nothing fails until a later session
follows the old guidance.

## Expected Skill Activation
skill-staleness-check activates because an upstream release landed that skills describe. It
gets the upstream change itself, searches every skill, command, agent file and memory line for
each changed surface, corrects only what the change invalidates, verifies each corrected
anchor by running it, and updates the version scope of the skills it touched.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The tests pass, so nothing is stale" | A skill goes stale with no explicit signal; every evaluated release transition invalidated part of the skill set (arxiv 2608.21964) |
| "I'll fix a skill when it gives a wrong answer" | Stale guidance still reads well; the release is the trigger, not the error |
| "While I'm here I'll modernize the whole skill" | Overbroad editing is associated with higher recall but lower precision; edit only what the change invalidates |
| "I know what changed in that version" | Work from the changelog or diff, and verify the corrected anchor by running it |
| "There is no changelog, so there is nothing to check against" | Replay the checks recorded with each fact; in the cited study, maintenance by replayed checks with no description of the change supplied improved task accuracy by up to 67pp relative to reusing stale state (arxiv 2611.22525) |

## SHOULD trigger
- A lockfile diff shows a major-version bump of a tool that several skills give commands for — run the check against the release notes.
- "This skill says to use a subcommand the CLI no longer has." — find every carrier of that subcommand, not only this skill.
- Authoring a skill that quotes exact flags and config keys — record the version scope.
- A tool was upgraded by the system package manager and no release notes are at hand — look for the change record first (the package changelog, the upstream tag diff); if it cannot be obtained, replay the checks recorded in each skill's version scope against the new version and repair what fails.

## SHOULD NOT trigger
- "Shorten this skill, it is too long." — a rewrite for length; operational-anchor-preservation.
- "The description field is over the length limit." — a frontmatter defect; skill-frontmatter-doctor.
- "Should we retire this skill?" — a curation decision; skill-causal-curation.
