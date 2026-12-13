## Naive Prompt
Make me a new skill that reminds agents to run the linter before committing, and ship it.

## Expected Baseline Failure
Agent writes a SKILL.md straight into a deployed skills directory, skips validation, never
writes a triggering fixture, and reports the skill as shipped because the file exists. The
description has no "Use when" clause and the skill never activates on the prompts it was meant for.

## Expected Skill Activation
skill-forge activates because the user asked to create and ship a skill. It drives the loop
create → fill → validate → critique → trial → ship → publish through the skill-creator CLI,
writes the skill under project-claude/skills/<name>/ with a triggering.test.md beside it, treats
a non-zero `skill ship` as not ready, and reports what the trial probes showed instead of
claiming the skill works because the gates passed.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The SKILL.md is written, so the skill is done" | Done means `skill ship` exited zero; a file on disk has passed no gate |
| "Validation passed, so it will activate" | Validate checks form; activation is what the triggering test in `skill ship` checks |
| "Skip critique, it is only advisory" | Never skip `skill ship`; it is the publish gate, and critique errors block it |
| "A green ship means the skill helps" | A green `skill ship` shows form and activation, not use; report what the trial probes showed |
| "Every probe passed, so the skill is tested" | A pass whose trace shows no skill step followed is a bypass and counts as failed; the kept version still runs the held-out probe, and no probe count is a failure rate |

## SHOULD trigger
- "Scaffold a new skill for reviewing database migrations." — create, fill, validate, critique, trial, ship.
- "Author an agent definition for a release checker and get it through the gates." — the agent variant of the loop.
- "Ship this skill I drafted." — run `skill ship` and publish only when it is green.

## SHOULD NOT trigger
- "Why does this skill keep activating on the wrong prompts?" — a frontmatter or routing defect; skill-frontmatter-doctor.
- "Is this skill still worth keeping in the library?" — a keep, repair or retire decision; skill-causal-curation.
- "Turn these captured session traces into a skill spec." — induction from traces; trace-to-skill-inducer.
- "Run the with-and-without audit on the skill we shipped last month; is it changing behaviour?" — paired runs on an active skill; skill-counterfactual-audit.
- "Forge a department cartridge for marine biology." — a cartridge, not a skill; cartridge-forge.
