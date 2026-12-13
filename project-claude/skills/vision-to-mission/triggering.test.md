## Naive Prompt
Here is what I want to build: a desktop app that logs local bird sightings with offline maps, photo tagging and a weekly digest email. Turn this into a mission package I can hand to GSD to execute.

## Expected Baseline Failure
The agent writes a loose feature list or a single long design document with no milestones, waves or component specs, leaving the coding agent to assume interfaces, acceptance criteria and test plans on its own.

## Expected Skill Activation
vision-to-mission activates because the user described something to build and wants it structured for GSD execution. It produces the mission package (vision, milestone spec, component specs, wave execution plan, test plan) and runs a gap pass so each spec states what a coding agent would otherwise assume.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "A feature list is enough to start coding" | GSD executes waves of specified components; a list leaves interfaces and acceptance criteria unstated |
| "Write one big design document" | The package splits vision, milestones, components, waves and tests so each can be executed and checked |
| "The coding agent will fill the gaps" | The gap pass names each assumption in the spec before delivery |

## SHOULD trigger
- "Make this vision doc into a milestone with waves for Claude Code."
- "Package up my idea for a recipe-sharing site so GSD can run it."

## SHOULD NOT trigger
- "Package our research conversation as a LaTeX research mission." — research-mission-generator.
