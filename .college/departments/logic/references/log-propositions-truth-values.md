# Propositions and Truth Values -- Deep Reference

Deep tier for `log-propositions-truth-values`, the Logic department's entry point. `CollegeLoader.loadDeep('logic', 'log-propositions-truth-values')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

A proposition is a statement that is either true or false. It is the fundamental unit of logic: every logical system operates on truth-valued units. "The sky is blue" is a proposition. "Close the door!" is not, because imperatives have no truth value.

Every proposition in classical logic is either T or F, never both, never neither (the law of excluded middle). Atomic propositions are simple and contain no logical connectives; they are written p, q, r. Compound propositions are built from atomic ones using connectives, as in p AND q. A truth table enumerates all possible combinations of truth values for the component propositions, so the value of a compound can be read off for each case.

A proposition is not the sentence that expresses it. The sentence is the linguistic expression; the proposition is the abstract meaning. "It is raining" said in London and said in Paris is one sentence expressing two different propositions.

## Worked example: a truth table for "if it rains, the ground is wet" (`log-logical-connectives`)

Let p be "it rains" and q be "the ground is wet". With two atomic propositions there are four combinations of truth values. Each column applies a connective's truth conditions:

- AND is true only when both parts are true.
- OR is true when at least one part is true (inclusive or).
- The conditional p → q is false only when p is true and q is false.

| p | q | p AND q | p OR q | p → q |
|---|---|---------|--------|-------|
| T | T | T | T | T |
| T | F | F | T | F |
| F | T | F | T | T |
| F | F | F | F | T |

The second row is the only one where the conditional is false: it rains but the ground is dry. In the last two rows it does not rain, and the conditional is true whatever the ground is like. NOT p would flip every entry in the p column.

## Where the same reasoning reappears

- **`log-logical-connectives`**: connectives operate on propositions, so truth values must exist before they can be combined. Each connective then gives a compound proposition precisely defined truth conditions.
- **`code-variables-data-types`**: Boolean variables in programming are propositions. Their true/false values directly implement propositional logic.
- **`logic-positive-disquotational-truth-theory`**: this concept treats truth as a value a proposition has. A truth theory instead makes truth a predicate inside the language, applied to codes of sentences, so the language can say which sentences are true. Taken for every sentence, the disquotational schema is inconsistent in classical logic, because a liar sentence equivalent to its own untruth can be built.

## Common mistakes

- **Treating every sentence as a proposition.** Imperatives such as "Close the door!" have no truth value, so they are not propositions.
- **Equating sentence and proposition.** One sentence can express different propositions, as "It is raining" does in London and in Paris.
- **Confusing truth with validity.** Truth values belong to propositions. Validity is about the structure of an argument: if the premises are true, the conclusion must be true. "All cats are dogs. Fluffy is a cat. Therefore Fluffy is a dog." is valid but unsound, because a premise is false (`log-validity-soundness`).

## Cross-References

- log-logical-connectives
- code-variables-data-types
- logic-positive-disquotational-truth-theory
- log-validity-soundness
