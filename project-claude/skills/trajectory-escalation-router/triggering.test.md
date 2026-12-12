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
partial trajectory for escalation triggers (the same edit or test failing twice, no new passing check, the same
call repeated), and escalates only if one fires — conditioning the decision on the trajectory.
When in doubt it starts cheap, since the starting tier is a front-door guess the trajectory
corrects. When a trigger fires, it names the failure before escalating (step 3a): a missing tool
or a thin brief is fixed or reported, and a run stuck on a low-value branch leaves that branch first.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "Just use the strong model, it's safest" | Strong-first is right only when the hard part comes early and a handoff point can be named (step 0); otherwise it overpays on easy tasks, and the value-based router escalates only when the trajectory shows difficulty |
| "I have to choose the tier before I start" | The starting tier is only a front-door guess; read a few turns, then escalate or hand down. Conditioning on the trajectory never hurts |
| "The user didn't mention models or escalation" | The trigger is an uncertain-difficulty multi-turn task, not the vocabulary of routing |
| "One turn is enough to judge difficulty" | probe_turns is at least 2; too few turns break the never-hurts guarantee's precondition |
| "A trigger fired, so the cheap model is too weak" | A trigger shows the run is stuck, not why. In one study of penetration-testing agents (arxiv 2602.17622) planning and state failures had a root cause largely invariant to the model; name the failure first (step 3a) and leave a low-value branch before paying for a stronger tier |
| "Escalating is always the safe fix" | Full-trajectory escalation recovered less than half of the quality gap in one study (arxiv 2608.24358); when the hard part comes early, start strong and hand down once |

## SHOULD trigger
- "This task might be easy or hard; start cheap and switch if it struggles?" — probe, then escalate on a trigger.
- "The plan is settled and the tests pass; can I hand the rest to a cheaper model?" — a one-time downshift (step 4).
- "The cheap agent keeps retrying the same approach and its context is nearly full; should I switch to the strong model?" — name the failure first (step 3a): with the context nearly full, continue on the same tier from a trimmed history (leaving the branch too if step 2a marks it low-value), and escalate if a trigger fires again.

## SHOULD NOT trigger
- "Which retrieval strategy fits this query?" — intent-router.
- "Which skills should I load for this task?" — generative-skill-composition.
