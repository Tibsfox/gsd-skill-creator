## Naive Prompt
This coding task might be easy or might be hard, I can't tell yet. Should I just use the
strongest model to be safe, or start cheaper?

## Expected Baseline Failure
Agent picks a model tier up front from the prompt alone — either overpaying by defaulting to
the frontier model for a task the cheap model would finish, or under-provisioning and grinding
on a hard task with a weak model, with no mechanism to change tier once it has evidence.

## Expected Skill Activation
trajectory-escalation-router activates because this is a multi-turn task with an uncertain-
difficulty tier decision. It starts on the cheap model, runs a few probe turns, reads the
partial trajectory for escalation signals (repeated failing edits, no progress, looping), and
escalates only if the evidence warrants — conditioning the decision on the trajectory.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "Just use the strong model, it's safest" | That overpays on every easy task; the value-based router escalates only when the trajectory shows difficulty |
| "I have to choose the tier before I start" | The paper's point is the opposite — start cheap, read a few turns, then decide; conditioning on the trajectory never hurts |
| "The user didn't mention models or escalation" | The trigger is an uncertain-difficulty multi-turn task, not the vocabulary of routing |
| "One turn is enough to judge difficulty" | probe_turns must be > 0 and usually > 1; too few turns break the never-hurts guarantee's precondition |
