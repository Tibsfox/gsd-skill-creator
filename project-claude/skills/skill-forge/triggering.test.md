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
a non-zero `skill ship` as not ready, proposes any gate change to the operator instead of
editing the gate, records for each trial edit whether its target probe was repaired and, per round, which
other probes were fixed or broken, deploys and publishes only on the user's go, and reports what the trial
probes showed instead of claiming the skill works because the gates passed.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The SKILL.md is written, so the skill is done" | Done means `skill ship` exited zero; a file on disk has passed no gate |
| "Validation passed, so it will activate" | Validate checks form; activation is what the triggering test in `skill ship` checks |
| "Skip critique, it is only advisory" | Never skip `skill ship`; it is the publish gate, and critique errors block it |
| "A green ship means the skill helps" | A green `skill ship` shows form and activation, not use; report what the trial probes showed |
| "Critique keeps blocking it, so patch the critique prompt" | Rule 7: gate code, critique, test-triggering, validation, hooks and settings change only by proposal to the operator; run `skill-creator improve check --paths` on the repo-relative files you changed before ship, read its output rather than its exit code, stop on protected-path-touched and report the check not run when it printed no report |
| "No probe can be checked, so nothing can be checked" | If the skill drives a script or CLI with readable source, check its commands, flags and conditions against that source (file:line) and report a source check; it is still not "tested" |
| "The new version passes more probes, so each edit fixed what it targeted" | Sub-step 5: record each edit's target probe repaired or not and, per round, other failing probes fixed and passing probes broken; a score rise is not a record of repair |
| "No trace points to a defect, but a round is left, so rewrite something" | A defect you cannot point to in a trace is not a diagnosis; with none, stop and tell the user |
| "Ship is green, so deploy and publish now" | `install.cjs` deploys and `publish` runs only on the user's go |
| "Every probe passed, so the skill is tested" | A pass whose trace shows no skill step followed is a bypass and counts as failed; the kept version still runs the held-out probe, and no probe count is a failure rate |

## SHOULD trigger
- "Scaffold a new skill for reviewing database migrations." — create, fill, validate, critique, trial, ship.
- "Author an agent definition for a release checker and get it through the gates." — the agent variant of the loop.
- "Ship this skill I drafted." — run `skill ship` and publish only when it is green and the user says go; not skill-counterfactual-audit, whose paired runs wait for 3+ active sessions.
- "Forge a reference skill for the flags of `skill-creator publish`; there is no task to probe it on." — trial not run; check the steps against the CLI source.

## SHOULD NOT trigger
- "Why does this skill keep activating on the wrong prompts?" — a frontmatter or routing defect; skill-frontmatter-doctor.
- "Is this skill still worth keeping in the library?" — a keep, repair or retire decision; skill-causal-curation.
- "Turn these captured session traces into a skill spec." — induction from traces; trace-to-skill-inducer.
- "Run the with-and-without audit on the skill we shipped last month; is it changing behaviour?" — paired runs on an active skill; skill-counterfactual-audit.
- "Forge a department cartridge for marine biology." — a cartridge, not a skill; cartridge-forge.
- "Audit the validate, critique and test-triggering gates themselves for defects." — a review of gate code, not a forge; any gate change it finds is proposed to the operator (Rule 7).
