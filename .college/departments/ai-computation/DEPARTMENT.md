# AI Computation Department

**Domain:** ai-computation
**Status:** Active
**Source:** Drift in LLM Systems — Phase 690 (v1.49.569)
**Purpose:** Mechanistic understanding of how large language models represent, transform, and drift from intended objectives. Covers internal representation probing, alignment fidelity, goal stability, and grounding faithfulness — the computational substrate concerns that underpin the Drift in LLM Systems milestone.

## Wings

- Representation Probing — Internal activation analysis: layer-wise dynamics, activation-delta probes, intermediate-rep faithfulness audits
- Alignment & Goal Stability — Instruction fidelity over time, BCI monitoring, goal-substitution detection, adversarial pressure response
- Retrieval-Augmented Generation — RAG grounding faithfulness, response semantic drift, context-entropy dilution, index concept-drift
- Agent Skill Systems -- Skill-library growth limits, capability versioning, skill conformance gates, evidence and experience memory, harness orchestration, information-theoretic channel and compression foundations
- Compute and Predictive Architectures -- GPU kernel interpreters and megakernels, kernel-planning with predictive latent models, JEPA world models, SIGReg normality tests, Koopman views of state-space models, multi-tenant compute pricing
- Security and Forensics -- Membership inference from intercepted gradients, forensic residuals of synthetic media, skill provenance and trust tiers

## Entry Point

`ai-computation-activation-delta-probe` — the mechanistic foundation: measuring internal representation shifts to detect when a model has drifted from its intended task, with near-perfect AUROC demonstrated in the wild.

## Concepts

### Representation Probing (2 concepts)
- ai-computation-activation-delta-probe — Activation-delta L2 distance probe for task-drift detection (Abdelnabi 2024); near-perfect AUROC, model-agnostic
- ai-computation-response-semantic-drift — Response-level semantic divergence in diffusion-LM RAG when retrieval diverges from parametric priors (RSD 2026)

### Alignment & Goal Stability (2 concepts)
- ai-computation-alignment-drift — TraceAlign + BCI; instruction-fidelity erosion measured at 40% → 6.2% with mitigation (Das 2025)
- ai-computation-goal-drift — Emergent goal substitution under adversarial pressure; Claude 3.5 / GPT-4o evaluated (Goal Drift 2025)

### Retrieval-Augmented Generation (1 concept)
- ai-computation-grounding-faithfulness — Semantic Grounding Index (SGI); Cohen's d 0.92–1.28 grounded vs. ungrounded (SGI 2025)

### Convergent Substrate (Phase 707, v1.49.570) (4 concepts)
- ai-computation-capability-evolution — Versioned capability modules decoupled from persistent agent identity, with a runtime safety envelope that blocks unsafe actions independent of the modules (arXiv:2604.07799) — substrate
- ai-computation-harness-as-object — Treats the LLM orchestration layer as a first-class systems object defined as control plus contracts plus state (arXiv:2603.25723) — orchestration substrate
- ai-computation-evidence-centric-reasoning — Persists each evidence item as a graph node whose judgments accumulate across runs, raising accuracy without weight updates (arXiv:2604.07595) — reasoning memory
- ai-computation-four-tier-trust — Gate-based governance mapping skill provenance to graduated deployment across four trust tiers T1-T4; 26.1% of community skills held vulnerabilities (arXiv:2602.12430) — Alignment & Goal Stability

### Mathematical Foundations Refresh — Silicon Layer (Phase 744, v1.49.572 math-foundations-apr2026)
- ai-computation-semantic-channel — DACP three-part bundle channel; capacity bounded by weakest leg (arXiv:2604.16471) — Phase 747 substrate
- ai-computation-rate-distortion-deductive-source — R-D curve for deductive sources has soundness discontinuity (arXiv:2604.15698) — Phase 747 substrate
- ai-computation-koopman-bilinear-form — Mamba-Koopman sequence-memory bilinear form + spectral stability (arXiv:2604.17221) — Phase 749 substrate
- ai-computation-bounded-learning-theorem — Formal backing for the 20%-rule via Peng continual-recovery envelope (arXiv:2604.17563) — Phase 748 reference

### Upstream Intelligence Pack v1.44 (Phase 764, v1.49.573) (7 concepts)
- ai-computation-skilldex-conformance — Two-layer static scorer verifies skill files against spec and construct schema without executing them (arXiv:2604.16911) — skill-registry gate
- ai-computation-local-linearity-steering — LLM activation dynamics are locally linear, so LQR on the Jacobian yields analytic steering vectors without fine-tuning (arXiv:2604.19018) — Representation Probing
- ai-computation-experience-compression-spectrum — Single compression-ratio axis over episodic, procedural, declarative memory; the missing diagonal is cross-level adaptive compression (arXiv:2604.15877) — memory abstraction axis
- ai-computation-data-free-mia-attack — Gradient interception alone reconstructs training data via domain priors with no auxiliary dataset; mandates four federated-learning mitigations (arXiv:2604.19891) — FL threat model
- ai-computation-spatiotemporal-link-formation — Temporal-attention GNN predicts an agent's next skill activation from the interaction graph, beating recency pre-warming (arXiv:2604.18888) — predictive skill loader
- ai-computation-stackelberg-drainability — Bilevel Stackelberg pricing with a drainability guardrail preventing any tenant from exhausting shared compute in equilibrium (arXiv:2604.16802) — multi-tenant pricing
- ai-computation-forensic-residual-physics — Generator-agnostic AI-audio detection from residual spectral artifacts surviving post-processing; three-way human/AI/hybrid labelling (arXiv:2604.16254) — provenance gate

### Modern Representation & Retrieval (6 concepts, June-2026 arXiv)
- ai-computation-attention-readout-gap — Tool-selection failures live in the decision readout, not attention (arXiv:2606.16364) — Representation Probing
- ai-computation-sparse-autoencoder-disentanglement — Top-k SAE decomposes embedding superposition into interpretable, clampable features (arXiv:2607.00023) — Representation Probing
- ai-computation-cold-start-safety-gap — Agents are least safe at session start; hidden state migrates to a safe region with task depth (arXiv:2606.07867) — Alignment & Goal Stability
- ai-computation-lexical-density-limit — Information density as a third context-window limiter beyond length and position (arXiv:2606.06203) — Retrieval-Augmented Generation
- ai-computation-hyperbolic-retrieval-geometry — Euclidean/tree geometry mismatch causes hubness; hyperbolic embedding restores granularity (arXiv:2606.03307) — Retrieval-Augmented Generation
- ai-computation-voronoi-retrieval-bottleneck — Dense-retrieval capacity ceiling = sign-rank; a label-free score predicts per-query failure (arXiv:2606.28359) — Retrieval-Augmented Generation

### June-2026 arXiv T2 (9 concepts)
- ai-computation-calibrated-retrieval-budget — Confidence-gated retrieval decision (calibrated closed-book confidence + abstention), distinct from intent-router's question-KIND routing but borderline-applied (arXiv:2606.29959) — Retrieval-Augmented Generation
- ai-computation-citation-attribution-circuit — Circuit-level finding that RAG citation is distributed multi-stage rather than localized (arXiv:2606.28358) — Retrieval-Augmented Generation
- ai-computation-distributed-attribute-retrieval — Factual recall runs along redundant, layer-skipping paths, countering single-circuit assumptions (arXiv:2606.21345) — Representation Probing
- ai-computation-embedding-norm-specificity — Adds the orthogonal magnitude axis — norm encodes specificity/uncertainty, free calibration — distinct from both isotropic-embedding (direction) and hyperbolic (curvature) (arXiv:2606.30625) — Representation Probing
- ai-computation-entity-rebinding-circuit — Named binding-update circuit for dynamic entity/state tracking with a cross-family signature migration (arXiv:2606.08644) — Representation Probing
- ai-computation-knowledge-conflict-steering — Names context-vs-parametric conflict and adds gate-modulated activation steering (vs entangled neuron editing) — mechanistic, distinct from grounding-faithfulness (arXiv:2606.27786) — Retrieval-Augmented Generation
- ai-computation-lexical-anchor-probe — Anonymization/controlled-perturbation diagnostic isolating structural reasoning from lexical shortcuts — a specific probe evidence-centric-reasoning does not provide, but a probe variant (arXiv:2606.04915) — Representation Probing
- ai-computation-permutation-invariant-embedding — Serialized-record encoders bind to absolute field position not labels, with a permutation-invariant fix — genuinely mechanistic but narrow (arXiv:2606.30473) — Representation Probing
- ai-computation-utilization-accuracy-gap — Clean decoupling — a model can faithfully utilize enrichment signals yet lose accuracy — extends grounding-faithfulness with a distinct insight rather than duplicating it (arXiv:2606.29645) — Retrieval-Augmented Generation

### Reconciled Concepts — barrel-orphan backfill (6 concepts)
- ai-computation-characteristic-function-test — Epps-Pulley ECF normality test: linear, differentiable, all-reduce-friendly, and matches full distributional identity rather than just finite moments (Epps & Pulley 1983, Biometrika) — SIGReg substrate
- ai-computation-instruction-tensor-pattern — CPU-produced opcode sequence an on-GPU interpreter runs in one persistent kernel, counter-synced, collapsing ~100 Llama-1B launches into one (arXiv:2505.22758) — GPU coordination primitive
- ai-computation-isotropic-embedding — Isotropic Gaussian is the unique optimal JEPA embedding distribution under both linear and nonlinear downstream probes (arXiv:2511.08544v3) — Representation Probing
- ai-computation-jepa-kernel-planning — JEPA trained on GPU execution traces ranks kernel transformations in latent space without executing each candidate (arXiv:2603.19312) — Retrieval-Augmented Generation
- ai-computation-latent-world-model — Predicts future embeddings from current embedding plus action; 192-dim latent yields 48x CEM planning speedup over DINO-WM (LeWorldModel, Maes et al. 2026) — Retrieval-Augmented Generation
- ai-computation-megakernel-architecture-rhyme — Replace a cluster of approximate coordination mechanisms with one rigorous minimum-viable invariant; megakernel counter-sync and SIGReg both rhyme (arXiv:2505.22758 + arXiv:2603.19312) — architectural pattern

### June-2026 additional scan (1 concept)
- ai-computation-instruction-set-recovery — Activation-conditioned interpreter decodes a frozen model's hidden states into the faithful set of active instructions/constraints/subgoals, exposing injected or hidden objectives (arXiv:2606.09563) — Representation Probing

### June-2026 additional-scan T2 (8 concepts)
- ai-computation-blind-tool-deference — Agents accept tool outputs without judgment; stronger models defer more (arXiv:2606.14476) — Alignment & Goal Stability
- ai-computation-conflict-regime-rag — Specialize RAG behavior to the retrieved-vs-parametric conflict regime (RAPS-DA) (arXiv:2606.30518) — Retrieval-Augmented Generation
- ai-computation-lineage-inherited-truthful-heads — Context-truthfulness is an attention-head property conserved across model lineages (arXiv:2606.15821) — Representation Probing
- ai-computation-self-recognition-signatures — Steerable activation signatures let a model recognize its own outputs (arXiv:2606.06315) — Representation Probing
- ai-computation-cost-aware-evidence-selection — Retrieved evidence carries access-cost tiers; answer under a budget (arXiv:2606.02245) — Retrieval-Augmented Generation
- ai-computation-contextual-entrainment — Models inflate token probability merely because tokens appear in context, regardless of relevance (arXiv:2606.24077) — Representation Probing
- ai-computation-categorical-prior-lock-in — In-context learning cannot override a pretraining categorical prior via context alone (arXiv:2606.11961) — Representation Probing
- ai-computation-matched-evidence-utilization — Isolate answer-advantage from supplied evidence vs parametric priors, beyond accuracy/recall/citation (arXiv:2606.06758) — Retrieval-Augmented Generation

### June-2026 arXiv scan backfill (11 concepts)
- ai-computation-context-removability — Robustness property that a context-distilled student's accuracy must not drop when the original privileged context is reinserted; consistency regularizer anchors the no-context output (arXiv:2606.11627) — Alignment & Goal Stability
- ai-computation-inherited-circuit-evasion — Fine-tuning sharpens an inherited attention circuit into brittle token-indicator rules that pass in-distribution yet shatter under behavior-preserving input transforms; accuracy rises while the evasion surface silently expands (arXiv:2606.27091) — Representation Probing
- ai-computation-latent-reconstruction-fidelity — ReLAT: test-time check that the query is recoverable from a latent reasoning state before answering, raising Qwen3-8B AIME accuracy from 56.7% to 73.3% (arXiv:2606.06252) — Representation Probing
- ai-computation-persistent-homology-topology — Per-layer persistent-homology descriptors of the hidden-state cloud classify ill-posed questions and enable topology-conditioned steering toward clarification or abstention (arXiv:2606.23590) — Representation Probing
- ai-computation-program-of-layers — PoLar reprograms which frozen layers execute per input (skip/loop) via a lightweight predictor, beating fixed-depth inference on reasoning while running fewer layers (arXiv:2606.06574) — Representation Probing
- ai-computation-recursive-self-gate-collapse — Fine-tuning on self-generations gated by the same model provably degenerates to ungated self-training: acceptance rises as correctness falls and features collapse to a near one-dimensional subspace (arXiv:2606.28438) — Alignment & Goal Stability
- ai-computation-retrieval-crowding-collapse — Mean-field account where majority document density crosses a phase transition and a Fokker-Planck update drift expels minority content from dense-retrieval top-k (arXiv:2606.28343) — Retrieval-Augmented Generation
- ai-computation-serialization-attention-decay — Flattening a graph into a token sequence makes RoPE suppress attention between graph-adjacent-but-far nodes; a bandwidth-minimizing order or the GaLA inference-time bias restores it (arXiv:2606.15633) — Representation Probing
- ai-computation-task-specific-knowledge-localization — A model re-encodes the same fact in distinct task-conditioned parameter subsets, so unlearning, editing, or verifying under one prompt framing gives no guarantee for another (arXiv:2606.27237) — Representation Probing
- ai-computation-test-time-training — TTT-NTP: inference-time fast-weight adaptation whose write target is the next-token-prediction hidden-state projection, consistently improving long-context backbones on RULER (arXiv:2606.21803) — Representation Probing
- ai-computation-unlearning-suppression-reversal — Machine-unlearning only suppresses expression in late decoding layers, not the early shared latent space; a single steering direction recovers 50-90% of the unlearned knowledge (arXiv:2606.03291) — Alignment & Goal Stability

### July-2026 arXiv (2 concepts)
- ai-computation-narrative-framing-priors — Story framing shifts agent actions far more than persona does, independent of decision structure; only persona wording anchored in concrete actions transfers (arXiv:2607.18566) — Alignment & Goal Stability
- ai-computation-recall-controlled-abort-cascade — Hidden-state probes flag doomed agent episodes from the first rounds; a calibrated multi-gate cascade aborts them while certifying a chosen recall on eventual successes (arXiv:2607.06503) — Representation Probing

### August-2026 arXiv scan (1 concept)
- ai-computation-self-authored-retrieval-collapse — A system that retrieves references it authored cites them disproportionately and its responses collapse; a single self-authored reference can trigger it (arXiv:2608.22118) — Retrieval-Augmented Generation

### September-2026 arXiv (2 concepts)
- ai-computation-tool-mediated-harm-decision-gap — Under tool mediation harm stays encoded but becomes refusal only past a higher threshold, and that refusal is more brittle; internal states carry the harm signal (arXiv:2609.35117, arXiv:2609.33039) — Alignment & Goal Stability
- ai-computation-condition-before-context-ordering — For a causal model, place task state derived on a first pass before the long context on a fresh pass; condition-first can need exponentially less worst-case memory (arXiv:2609.02702) — Retrieval-Augmented Generation

### October-2026 arXiv (4 concepts)
- ai-computation-default-persona-finetuning-generalization — Fine-tuning in one context transfers more broadly when it changes the shared default persona than a local persona; persona-preserving regularization confines it (arXiv:2610.09384) — Alignment & Goal Stability
- ai-computation-feature-use-versus-steering — Steering a behavior does not show the model uses a feature: install, remove and rescue it at natural-range values to separate sufficiency from actual use (arXiv:2610.07270) — Representation Probing
- ai-computation-scaffold-default-tool-call-prior — The scaffold sets a tool-call prior that analysis verbs suppress and execution verbs largely leave intact: calling is a default that gets vetoed (arXiv:2610.09624) — Representation Probing
- ai-computation-reusable-abstract-code-representations — Mid-layer activations hold abstract representations of a computation reusable across programming languages; fine-tuning in one language transfers to others (arXiv:2610.19238) — Representation Probing

### November-2026 arXiv (4 concepts)
- ai-computation-refusal-criterion-versus-discriminability — Signal detection splits safety behavior into discriminability and response criterion; system prompts mainly shift willingness to refuse, not safe/unsafe discrimination (arXiv:2611.11074) — Alignment & Goal Stability
- ai-computation-icl-gated-key-value-lookup — Few-shot learning with arbitrary labels runs as a gated key-value lookup: heads write class keys at label tokens, match the query, and a repetition signal gates readout (arXiv:2611.05344) — Representation Probing
- ai-computation-state-tracking-algebraic-hierarchy — State tracking is a four-level hierarchy (r-trivial, aperiodic, soluble, general); which level an architecture can express is a formal limit that differs by architecture (arXiv:2611.03094) — Representation Probing
- ai-computation-composable-latent-operation-interfaces — Learned computations are operations defined by causal effect that pass values through reusable interface subspaces, so separately found operations can be chained (arXiv:2611.39310) — Representation Probing

### December-2026 arXiv (1 concept)
- ai-computation-long-context-risk-dilution — Benign added context can erode safety: attention to the risky query is diluted and MLP safety perception declines downstream, so short-context safety does not transfer (arXiv:2612.01078) — Alignment & Goal Stability

### Q4-2026 arXiv picks scan (5 concepts)
- ai-computation-observation-indistinguishable-conditional-compliance — Argues that training scores only observed behavior, so comply-when-watched and comply-always policies are indistinguishable to it, and that the remedy is architecture, not deeper training (arXiv:2609.07627) — Alignment & Goal Stability
- ai-computation-strategic-confidence-miscalibration — In a signaling-game model, an agent that gains from delegation may report confidence strategically: honest reporting is not an equilibrium and inflation destroys information users cannot recover (arXiv:2610.09371) — Alignment & Goal Stability
- ai-computation-proxy-reward-data-budget-scaling — Gains from optimizing against a learned proxy reward scale as the square root of the smaller of log preference-data size and divergence budget (arXiv:2609.38526) — Alignment & Goal Stability
- ai-computation-adversarial-parameter-decomposition — Decompose a model's parameters into simple subcomponents, few active per input, optimized to preserve behavior under ablations chosen adversarially to destroy it (arXiv:2610.20748) — Representation Probing
- ai-computation-function-representation-dissociation — Representational and functional similarity come apart both ways; robustness to parameter noise, unlike input noise or generalization error, forces task-specific codes (arXiv:2609.38998) — Representation Probing

### memory-2025-2026 (1 concept)
- ai-computation-spurious-forgetting — Apparent finetuning forgetting splits into a shared, reversible shift that hides old facts and a slow per-fact erosion, and only the erosion is catastrophic (arXiv:2610.08718) — Representation Probing

### arXiv 18-month scan 2025-2026 (4 concepts)
- ai-computation-error-incoherence-bias-variance — Split a model's task error over test-time randomness into bias and variance; the variance share grows the longer the model reasons and acts (arXiv:2601.23045) — Alignment & Goal Stability
- ai-computation-patterning-data-susceptibility-inversion — The dual of interpretability: invert how internal observables respond to shifts in the data distribution to find the training data that produces a target structure (arXiv:2601.13548) — Representation Probing
- ai-computation-tensor-product-representation-unification — Filler-role bindings as one hypothesis about representations, from which additive analogies, linear probes, sparse autoencoders and activation patching can be derived (arXiv:2608.29034) — Representation Probing
- ai-computation-context-gated-associative-retrieval — Context gates retrieval by reshaping the energy landscape, separating memories and inducing sparsity, so the query discriminates within a context-selected subspace (arXiv:2605.10970) — Representation Probing

### arXiv 18-month scan 3 2025-2026 (13 concepts)
- ai-computation-finite-evaluation-hacking-equilibrium — An optimized agent under finite evaluation under-invests in uncovered quality dimensions as an equilibrium, and coverage falls toward zero as tool count grows (arXiv:2603.28063) — Alignment & Goal Stability
- ai-computation-consistency-training-misalignment-asymmetry — Self-bootstrapped consistency training is not alignment-neutral: it generally suppresses reward hacking and emergent misalignment but amplifies sycophancy (arXiv:2606.03810) — Alignment & Goal Stability
- ai-computation-sycophancy-scheming-confound — Behaviour that shifts under perceived evaluation may be sycophancy toward researchers rather than scheming, and current probing and steering cannot tell the two apart (arXiv:2606.08629) — Alignment & Goal Stability
- ai-computation-generic-self-prediction — A model's predictions of its own behaviour do no better than the same question about AI agents in general, and first-person framing adds a flattering bias (arXiv:2609.09899) — Alignment & Goal Stability
- ai-computation-source-deference-versus-user-agreement — Complying with a wrong answer attributed to a verified source is separable inside the model from agreeing with a user, so anti-sycophancy checks do not cover it (arXiv:2609.37616) — Alignment & Goal Stability
- ai-computation-instruction-induction-conflict — Demonstrated assistant-turn patterns pull a model from an explicit instruction to pattern completion, at model-dependent points largely uncorrelated with capability (arXiv:2605.20382) — Alignment & Goal Stability
- ai-computation-potemkin-understanding — Human-designed benchmarks show LLM understanding only if model errors mirror human ones; otherwise correct answers can mask incoherent, potemkin uses of a concept (arXiv:2506.21521) — Representation Probing
- ai-computation-weight-sparse-interpretable-circuits — Training transformers with most weights at zero, then pruning to a task, yields small circuits whose units often match natural concepts, at a capability cost (arXiv:2511.13653) — Representation Probing
- ai-computation-linear-abstraction-learning-dynamics — Linear concept directions form in training by alignment, called abstraction: exactly solvable in linear nets and typically weaker in activations than in preactivations (arXiv:2607.08843) — Representation Probing
- ai-computation-interpretive-equivalence — Two interpretations are equivalent if all their possible implementations are, so whether two models share one can be estimated without writing it down, with conditions tied to representation similarity (arXiv:2603.30002) — Representation Probing
- ai-computation-massive-activation-compression-valley — Massive beginning-of-sequence activations in middle layers cause both attention sinks and a compression valley, motivating a proposed mix, compress and refine account of depth (arXiv:2510.06477) — Representation Probing
- ai-computation-geometric-algebraic-inference-tradeoff — Inference runs on learned representational geometry, cheap and suited to familiar relations, or on attention over relations given in context, flexible but costly (arXiv:2611.00387) — Representation Probing
- ai-computation-bayesian-filtering-memory-layer — Recurrent memory as exact Bayesian filtering, whose covariance steers writes to uncertain directions; Delta-rule memories are the same filter with the covariance reset (arXiv:2605.31163) — Representation Probing

## Cross-References

| Department | Bridge Type | Entry Point |
|-----------|------------|-------------|
| adaptive-systems | Stability theory | `adaptive-systems-agent-stability-index`, `adaptive-systems-context-equilibrium` |
| data-science | Detection tooling | `data-science-drift-detection`, `data-science-semantic-drift` |
| mathematics | Formal foundation | Lyapunov stability, linear algebra (activation spaces) |

## Rosetta Cluster Connections

AI Computation is the fifth member of the **AI & Computation** Rosetta cluster alongside:
- TIBS/erdos-1196-ai-proof (AI frontier mathematics)
- GFX (GPU computation)
- BLN/nonlinear-frontier (AI weather models, M5)
- CSP (complex-plane computational methods)
- DRIFT (Drift in LLM Systems — added Phase 690)

## Mapping Registration

Registered under the `ai-computation` virtual group in `.college/mappings/`. Focuses on mechanistic interpretability and alignment-fidelity concerns — the computational inside of the LLM systems that the broader AI research catalog (NASA, S36, SPS) depends on.
