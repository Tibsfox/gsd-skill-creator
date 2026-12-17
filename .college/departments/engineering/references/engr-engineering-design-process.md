# Engineering Design Process -- Deep Reference

Deep tier for `engr-engineering-design-process`, the Engineering department's entry point. `CollegeLoader.loadDeep('engineering', 'engr-engineering-design-process')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

The engineering design process is an iterative cycle for solving technical problems. Its phases are: define the problem, research, brainstorm solutions, select the best solution, build a prototype, test and evaluate, improve, and communicate results.

It differs from the scientific method in its aim. The scientific method discovers truth. Engineering design creates solutions to human needs.

Constraints shape the work. Budget, time, materials and regulations define the design space, and optimization finds the best solution within it.

## Worked example: one turn of the cycle (`engr-engineering-design-process`)

The related concepts say how several of the phases are carried out:

1. **Define the problem.** This phase produces the requirements: what the system must do (functional requirements) and how well it must do it (non-functional requirements: performance, reliability, safety, cost). Specifications translate them into quantitative, testable criteria.
2. **Research.**
3. **Brainstorm solutions.**
4. **Select the best solution** within the design space that the constraints define.
5. **Build a prototype**, quickly and cheaply, at the fidelity the test needs:

| Fidelity | Made with | Tests |
|----------|-----------|-------|
| Low | cardboard, foam, paper | form and usability |
| Medium | 3D printing, laser cutting | fit and basic function |
| High | close to production quality | final testing |

6. **Test and evaluate** against the specifications. A test plan defines what to test, how, and what counts as pass or fail.
7. **Improve.** Data from testing feeds back into the design, and the cycle turns again.
8. **Communicate results.**

## Where the same reasoning reappears

- **`engr-requirements-specifications`**: requirements and specifications are created in the Define phase and guide all later design decisions; the design is later tested against them. The gap between customer needs and technical specifications is where many engineering failures originate.
- **`engr-rapid-prototyping`**: prototyping is the Build phase, and it comes before formal testing. Its rule is fail early, fail cheap: the point of a prototype is to discover problems before production and before committing to expensive manufacturing.
- **`engr-testing-validation`**: this is the test-and-evaluate phase. It checks that a design meets its specifications under expected and extreme conditions, through functional, stress, environmental (temperature, vibration, humidity) and life testing. Testing is an ongoing dialogue with the design.

## Common mistakes

- **Running the phases once, in a line.** The process is a cycle. Test data feeds the Improve phase, and the design changes.
- **Confusing verification with validation.** Verification checks whether the specs are met. Validation checks whether the right problem was solved. A design can pass the first and fail the second.
- **Treating design as science.** The scientific method discovers truth. Engineering design creates solutions to human needs inside a design space set by constraints.

## Cross-References

- engr-requirements-specifications
- engr-rapid-prototyping
- engr-testing-validation
