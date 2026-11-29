## Naive Prompt
Add a step to the pipeline that asks the model whether each changed file needs a migration,
and run the migration script for the ones it says yes to.

## Expected Baseline Failure
Agent writes a prompt that asks for JSON with a `file` and a `migrate` field, parses the
reply, wraps the parse in a try/catch that logs and continues, and passes `file` straight to
the migration script. A reply naming a file that was not in the change set, or one whose
`migrate` is the string "yes", runs or skips a migration with no error.

## Expected Skill Activation
llm-call-site-contract activates because a model's reply is about to drive execution with no
person in between. It names the sink (a command argument), writes the contract first (the
file is one of the changed files; `migrate` is a boolean; one entry per file), marks each
constraint as enforced or only requested, adds the code checks with a closed failure branch,
and adds tests that feed malformed replies to the code after the call.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The prompt says to return valid JSON" | In the prompt, 67% of constraints were only requested from the model; a request is not a check (arxiv 2610.24545) |
| "There is a try/catch around the parse" | 82% of call sites were checked before and after the call, and only 5.3% satisfied their whole contract |
| "The model has never returned anything else" | Its behaviour varies across runs and can be steered by its input; 38 mechanisms behind the gaps triggered at runtime |
| "Someone will notice if it goes wrong" | 48% of outputs reached control flow or execution, and 73% of those never reached a person |

## SHOULD trigger
- "Have the reviewer agent return a verdict and block the ship step on it." — a verdict in control flow; enforce the allowed set and a closed default.
- Reviewing a workflow script that splits an agent's free-text reply on newlines and loops over the items — a reply shaping a loop; write the contract.
- "Let the model choose which file to delete from this list." — an execution sink; confine the choice to the list in code.

## SHOULD NOT trigger
- "Ask the model for three title ideas and show them to me." — shown to a person, nothing parses it.
- "The file read came back short." — the agent's own tool result; tool-result-status-declaration.
- "Write tests for the importer I just wrote." — where expected values come from; test-oracle-independence.
