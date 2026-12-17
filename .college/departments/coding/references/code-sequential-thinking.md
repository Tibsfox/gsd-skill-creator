# Sequential Thinking -- Deep Reference

Deep tier for `code-sequential-thinking`, the Coding department's entry point. `CollegeLoader.loadDeep('coding', 'code-sequential-thinking')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Sequential thinking is breaking a task into an ordered sequence of unambiguous steps that a machine, or a person, can execute exactly. It is the foundation of all algorithms: before you write code, you write the recipe.

The test is precision. Each step must be specified well enough that no judgment is needed while it is carried out. That is the line between human instructions, which are vague, and algorithmic instructions, which are exact. A step that still leaves room for guessing is not yet an algorithmic step.

The College's practice exercise makes the test concrete: write instructions for making a peanut butter sandwich so literally that a robot could follow them without any guessing.

## Worked example: breadth first, then depth (`code-decomposition`)

Sequencing does not start from a blank page. You decompose a problem before you can sequence its steps, and the two moves run in different directions:

| | Decomposition | Sequential thinking |
|---|---------------|---------------------|
| Direction | vertical (breadth) | horizontal (depth) |
| Produces | sub-problems, each becoming a module | an ordered list of exact steps |
| Quality test | cohesive inside a module, loosely coupled between modules | no step needs judgment to execute |

Applied to the College's decomposition example:

1. Decompose. A social media app splits into authentication, user profiles, posts, comments, notifications and search. Each sub-problem becomes a module that is easier to solve on its own.
2. Sequence. Inside one module, write the recipe: its steps, in order.
3. Test each step the way the sandwich exercise does. Could a robot carry it out without guessing? If a step still needs judgment, it is a human instruction; rewrite it until it is exact.
4. Combine. The solved sub-problems join into the complete solution.

## Where the same reasoning reappears

- **`code-variables-data-types`**: variables are the memory that lets sequential steps communicate values. They are named containers for values that change during execution, and a data type defines which operations on a value are valid.
- **`code-debugging-strategies`**: debugging traces execution step by step to find where behaviour diverges from expectation. Expert debuggers apply the scientific method: hypothesize what is wrong, design a test, narrow the search space, fix the root cause. Rubber duck debugging, explaining code line by line, uses the same step order.
- **`log-argument-structure`** (logic): logic proofs and algorithms share the demand for ordered, exact specification. An argument in standard form numbers its premises and puts the conclusion last, marked "therefore". Hidden premises (enthymemes) are the logic version of an unstated step: making them explicit reveals assumptions.

## Common mistakes

- **Writing human instructions.** A step that leaves the executor to judge or guess is vague, and a machine cannot execute it exactly.
- **Sequencing before decomposing.** You never solve the whole problem at once. Split it into sub-problems first, then order the steps inside each one.
- **Debugging by scattering print statements.** Amateur debuggers add print statements randomly and hope. Tracing execution step by step shows where behaviour diverges from expectation.

## Cross-References

- code-decomposition
- code-variables-data-types
- code-debugging-strategies
- log-argument-structure
