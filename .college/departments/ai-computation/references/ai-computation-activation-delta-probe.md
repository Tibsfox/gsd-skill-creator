# Activation Delta Probe -- Deep Reference

Deep tier for `ai-computation-activation-delta-probe`, the AI Computation department's entry point. `CollegeLoader.loadDeep('ai-computation', 'ai-computation-activation-delta-probe')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

An activation-delta probe watches a model from the inside. It takes the model's internal activation vectors at a reference state, the start of the task, and compares them with the activation vectors at the current state, partway through the conversation. The comparison is the L2 distance between the two. When that distance shows the internal state has moved away from where the task began, the probe reports task drift.

Three properties make it lightweight. It is model-agnostic. It works on the residual stream of any layer. It needs no ground-truth labels; the comparison is against the model's own earlier state. The College calls it a lightweight, intrinsic monitoring method.

The evidence comes from prompt injection. Abdelnabi et al. (2024) showed that this approach detects task drift caused by prompt injection with near-perfect AUROC, and that it outperforms classifiers that read only the output text. Reading the internal state did better than reading the words.

## Worked example: monitoring a conversation for task drift (`ai-computation-activation-delta-probe`)

The method, step by step, as the College describes it:

1. **Choose a layer.** The probe can read the residual stream of any layer, and it does not depend on which model is being watched.
2. **Record the reference state.** At the start of the task, store the model's activation vector at that layer.
3. **Record the current state.** Mid-conversation, take the activation vector at the same layer again.
4. **Compute the delta.** The drift signal is the L2 distance between the reference vector and the current vector.
5. **Read the signal.** A large distance means the internal state has moved away from the task start. No labelled data is involved at any step.

Why this matters in practice: in long-horizon tasks, baseline alignment drift rates reached 40%, and TraceAlign fine-tuning reduced this to 6.2% (`ai-computation-alignment-drift`). The activation-delta probe gives a mechanistic signal that correlates with degradation of the Behavioral Consistency Index (BCI) during such alignment drift episodes.

## Where the same reasoning reappears

Other concepts in the College connect to `ai-computation-activation-delta-probe`:

- **`data-science-drift-detection`** (data science): classical concept-drift monitoring, with methods such as Maximum Mean Discrepancy, ADWIN and the Page-Hinkley test, adapted to settings where ground-truth labels are delayed or absent. The activation-delta probe extends this classical drift detection to the internal representation space of a neural network.
- **`ai-computation-alignment-drift`**: alignment drift is what the probe detects when fidelity to the task instruction degrades. Das et al. (2025) introduced the BCI as a scalar measure of instruction adherence over time.
- **`ai-computation-goal-drift`**: detecting goal drift needs probing mechanisms that can tell task substitution apart from normal conversational adaptation. In the 2025 Goal Drift report, using adversarial scenarios of 20 or more turns, goal substitution was detected in both Claude 3.5 and GPT-4o.
- **`ai-computation-grounding-faithfulness`**: a complement, not a substitute. The probe detects task drift; the Semantic Grounding Index (SGI) measures whether the output is faithful to retrieved context.
- **`ai-computation-instruction-set-recovery`**: both decode internal state. The probe measures the magnitude of task drift; instruction-set recovery reads out the specific instruction set producing it.
- **`ai-computation-function-representation-dissociation`**: a caution. The probe reads drift from the distance between activation states, and the dissociation result says such representational distance need not track a change in function.

## Common mistakes

- **Treating alignment drift and goal drift as one thing.** Alignment drift measures adherence to the original instruction, not the emergence of new objectives. Goal drift requires the model to actively adopt a new goal structure.
- **Reading a large distance as a change in what the model computes.** Similar internal representations do not imply similar function, and similar function does not imply similar representations. A large L2 distance shows that the state moved, not by itself that the computation changed.
- **Expecting the probe to check the answer.** It detects task drift and gives its size. It does not measure faithfulness to retrieved context, which is what SGI does, and it does not name the instructions now steering the model, which is what instruction-set recovery does.

## Cross-References

- ai-computation-alignment-drift
- ai-computation-goal-drift
- ai-computation-grounding-faithfulness
- ai-computation-instruction-set-recovery
- ai-computation-function-representation-dissociation
- data-science-drift-detection
