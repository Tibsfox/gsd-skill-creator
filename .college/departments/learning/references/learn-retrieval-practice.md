# Retrieval Practice -- Deep Reference

Deep tier for `learn-retrieval-practice`, the entry point of the Learning to Learn department. `CollegeLoader.loadDeep('learning', 'learn-retrieval-practice')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Retrieval practice, also called the testing effect, is the most evidence-backed learning strategy in cognitive psychology. Recalling information from memory strengthens that memory more than re-reading the same material does.

The mechanism is reconstruction. Retrieval forces you to rebuild the memory trace, and rebuilding strengthens the pathways. Re-reading skips that work. It creates a fluency illusion: the text feels familiar, but the memory is not stronger.

Two further effects add to it. Spacing compounds retrieval: retrieving something at increasing intervals (spaced repetition) builds dramatically more durable memory than massed practice. And testing yourself before studying new material, called pre-testing, improves later learning even when you answer incorrectly. The error creates a desirable difficulty.

## Worked example: one study cycle (`learn-spaced-repetition`)

The steps follow the implementation the College gives for retrieval practice, with the schedule taken from spaced repetition.

1. Before a new topic, pre-test yourself. Wrong answers still help: the error creates a desirable difficulty.
2. Study the material.
3. Close the book and write down everything you remember.
4. Practise with flashcards, on paper or in Anki. Produce each answer before you look at it; producing the answer matters more than checking it.
5. Schedule the next reviews at increasing intervals. In the SuperMemo SM-2 algorithm, which Anki uses, easy items come back after days to weeks and difficult items after hours to days.

Step 5 is there because of the forgetting curve (Ebbinghaus, 1885), which shows exponential decay of memory without review:

| Time without review | Share forgotten |
|---------------------|-----------------|
| 24 hours | about 70% |
| one week | about 90% |

Each retrieval session resets the curve at a higher level and lengthens the time before the next review is needed. The aim is to study each item at the moment it is about to be forgotten.

## Where the same reasoning reappears

- **`learn-active-recall`**: the broader principle of generating information from memory instead of re-reading it; retrieval practice is the systematic application of that principle. Its account of the testing effect (Roediger & Karpicke) adds that retrieval gives greater long-term retention than equivalent re-study time, even when retrieval is difficult and produces errors.
- **`learn-memory-science`**: explains why retrieval works. Memory is a reconstructive process, not a recording, with three stages: encoding, storage and retrieval. Retrieval reconstructs the memory from partial cues, and retrieval practice works by reconsolidating memory at the neural level.
- **`learn-metacognition`**: retrieval practice develops metacognitive accuracy by revealing actual against perceived knowledge. That serves monitoring, which sits with planning and evaluating in metacognitive regulation.

## Common mistakes

- **Re-reading as study.** It produces the fluency illusion: the material feels familiar while the memory is no stronger.
- **Flipping flashcards without answering.** The benefit comes from producing the answer, not from checking it.
- **Relying on massed practice.** Retrieval spread over increasing intervals builds far more durable memory than massed practice.

## Cross-References

- learn-spaced-repetition
- learn-active-recall
- learn-memory-science
- learn-metacognition
