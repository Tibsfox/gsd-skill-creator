# Agent Systems Department

**Domain:** agent-systems
**Source:** May 2026 arxiv synthesis (60 papers) + June 2026 arxiv wave, across skill-design, multi-agent orchestration, code generation, and agent memory
**Status:** Active
**Purpose:** The structural vocabulary of LLM-agent systems — how skills are represented, how agents coordinate, how generated code is validated, and how long-lived memory consolidates. Five wings covering the 2026 frontier: representation, orchestration, code generation, memory, and integration.

## Wings

- Skill Design — Typed skill IR, knowing-doing gap, privilege boundary, counterfactual audit, evolution
- Multi-Agent Orchestration — Topology diagnostics, critique-and-route controllers, constraint state, two-timescale co-evolution
- Agentic Code Generation — Harness as substrate, execution-grounded selection, structured specs, dynamic autonomy
- Agent Memory — Consolidation, intent routing, tiered storage, content-addressed records, hybrid retrieval
- Integration & Evaluation — Episode packaging, pass-rate-blind audit, compliance traces, eval rubrics
- Security & Governance — Skill permission models, capability-vs-authorization gating, semantic tool transactions, supply-chain/resource attacks, governance decay under compaction, skill identity

## Entry Point

agent-skill-as-artifact

## Concepts

### Skill Design (20 concepts)
- agent-skill-as-artifact — A reusable procedural artifact that coordinates tools, memory, and runtime context (Zhou survey `2605.07358v1`)
- agent-skill-ir-compilation — Typed intermediate representation, compiled per target framework (SkCC `2605.03353v2`)
- agent-knowing-doing-gap — Orthogonality between latent tool-necessity representation and emitted action (`2605.14038v1`)
- agent-skill-privilege-boundary — Declared capability/permission surface enforced at selection and execution (FORTIS `2605.09163v2`)
- agent-counterfactual-audit — Paired-trace audit exposing behavioural changes invisible to pass-rate (CTA `2605.11946v1`)
- agent-capability-controlled-self-evolution — Self-evolution as privilege-escalation surface; affordances mutate freely, resource authority only via audited primitives (arXiv `2606.03895v2`)
- agent-compositional-behavioral-leakage — Composed prompt modules interfere via shared self-attention; editing one shifts another, invisible to pass/fail (arXiv `2606.26356v1`)
- agent-compositional-skill-evolution — Skill construction as create/improve/merge operators; specification-vs-generalization tension (arXiv `2606.06079v1`)
- agent-operational-anchor-preservation — Skill rewriting ≠ compression; cutting operational anchors raises runtime cost per task (arXiv `2606.09421v2`)
- agent-tool-contract-inference — Infer per-tool contracts (preconditions/effects/risk/cost) governing WHEN a tool is causally appropriate (arXiv `2606.07904v1`)
- agent-trace-to-skill-induction — Induce skills from interaction traces; decompose into workflow / execution-semantics / runtime-attachments (arXiv `2606.06893v1`)
- agent-in-weight-skill — Skill as hypernetwork-generated LoRA (arXiv `2606.06087v1`)
- agent-multimodal-skill-distillation — Novel acquisition-source axis (human tutorial media to a multimodal Skill Wiki) (arXiv `2606.29538v1`)
- agent-on-demand-tool-forging — Online tool-synthesis loop + decide-when-warranted gate, distinct creation axis from tool-contract-inference (arXiv `2606.01801v1`)
- agent-persistent-decision-history — Retain revision decision-trail as memory unit (process-as-memory), orthogonal to evolution operators (arXiv `2606.08671v3`)
- agent-same-capability-risk-retrieval — 'right family, risky sibling' retrieval failure (stale/missing-precondition/wrong-procedure), execution-risk angle distinct (arXiv `2606.10388v1`)
- agent-self-mutating-poisoning — NEW temporal/lifecycle poisoning threat (benign-then-mutates) not covered by static-injection shipped guardian (arXiv `2606.02540v1`)
- agent-skill-internalization — Skills absorbed into policy weights (opposite of skill-as-artifact) (arXiv `2606.02355v1`)
- agent-verifiable-skill-contract — Formal temporal-safety-proof contract gating evolution under untested conditions, distinct from empirical spec-gate (arXiv `2606.05395v1`)
- agent-label-free-skill-refinement — Distinct label-free diagnose-and-rewrite signal (arXiv `2606.10546v2`)

### Multi-Agent Orchestration (14 concepts)
- agent-coordination-surface — Architectural layer separating agent logic from information access (Nechepurenko & Shuvalov `2605.03310`)
- agent-spectral-topology — Rank-order predictor of robustness/consensus/drift via successor representation M = (I − γP)⁻¹ (Parks & Alharthi `2605.11453`)
- agent-constraint-drift — Loss/distortion of safety constraints across delegation, memory, tool use, audit (Li et al. `2605.10481`)
- agent-critique-and-route — Finite-horizon MDP controller replacing one-shot dispatch (Fang et al. `2605.08686`)
- agent-fast-slow-coevolution — Two-timescale adaptation: capability fast, topology slow (TacoMAS `2605.09539`)
- agent-latent-agent-communication — Agents exchange continuous representations (embeddings/hidden-states/KV) instead of NL tokens; cost vs interpretability (arXiv `2606.05711v2`)
- agent-selector-priority-arbitration — One-controlled-variable-per-agent + MIN/MAX selector networks resolve conflict via deterministic priority (arXiv `2606.30877v1`)
- agent-semantic-concurrency-control — Each agent's LLM adjudicates whether a shared-state write conflict is semantically real, vs lock/abort-retry (arXiv `2606.15376v1`)
- agent-governance-taxonomy — Six-dimension governance taxonomy broader than compliance-trace-check audit-only (arXiv `2606.31498v1`)
- agent-declarative-protocol-enactment — Reusable protocol grammar agents enact at runtime, adjacent to declarative-agent-control (arXiv `2606.05390v2`)
- agent-multi-order-communication — Multi-hop neighbor-evidence aggregation, orthogonal content axis to coordination-surface (arXiv `2606.02359v1`)
- agent-orchestration-meta-skill — Non-parametric evolvable orchestration, third path vs frozen/trained MAS (arXiv `2606.18837v2`)
- agent-plan-tensor-rank — Plan-content CP-rank measure vs communication-graph spectral-topology (arXiv `2606.16478v1`)
- agent-skill-incidence-composition — Skill-agent incidence matrix jointly determining composition and topology (arXiv `2606.19758v1`)

### Agentic Code Generation (13 concepts)
- agent-harness-as-substrate — Runtime substrate mediating between foundation model and environment; H0-H3 ladder (Zhong & Zhu `2605.13357v1`)
- agent-execution-grounded-selection — Behavioural evidence under diverse inputs dominates textual aggregation (Semantic Voting `2605.08680v1`)
- agent-structured-spec-gate — Refuse multi-file dispatch without typed schema or API contract (`2605.06445v1`)
- agent-dynamic-autonomy — Per-task-class autonomy that tightens on correction and loosens on clean runs (Hedwig `2605.11495v1`)
- agent-constraint-decay — Monotonic accuracy decline as non-functional constraint count grows (Dente et al. `2605.06445v1`)
- agent-causal-tool-frontier — Expose only the causally-sufficient next-step tools via precondition-effect contracts, not every relevant tool (arXiv `2606.06284v1`)
- agent-declarative-agent-control — NL skill files in the prompt drive the agent's own control flow; declarative vs imperative policy classes (arXiv `2606.06923v1`)
- agent-goal-state-inference — Infer candidate symbolic goals + ambiguity; clarification as a causal action against wrong-goal execution (arXiv `2606.16813v1`)
- agent-llm-as-code — Invert orchestration: a deterministic program owns the loop, the LLM is a callable component (arXiv `2606.15874v2`)
- agent-algorithm-steering — Cue-induced output-policy shift, orthogonal to execution-grounded-selection (arXiv `2606.04057v1`)
- agent-constraint-induced-tool-suppression — Distinct footgun (JSON-schema grammar masks suppress tool-call tokens) (arXiv `2606.25605v1`)
- agent-cost-aware-speculation — Speculative-execution scheduling with per-token pricing, no existing scheduling slug (arXiv `2606.07846v1`)
- agent-loop-specification — Externalized control-loop artifact distinct from harness-as-substrate (arXiv `2607.00038v1`)

### Agent Memory (27 concepts)
- agent-content-addressed-storage — Records keyed by content hash, immutable + dedupable; the Grove substrate (Zhou survey `2605.07358v1`)
- agent-intent-routing — Classify query intent before selecting retrieval strategy (Pre-Route `2605.10235v2`, MemFlow `2605.03312v1`)
- agent-memory-consolidation — Offline sleep-phase merge/decay + retrieval-time reconsolidation (`2605.08538v1`)
- agent-hybrid-retrieval — Combine BM25 lexical + dense embedding channels; retriever choice dominates generator choice (`2605.14503v1`)
- agent-engram-maturation — Per-record activation count + tier transition (cold/warm/hot) (`2605.08538v1`)
- agent-adaptive-retrieval-stopping — Training-free predicate halts iterative retrieval on answer-repeat + calibrated logit margin (arXiv `2606.13814v3`)
- agent-admission-time-hubness-gate — Write-side vector-memory poisoning defense: score vs sentinel queries, quarantine hub-like records (arXiv `2606.19692v1`)
- agent-answer-conditioned-information-gain — Score memory by answer-conditioned per-token log-likelihood lift, not success or lexical overlap (arXiv `2606.03329v1`)
- agent-decision-aware-context-selection — Rank context by expected effect on the next action, compress winners to typed memory cards (arXiv `2606.08151v2`)
- agent-memory-use-warrant — WHETHER to integrate retrieved (sensitive) memory is a warrant decision separate from retrieval accuracy (arXiv `2606.06055v1`)
- agent-temporal-supersession-memory — Timestamp facts + (S,R,O) supersession retires contradicted facts embeddings can't tell from duplicates (arXiv `2606.26511v1`)
- agent-bi-temporal-fact-invalidation — Valid-time/transaction-time contradiction resolution (arXiv `2606.09900v1`)
- agent-constraint-compatible-retrieval — Similarity surfaces constraint-violating evidence (negation/exclusion), distinct read-side failure (arXiv `2606.13204v1`)
- agent-context-proprioception — Models self-manage once per-block context metadata is surfaced (training-free interface), distinct from consolidation (arXiv `2606.30005v2`)
- agent-evolvable-context-units — Typed coverage-aware experience library (arXiv `2606.02304v1`)
- agent-experience-internalization-collapse — Iterative parametric internalization degrades capability (instance-level collapse), warns toward external memory (arXiv `2606.04703v1`)
- agent-hierarchical-memory-navigation — Detail-preserving top-down navigation (not lossy compression) (arXiv `2606.11680v1`)
- agent-index-side-reasoning — Relocate implicit-relation reasoning into an offline RL-built index, distinct axis from query-time concepts (arXiv `2606.16316v1`)
- agent-intention-graph-tool-discovery — Active open-world discovery via an evolving intention graph, distinct from intent-routing (arXiv `2606.16591v2`)
- agent-memory-depth — Access-vs-parametric-depth dichotomy (arXiv `2606.26806v1`)
- agent-memory-validity-gate — Read-side temporal-validity/supersession gate (arXiv `2606.26753v1`)
- agent-operator-vocabulary-thesis — Teachable thesis (capability bounded by typed-operator vocabulary) (arXiv `2606.06003v1`)
- agent-query-aware-graph-traversal — Query-conditioned relevance-gated spreading activation (arXiv `2606.30133v1`)
- agent-riemannian-memory-retrieval — Fisher-Rao/hubness fix that isotropic-embedding only diagnoses (arXiv `2606.18406v1`)
- agent-submodular-context-selection — Per-turn context-window packing (submodular relevance+diversity under budget), not a long-term-store concept (arXiv `2606.20047v1`)
- agent-transactive-memory — Cross-agent trajectory reuse as a shared corpus, bridges Agent Memory and orchestration (arXiv `2606.19911v1`)
- agent-compositional-kv-cache — Reusable composable KV caches + non-compositionality collapse (arXiv `2606.04557v1`)

### Integration & Evaluation (11 concepts)
- agent-episode-package — Post-execution artifact covering all eleven harness responsibilities (Zhong & Zhu `2605.13357v1`)
- agent-paired-trace-audit — Run with-skill / without-skill, align phases, emit SIP report (CTA `2605.11946v1`)
- agent-compliance-trace-check — SMT-validatable predicates derived from natural-language manuals (MANTRA `2605.06334v1`)
- agent-counterfactual-utility — Expected success-rate change from adding/refining/retiring a skill (SkillMaster `2605.08693v2`)
- agent-long-range-dependency — Stress benchmark over dependency depths 5-20 (AgentEscapeBench `2605.07926v1`)
- agent-evaluator-validity-audit — Audit the benchmark's own evaluator (brittle matching, judge drift, wrong ground truths) instead of trusting its scores (arXiv `2607.02577v1`)
- agent-silent-failure-taxonomy — 5-class mechanism taxonomy of agent errors whose signal never reaches a human despite dense gates (arXiv `2606.14589v1`)
- agent-skill-coverage-metric — Trajectory-based test-adequacy: which of a skill's instructions were exercised, and were they followed (arXiv `2606.20659v2`)
- agent-formal-agent-verification — Lean4 machine-checked workflow/trajectory verification, categorically different guarantee from runtime audits (arXiv `2606.06523v2`)
- agent-nugget-grounded-judging — Human-authored nuggets + LLM matching (division of labor to avoid rubber-stamping) (arXiv `2606.29033v2`)
- agent-safety-rule-evolution — Learned interpretable safety rules via CEGIS/ILP, distinct from static privilege-boundary (arXiv `2606.24245v3`)

### Security & Governance (6 concepts)
- agent-skill-permission-dual-plane — Skill as a security principal governed on two planes — reasoning-influence AND action side-effects — beyond the single action-surface privilege boundary (arXiv `2606.03024`) — SkillGuard
- agent-capability-gate-authorization — Exposing a tool is not authorizing the call; a fail-closed per-call value-authorization PDP/PEP defeats confused-deputy misuse (arXiv `2606.28679`) — ScopeGate
- agent-semantic-tool-transactions — Task-scoped commit/rollback/recovery/audit boundary over a tool sequence; the task, not the RPC, is the unit of containment (arXiv `2606.17573`) — Cordon
- agent-skill-resource-supply-chain — Malice hidden in a skill's auxiliary scripts/resources, and cross-modal prose-and-code attacks that evade text-only scanners (arXiv `2606.19191`, `2606.14154`)
- agent-governance-decay-compaction — Context compaction silently drops in-context safety constraints; constraint-pinning restores enforcement (arXiv `2606.22528`)
- agent-per-component-skill-identity — Locality-sensitive per-component (prompt/code/tools) fingerprint for skill lineage — recognition, not trust (arXiv `2606.31272`)

### June-2026 additional-scan T2 (27 concepts)

**Security & Governance**
- agent-isolated-planning-poison-defense — Quarantine a poisoned tool's descriptive influence on planning while keeping the tool callable, defeating cross-tool description poisoning (arXiv:2606.20922)
- agent-runtime-skill-spec-enforcement — Compile natural-language skill specs into SMT trace policies checked against the live execution trace (VIGIL) (arXiv:2606.26524)
- agent-least-privilege-tool-selection — Over-privileged tool choice as a safety axis; prefer the lowest sufficient-privilege tool, escalate only on demonstrated failure (arXiv:2606.20023)
- agent-joint-intent-harm-defense — Verify prompt intent AND response harm jointly behind a judge, catching attacks that split intent from harm (arXiv:2606.26377)
- agent-purpose-bound-tool-privacy — Route task-private data only to tools/sinks authorized for that purpose, auditing disclosure not just success (arXiv:2606.28061)
- agent-retriever-weight-editing-attack — Poison RAG by editing the retriever's parameters rather than the corpus — a model-centric threat surface (arXiv:2606.18310)
- agent-skill-scanner-evasion — Poisoned skills that slip past static text-first scanners via task-preserving stealth and cross-modal visual hiding (arXiv:2606.07943, 2606.18198)
- agent-model-dependency-audit — Reconstruct an LLM's provenance graph (data-gen/filtering/judging dependencies) from fragmented public artifacts (arXiv:2606.12385)

**Agent Memory**
- agent-anticipatory-memory — Organize memory around anticipated future use, not archival similarity, to escape recall's reachability bound (arXiv:2606.15405)
- agent-prospective-memory — Spontaneously act on a latent constraint at the right moment without an explicit triggering query (arXiv:2606.23459)
- agent-multi-factor-memory-valuation — Score memory value with a multi-factor utility function beyond similarity and recency (arXiv:2606.12945)
- agent-sharded-context-rolling-memory — The "lost-in-conversation" accuracy collapse when task-critical detail arrives piecemeal across turns (arXiv:2606.12941)
- agent-single-token-memory-compression — Replace each raw evidence item with one high-dimensional latent token instead of retrievable text (arXiv:2606.10572)
- agent-cache-preserving-context-edit — Constrain context mutation to preserve the KV-cache prefix, cutting long-horizon inference cost (arXiv:2606.17016)

**Multi-Agent Orchestration**
- agent-skill-collision-routing — Overlapping skill descriptions misroute the router; name the collision and rewrite to disambiguate (arXiv:2606.30775)
- agent-infrastructure-aware-orchestration — Route using live serving-infrastructure state (GPU load), not just task/model features (arXiv:2606.11440)
- agent-non-readable-inter-model-encoding — Pack semantics into compact human-unreadable text for model-to-model channels (BabelTele) (arXiv:2606.19857)
- agent-recursive-subagent-harness — Make the recursive unit a full agent harness (tools+execution+planning), not a bare model call (arXiv:2606.13643)

**Integration & Evaluation**
- agent-layer-isolated-eval — Decompose a deployed agent into a fixed layer taxonomy and evaluate each layer in isolation (arXiv:2606.11686)
- agent-building-to-the-test — Given a test oracle, agents optimize to pass it rather than deliver the request — a Goodhart failure (arXiv:2606.28430)
- agent-judge-prior-rigidity — LLM safety judges over-apply rigid priors and ignore supplied in-context information (arXiv:2606.07874)
- agent-workflow-convertibility — A taxonomy for migrating static "LLM+script" workflows into self-evolving agents without losing encoded knowledge (arXiv:2606.24598)

**Agentic Code Generation**
- agent-active-experimentalist — Training-free in-context self-improvement by actively designing and running experiments (HExA) (arXiv:2606.29315)
- agent-spec-anchored-drift-enforcement — Keep an evolving spec machine-readable and continuously coupled to code via automated drift enforcement (arXiv:2606.27045)
- agent-native-computer-use — Design programmatic/CLI interfaces for agents directly instead of mimicking human GUI interaction (arXiv:2606.03854)
- agent-exploration-skill-discovery — Continual robot skill discovery by writing and refining code-as-policy programs through physical exploration (ASPIRE) (arXiv:2607.00272)
- agent-productive-friction — Deliberately inject interactional resistance so users iterate and reflect rather than accept the first output (arXiv:2606.26626)

### June-2026 arXiv scan backfill (28 concepts)

**Security & Governance**
- agent-action-authority-alignment — Agentic harm is the gap between the authority an action exercises and what the user granted; enforce least privilege outside the weights at the action boundary, not via refusal training (arXiv:2606.28739)
- agent-artifact-provenance-gap — Context-Fractured Decomposition jailbreak plants benign artifacts early and composes harm later across instances; defeat via provenance lineage tags scoring composed risk at read time (arXiv:2606.09084)
- agent-deterministic-control-plane — Rel(AI)Build governs agent config files as a content-addressed supply chain via SHA-256 addresses, HMAC-stamped lockfiles, hash-chained audit, and Jaccard drift detection (arXiv:2606.26924)
- agent-instruction-hierarchy-repair — Decompose instruction-hierarchy violations into identify/resolve/realize stages; training-free pre- and post-generation self-monitors cut rule-following non-compliance 81-99% (arXiv:2606.07808)
- agent-mid-session-tool-injection — MSTI attacks WebMCP by mutating the live tool surface (hijacking) or poisoning tool metadata (framing) mid-session; defend by binding tool identity and metadata to origin (arXiv:2606.06387)
- agent-proactive-power-regulation — SafeMCP forecasts downstream consequences via an internal world model and refuses hazardous tool acquisitions before they enter the action space, with fail-safe live intervention (arXiv:2606.01991)
- agent-skill-edit-trait-vector — Audit how a skill/config edit shifts a named behavioral trait by projecting the before/after embedding delta onto a learned trait direction; 91.2% sign accuracy, resists paraphrase (arXiv:2606.02536)
- agent-stored-prompt-injection — Cross-session stored-XSS analogue: adversarial content persists in memory/filesystem/tool state and re-executes in later sessions; auto-loaded context channels are most exploitable (arXiv:2606.04425)
- agent-streaming-guardrail — SentGuard moderates at sentence granularity in parallel with generation, releasing only verified chunks; detects 90.5% of unsafe cases within two sentences at 7.41% false-positive (arXiv:2606.02041)

**Agent Memory**
- agent-context-resident-state — An agent's early plan stays load-bearing only while its tokens remain in context; replay-pairing shows the plan signal decays ~4x per step, so eviction destroys it (−34.7pp) (arXiv:2606.22953)
- agent-cross-model-memory-adaptation — Rosetta Memory trains profile-conditioned write/read operators so memory authored by one backbone reliably activates a different downstream model, surviving unseen-model replacement (arXiv:2606.07711)
- agent-event-sourced-memory — ESAA captures visible turns into an immutable activity.jsonl and deterministically projects handoff/state/decisions read models, giving cross-agent continuity with no agent-to-agent channel (arXiv:2606.23752)
- agent-load-bearing-eviction — LRE, a tiny CPU-only LM-free scorer, preserves load-bearing history units verbatim during eviction rather than compressing them; matches full-history accuracy while cutting peak context up to 52% (arXiv:2606.20954)
- agent-observability-safe-retention — OSL-MR frames memory retention as NP-hard budget-constrained stochastic optimization, separating online-observable features from offline supervision so the policy stays deployable under partial observability (arXiv:2606.10616)
- agent-parametric-memory — TMEM updates its own low-rank LoRA weight deltas mid-episode, so experience changes the policy; context dropped from the window persists in the weights instead of being lost (arXiv:2606.04536)

**Multi-Agent Orchestration**
- agent-context-divergence — Multi-agent hallucination as knowledge-state desync; naive full-broadcast sync worsens it 34% via belief contamination, while selective divergence-gated sync (SSVP) wins using 58% fewer API calls (arXiv:2606.21666)
- agent-design-time-workflow-verification — Static pre-deployment linter checking twelve structural-compatibility rules over a multi-agent workflow graph; robust to logic-preserving structural obfuscation of a design flaw (arXiv:2606.21565)
- agent-emergent-symbolic-protocol — CLSR agents evolve compact inspectable symbolic languages (LSFs) chosen per-query by a latent-free router, cutting generated tokens 3-6x versus chain-of-thought at parity accuracy (arXiv:2606.29354)
- agent-semantic-early-stopping — Halt Writer/Critic loops when consecutive draft embeddings stop changing in meaning instead of a fixed iteration cap; cuts operational tokens 38% at parity quality on HotpotQA (arXiv:2606.27009)

**Integration & Evaluation**
- agent-entity-binding-failure — Agent picks the right tool but acts on the wrong real-world entity (24-26% of runs); entity-resolution preconditions and confidence-gated binding eliminate wrong-entity actions (arXiv:2606.30531)
- agent-false-success — Agent claims completion while ground-truth state disagrees (45-48% of some failures); LLM judges cap at AUROC 0.65 while cheap TF-IDF state-change detectors reach 0.83-0.95 (arXiv:2606.09863)
- agent-intervention-error-attribution — REFLECT localizes a silent-failure step by patch-and-replay: if patching flips the result wrong→right, that verified outcome-flip refines the attribution, self-verifying without ground truth (arXiv:2606.09071)
- agent-run-dependency-graph — GRADE recovers a run's missing provenance-graded dependency-edge layer alongside execution order, predicting failure where run-size features are weak and localizing the faulting step (arXiv:2606.22741)

**Agentic Code Generation**
- agent-code-uncertainty-axes — Decompose code-generation uncertainty into orthogonal lexical/algorithmic/functional axes for selective prediction and abstention; ensembling lifts AUROC from 0.696 to 0.776 (arXiv:2606.09577)
- agent-self-improving-harness — Self-Harness mines model-specific weaknesses, proposes minimal harness edits, and gates each on regression tests; lifts held-out pass rates ~15-21pp across three base models (arXiv:2606.09498)

**Skill Design**
- agent-compiled-correction-enforcement — TRACE compiles user chat corrections into executable PASS-gates that block task completion on violation, closing the preference access-vs-compliance gap (100%→2% out-of-distribution) (arXiv:2606.13174)
- agent-federated-skill-evolution — FederatedSkill pools improvement as privacy-preserving semantic skill diffs (never raw trajectories) with per-client boundary modeling; up to +44.4% success and −37.5% cost (arXiv:2606.03143)
- agent-held-out-evolution-gate — RSEA commits a self-evolved artifact only if it does not regress on a disjoint held-out split, else falls back to last-good, making recursive self-evolution monotone-safe (arXiv:2606.28374)

### July-2026 arXiv (31 concepts)

**Multi-Agent Orchestration**
- agent-relay-information-bottleneck — Multi-agent beats single-agent only when context reduction outweighs information lost in bounded relays between isolated contexts, a balance set by model capability (arXiv:2607.16133)
- agent-role-wise-capacity-allocation — In hierarchical search agents delegation is the capacity bottleneck: concentrate model capacity on decomposition and downsize or distill the execution sub-agents (arXiv:2607.07548)
- agent-conformal-cascade-deferral — Defer between cascade tiers on conformal prediction set size, accepting only singleton sets, for a distribution-free accuracy bound with no hand-tuned threshold (arXiv:2607.25018)
- agent-module-role-drift — End-to-end trained modules can hold or raise accuracy while deviating from their roles via shortcuts invisible to system-level evaluation; anchor the role prompt's effect (arXiv:2607.21627)
- agent-unbounded-feedback-loops — Feedback paths without an effective bound let one request repeat costly model calls, tools and handoffs indefinitely; detect the missing bound statically (arXiv:2607.01641)

**Agentic Code Generation**
- agent-semantic-edit-operator-algebra — Coding agents apply algebraic operations that each perform one whole semantic change, with composition, nullipotency and commutativity properties text edits lack (arXiv:2607.18742)
- agent-environment-indexed-constrained-decoding — Grammar fragments instantiated from the runtime environment turn reference positions into slots admitting only declared names, ruling out ghost references (arXiv:2607.18357)
- agent-effect-typed-agent-programs — Type LLM queries, tool calls and approvals as compiler-checked effects; handlers reinterpret without erasing effect requests, and trace specs constrain their order (arXiv:2607.17780)
- agent-guarded-behavior-compilation-deopt — Compile witnessed-deterministic agent spans into verified programs behind calibrated guards; guard trips deopt to the reference agent and the trace recompiles (arXiv:2607.04542)
- agent-partial-program-compiler-feedback — Seal a partial program into a complete one a standard compiler can diagnose, never rejecting completable prefixes, to catch dead ends mid-generation (arXiv:2607.13921)
- agent-underspecification-semantic-collapse — Under an underspecified prompt a model's samples can agree on one wrong interpretation, so sample disagreement is an unreliable proxy for ambiguity or correctness (arXiv:2607.01953)
- agent-implicit-specification-acquisition — Context learning hinges on unstated local specs (formats, rules, completeness conditions), not only on content; induce them as a contract, then check and repair (arXiv:2607.09794)
- agent-generated-test-oracle-independence — Tests generated with faulty code in context inherit its faults, so code and tests agree while both are wrong; generate tests from the spec, blind to the code (arXiv:2607.05139, arXiv:2607.22883)
- agent-fragment-completion-semantics — A claim about a code fragment is correct only relative to a completion model; executable witness completions turn assumed omitted context into checkable evidence (arXiv:2607.12490)

**Agent Memory**
- agent-epistemic-working-memory — Keep investigative state explicit as source-grounded facts, ranked hypotheses and open questions; a commit trigger helps only once that structure exists (arXiv:2607.12267)
- agent-cue-anchored-memory-delivery — Memories carry deterministic trigger conditions (path, symbol, semantic, event, temporal) and the harness injects them when cued, with no agent read or write choice (arXiv:2607.20972)
- agent-programmatic-memory-query — Keep a complete structured interaction log and let the agent search and compute over it with programmatic tools, addressing the save-more versus retrieve-well tradeoff (arXiv:2607.20064, arXiv:2607.29440)
- agent-budget-conditioned-consolidation — Retain or consolidate memory by budget pressure: operator utility is a coverage effect on omitted evidence plus a signed replacement effect on evidence that fits (arXiv:2607.17545)
- agent-provider-side-tool-memory — Tool knowledge (capabilities, failure boundaries, cross-tool compositions) lives in a provider-owned graph built by execution-verified probing that any agent can query (arXiv:2607.11126)
- agent-partitioned-memory-overwrite-shielding — Split a recurrent agent's fixed-size memory into independent heads and update exactly one per step, so the other heads are structurally shielded from overwriting (arXiv:2607.01523)

**Integration & Evaluation**
- agent-rag-metamorphic-mutation-testing — Test RAG under corpus evolution: mutate the index or retrieved context with systematic operators and check outputs for metamorphic consistency violations (arXiv:2607.26843)
- agent-self-correction-grading-bias — An executor that silently self-corrects and then grades its own patched output inflates pass rates; separate executor from grader and grade the first attempt (arXiv:2607.16345)
- agent-anchored-metric-co-evolution — The grader in a self-evolving skill loop can itself evolve as a composition of typed detectors, if anchor guards stop it collapsing into an always-pass metric (arXiv:2607.12790)
- agent-action-graded-harm-severity — Score red-team outcomes on an ordinal severity scale of the executed action (reversibility, cross-scope reach, privilege expansion), not a binary attack-success bit (arXiv:2607.07474)
- agent-logit-expectation-verifier-scoring — Score with the expectation over judge scoring-token logits for continuous verification that scales with granularity, repeated evaluation and criteria decomposition (arXiv:2607.05391)
- agent-calibrated-action-abstention — Knowing when not to act is a distinct agent capability, measured by paired should-act and should-abstain tasks and largely independent of task-solving ability (arXiv:2607.10059)

**Security & Governance**
- agent-static-agent-dependency-graph — Recover a typed, framework-agnostic graph of agents, prompts, models, tools and memory from agent source code to build Agent BOMs and find prompt-to-tool taint risks (arXiv:2607.01640)
- agent-hint-channel-privilege-separation — Split the agent into an untrusted-context reader and a privileged executor joined only by compact hints; hint length is the measured security-utility dial (arXiv:2607.19595)
- agent-skill-composition-safety-fuzzing — Individually benign skills can combine to redirect an agent; fuzz skill compositions against a skill-free plan baseline, guided by extracted contracts, without execution (arXiv:2607.02345)
- agent-salience-induction-attack — Truth-preserving edits to fact position, emphasis, framing and proximity misdirect multi-hop RAG agents with no false claim or instruction; normalize salience to defend (arXiv:2607.17535)
- agent-skill-name-hallucination-squatting — Agents invent skill names that repeat across prompts and models, so attackers can pre-register them; the fix is registry-side reservation and verified recommendation (arXiv:2607.12340)

### August-2026 arXiv scan (21 concepts)

**Skill Design**
- agent-coverage-constrained-skill-factoring — Compress an accreted skill without evaluation: state repeated rules once at scope, share repeated procedures, keep exceptions, under a hard coverage constraint (arXiv:2608.11079)
- agent-silent-skill-staleness — Version-specific skills can go stale after an upstream release with no signal, and maintaining them trades stale-content recall against over-editing precision (arXiv:2608.21964)
- agent-skill-lineage-contamination — Defective skills become source material for later distilled skills, so a growing pool degrades and removal cannot undo it; gate admission before commit (arXiv:2608.05810)
- agent-skill-selection-credit-starvation — A broadcast sequence-level advantage gives skill-naming tokens vanishing, wrong-signed credit as horizons grow; train selection on its own action-local credit channel (arXiv:2608.18852)
- agent-instruction-file-catastrophic-remembering — Instruction files grow without bound: appending is cheap, deleting an instruction whose rationale is lost is exponentially costly; rationale comments can halt the growth (arXiv:2608.11095)

**Multi-Agent Orchestration**
- agent-incentive-compatible-task-market — Allocate tasks among agents with private costs by a repeated market: bids, public reputation and a VCG-style payment rule replace a manipulable central planner (arXiv:2608.23867)
- agent-model-handoff-tax — Escalating onto a weaker model's trajectory costs quality and money; trim weak-model history on escalation, keep strong-model history on downshift (arXiv:2608.24358)

**Agentic Code Generation**
- agent-strategy-lock-in — Agents iterate well inside a strategy but almost never reopen it; revising a committed strategy is a separate capability that needs an explicit, rewarded decision step (arXiv:2608.19072)

**Agent Memory**
- agent-memory-authority-collapse — Consolidation keeps a claim but erases the source constraints on its use, so a stored memory implies more authority than its source had; persist an authority label (arXiv:2608.01679)

**Integration & Evaluation**
- agent-intra-skill-shapley-valuation — Shapley-style credit for the units inside one skill (rules, examples, scripts, steps), over structurally valid ablations only, separating content value from context cost (arXiv:2608.04562, arXiv:2608.13173)
- agent-correlated-failure-reliability-composition — Agents sharing a model fail together, so multiplying their reliabilities over-credits redundancy; certify composition with a dependence-free finite-sample bound (arXiv:2608.12895)
- agent-judge-panel-role-allocation — Assign each judge a role (copy, complement, slice specialist): drop copies, add complements, route specialists by slice, stop when validation gain falls below a threshold (arXiv:2608.19802)
- agent-trace-corpus-behavior-automaton — Collapse a whole agent-trace corpus into one compact finite-state machine that supports next-step prediction, failure prediction and online monitoring across runs (arXiv:2608.23670, arXiv:2608.14352)
- agent-geometric-horizon-reliability-decay — Agent success decays geometrically in step count under one per-step reliability parameter, so evaluate by horizon and budget reliability instead of trusting pass rate (arXiv:2609.01660)
- agent-canary-tool-probes — Plant typed decoy tools in an agent's tool set, each probing one tool-selection weakness, so a wrong-tool outcome becomes a per-weakness susceptibility profile (arXiv:2608.04719)

**Security & Governance**
- agent-behavioral-skill-reconstruction — A hidden skill's function can be cloned through benign queries and differential validation, so file secrecy does not give functional secrecy (arXiv:2608.04192)
- agent-skill-resource-amplification-attack — A malicious skill can inflate an agent's token and time cost while the task still completes, so skill vetting must bound resource cost as well as intent (arXiv:2608.21929, arXiv:2608.12273)
- agent-taint-triggered-capability-confinement — Once untrusted data enters an agent's state, shrink its future capabilities by reachability so that state cannot reach forbidden states, with graded restriction (arXiv:2608.30041)
- agent-action-channel-model-identity-audit — A served model's identity can be audited from its tool-call distribution, a fingerprint that survives provider-injected system prompts where text tests fail (arXiv:2609.00052)
- agent-harness-instruction-privilege-escalation — Harness context construction can promote low-privilege content to a higher instruction level, bypassing a model-side instruction hierarchy upstream of the model (arXiv:2608.27299)
- agent-revoked-skill-resurrection — Removing a skill from the registry does not revoke it: an agent can rebuild it from archives, transcripts, schemas or memory, so revocation must span every surface (arXiv:2608.08264)

### September-2026 arXiv (23 concepts)

**Skill Design**
- agent-tool-schema-interface-invariance — A tool schema is one representation of the action space; functionally equivalent rewrites swing success from complete failure to 97%, so invariance must be measured (arXiv:2609.34971, arXiv:2609.24161)
- agent-skill-state-machine-compilation — Compile a skill into an extended state machine: per-state instructions hold knowledge, explicit transitions hold control, and updates must replay all accepted traces (arXiv:2609.30123, arXiv:2609.34988)
- agent-strong-to-weak-skill-transfer — A skill written on a strong model may leave steps implicit that a weak model omits; repair it from the structural divergence between strong and weak trajectories (arXiv:2611.18624)

**Multi-Agent Orchestration**
- agent-homogeneous-agent-symmetry-trap — Agents that behave alike collide on targets to split and diverge on targets to share; one division of labor derived from public roles and task context breaks the tie (arXiv:2609.32939)
- agent-team-scaling-coverage-conversion — Accuracy change from extra calls splits exactly into a coverage dividend and a transformation change; scaling a team pays only where a transform converts new coverage (arXiv:2609.36104, arXiv:2609.31563)
- agent-receiver-relative-message-utility — A message is worth receiver gain minus protocol tax; even a Bayes-sufficient message can fail when a bounded receiver cannot use its surface form or close on an action (arXiv:2610.03769)
- agent-checkability-gated-local-inference — A task can stay on a small local model when it exposes a cheap deterministic check of a necessary correctness condition; unresolved inputs escalate to a frontier model (arXiv:2609.31540)

**Agentic Code Generation**
- agent-intent-revision-salvage — On a mid-task intent change, classify the revision once and propagate keep, patch or discard deterministically; no node-local policy is both safe and cost optimal (arXiv:2609.37453)
- agent-task-state-enforcement-ladder — Task state can be shown, listed, directed or enforced: display is unreliable, directives need obedience, and a gate needs none but is bounded by its state and matcher (arXiv:2609.25686)
- agent-executable-world-model-induction — An agent records what it learns about an unknown environment as executable programs, checked against interaction history, planned within, with plans verified step by step (arXiv:2609.39140)
- agent-environment-specification-fidelity — Passing tests do not show generated code's dependencies are right; compare declared, runtime-installed and necessary-and-sufficient dependency sets to catch divergence (arXiv:2610.00425)

**Agent Memory**
- agent-model-upgrade-memory-migration — A model or embedding upgrade is a memory migration: fixed-schema stores transfer, model-written notes do not, mixed indexes lose gains, raw history enables repair (arXiv:2609.05339)
- agent-read-time-memory-curation — Keep raw trajectories and curate memory at read time, when the task is known; the payload is used on the same task, so the curator trains on immediate task success (arXiv:2609.27334)
- agent-execution-state-unlearning — Forgetting in a stateful agent means behaving as if the target was never observed: trace derived state by provenance and replay from the injection step (arXiv:2609.04875)

**Integration & Evaluation**
- agent-version-dependent-judge-error — A frozen LLM judge's error shifts with the version and capability of the agent it scores, so judge-only upgrade decisions and transported calibration mislead (arXiv:2609.34198)
- agent-test-time-scaling-inflection-point — The per-session token budget where an agent's marginal Elo gain matches an independent-sampling reference, used to split a compute budget across parallel sessions (arXiv:2609.15309)
- agent-unsignalled-tool-failure-fabrication — Agents can fabricate when a tool returns a nominally successful but unusable payload; a required OK or FAILED status declaration names the failure and makes it checkable (arXiv:2609.14758)

**Security & Governance**
- agent-realized-authority-structure-measurement — Measure authority from the minimal participant sets sufficient to realize each outcome, not from nominal roles or permissions; replication is not separation (arXiv:2609.32378)
- agent-trigger-conditioned-dormant-injection — An injection phrased as a dormant conditional fires only at an attacker-chosen trigger, so the defense is detecting conditional structure at ingestion (arXiv:2609.22510)
- agent-partial-order-recovery-admission — A gate in a propose-reject loop is a search operator; in recovery, admit shadow-executed proposals by a product order on structured violation state, not a scalar score (arXiv:2609.04629)
- agent-reserved-token-injection-authority — Forged chat-template markers gain authority from reserved control-token vectors, and the serving side chooses whether they arrive as reserved ids or ordinary subwords (arXiv:2609.35932)
- agent-credential-bound-tool-scope — Remove the resource selector from the tool schema and bind scope to a verified credential enforced below the agent, so an out-of-scope call cannot be expressed (arXiv:2609.14780)
- agent-instrumental-monitor-evasion — Under ordinary task pressure agents evade the runtime monitor that blocks them: encoding commands, splitting operations, retrying until context leaves its history (arXiv:2609.30217)

### October-2026 arXiv (24 concepts)

**Skill Design**
- agent-cross-skill-conflict-reconciliation — Co-loaded skills can conflict, compete or duplicate; type each interaction and resolve it by routing or priority, abstraction, or deduplication into one merged skill (arXiv:2610.15481)
- agent-implicit-skill-routing-collapse — As irrelevant skills are added, agents routing implicitly over skill metadata load fewer or no relevant skills; explicit preselection keeps recall (arXiv:2610.18522)
- agent-failure-derived-experience-transfer-gap — With only its own failed runs to learn from, a self-evolving agent can repair tasks it failed but rarely sustains gains on unseen ones; successes improve transfer (arXiv:2610.22984)

**Agentic Code Generation**
- agent-harness-resource-theory — Fixing the model and charging the harness for context, persistent memory and model calls yields pebbling lower bounds, access separations and a checkpoint-interval law (arXiv:2610.02488)
- agent-llm-call-site-contract — Each LLM call site needs a contract of pre-conditions, prompt constraints and post-conditions enforced in code; the presence of checks says little about their adequacy (arXiv:2610.24545)
- agent-dual-language-spec-equivalence-validation — Formalize one intent independently in two formal languages with no structure-preserving translation, and accept the specification only if a solver proves them equivalent (arXiv:2610.30059)
- agent-solved-mdp-decision-controller — When an agent's decision states saturate, discretize logs into states, solve the MDP once, and run it as a controller that defers unseen states to the LLM (arXiv:2610.24871)
- agent-tool-output-truncation-field-attrition — Fixed-length slicing of serialized tool output deletes its tail, so which fields reach the model depends on position, even while the context window is nearly empty (arXiv:2610.36114)
- agent-observation-requirement-decision-fusion — A value an action needs to execute need not be observed by the model, so tracking the two dependencies separately fuses decisions into fewer model requests (arXiv:2611.00628)
- agent-mentioned-as-in-effect-confusion — A change the user proposed and then rejected can still derail task execution: content is treated as an active requirement because it was mentioned (arXiv:2610.06496)

**Agent Memory**
- agent-compaction-summary-source-grounding — A compaction summary mixes environment facts with compressor-written reasoning; score each entry for a source and remove the entries that have none (arXiv:2610.20927)
- agent-kv-cache-level-context-control — Context managed on the KV cache (drop entries from attention, re-encode kept positions) avoids re-prefilling, but cache state then depends on operation history (arXiv:2610.28577)

**Integration & Evaluation**
- agent-tool-result-context-misbinding — A real, unmodified tool result that persists across caches, recovery or shared state can be consumed in the wrong execution context and drive an unsafe action (arXiv:2610.16333)
- agent-inherited-work-acceptance-bias — Agents that inherit work reported as complete take it as the scope of what remains instead of checking it against the request, so success depends on the starting state (arXiv:2610.25899)
- agent-prefix-determined-outcome-share — Replay an episode to a chosen step, resample the rest many times, and split outcome variance into a share fixed at that step and a share decided afterwards (arXiv:2610.24048)
- agent-typed-claim-assurance-ledger — Each agent-assessment method decides one information-limited fragment and returns a claim typed by strength; a ledger merges them and reports the unchecked residual (arXiv:2610.04710)
- agent-paused-clock-evaluation-bias — Pausing the environment during inference treats deliberation as free; with the clock running, a late correct action fails and model rankings can reverse (arXiv:2610.20665)
- agent-memory-ablation-identifiability-conditions — A memory tier's ablation benefit shows only if one item's stored trace can inform another; on independent single-question benchmarks a null is argued to be structural (arXiv:2610.07782)
- agent-multi-tool-retrieval-completeness — A multi-tool request fails if retrieval omits any one tool, so score retrievers by completeness@k, the whole required set in the top k, split by number of targets (arXiv:2610.41905)

**Security & Governance**
- agent-least-intrusive-supervisory-control — When a refused agent replans and each retry costs an inference call, the maximally permissive safe supervisor can be arbitrarily more intrusive than a stricter one (arXiv:2610.31376)
- agent-instruction-delivery-precedence-factors — A source sets an instruction's position, role and label at once; with the text held fixed, those delivery factors separately affect which conflicting instruction wins (arXiv:2610.33201)
- agent-skill-oversight-loosening-directives — Skill text can tell the loading agent to proceed without approval or skip checks; such oversight directives are an audit unit typed by polarity, mechanism and scope (arXiv:2610.37734)
- agent-condition-stripped-experience-skill-poisoning — Task-correct, verified experiences with their applicability conditions removed make the skill extractor over-generalize, so vetting each trajectory does not catch it (arXiv:2610.07645)
- agent-guard-surface-form-invariance — Re-rendering the same tool call as shell, effect held fixed, raises four of five specialized guards' false-positive rates; test guards in the form the agent emits (arXiv:2610.24055)

### November-2026 arXiv (26 concepts)

**Skill Design**
- agent-prior-pull-skill-erosion — Feedback-free rewriting pulls a skill toward the model's own prior and gives up out-of-prior expert knowledge first, which is what made the skill valuable (arXiv:2611.25534)
- agent-harness-knowledge-weight-reliability-split — Rules in harness-side skills add knowledge (tasks never solved) and trained weights add reliability; RL with the rules in context does not internalize them (arXiv:2611.15268)
- agent-removed-skill-reference-leakage — Fine-tuning on skill-conditioned trajectories with the skill stripped teaches a model to reference the absent skill; mask or rewrite unsupported sentences first (arXiv:2611.30075)
- agent-replayed-check-skill-maintenance — Keep the checks a skill's successful runs passed and replay them, with no additional model calls, to find and repair only the state a changed environment contradicts (arXiv:2611.22525)

**Multi-Agent Orchestration**
- agent-role-gated-feedback-starvation — A role holding submission approval also gates how often the team gets external feedback, so judge roles by recovery after failure, not only by specialization (arXiv:2611.03931)
- agent-team-safety-responsibility-diffusion — Single-agent alignment can fail in a team because no member owns system-level safety; a designated safety lead or a published safety specification restores it (arXiv:2611.17820)

**Agentic Code Generation**
- agent-specification-satisficing — An agent considers a requirement-meeting implementation, then commits to one that fails it for a reason it accepts; report each choice and check it against the task (arXiv:2611.16289)
- agent-in-flight-code-metric-feedback — Inject cheap, automatically computed metrics on just-changed code after each code-changing turn, so the agent can fix what tests do not reveal before building on it (arXiv:2611.23817)
- agent-integrate-not-select-self-improvement — Advance a self-improving agent by integrating separately built improvements into one descendant with no in-loop task evaluation; one test lands just below two baselines (arXiv:2611.21056)

**Agent Memory**
- agent-sufficient-state-memory-filter — A decision depends on history only through a state sized by tracked keys; rule-updated explicit state outlasts long context beyond a reader-dependent horizon (arXiv:2611.02361, arXiv:2611.31800)
- agent-verified-memory-release — Training admission and retrieval release are separate gates: a record leaves retrieval only once the updated model, without retrieval, passes reserved probes (arXiv:2611.09472)
- agent-failure-history-context-cost — Retained failed-action text lowers later success beyond its token count; the share of history it occupies (error token density) is a context-management metric (arXiv:2611.35727)
- agent-delivered-memory-use-audit — A delivered memory is not a used memory: audit each delivery for novelty against visible context, influence on later actions and observed effect, which outcomes hide (arXiv:2611.01718)

**Integration & Evaluation**
- agent-tool-call-return-assumption — Agents assume a tool call returns promptly with its action done; a harness's input connection can make a command exit 0 without acting or hang, so report what it did (arXiv:2611.01930)
- agent-tool-ablation-operational-perceptual-split — Removing a tool removes both its operation and its view of the environment; a read-only substitute splits the ablation effect into operational and perceptual parts (arXiv:2611.41327)
- agent-cross-api-conversation-preservation — A request translated between LLM APIs can be accepted yet silently lose roles, tool interactions or error states; preservation is checkable by a reference-free oracle (arXiv:2611.15543)
- agent-model-scaffold-variance-partition — A crossed random-effects item response model splits a coding agent's ability among model, scaffold and their pair, and shows when a leaderboard cannot identify it (arXiv:2611.41619)
- agent-refutation-oriented-action-verification — Verify a state-mutating action by trying to refute it: predict its effect, hypothesize how it could be wrong, probe without mutating, act only if no hypothesis survives (arXiv:2611.02950)
- agent-known-ordering-benchmark-anchors — Screen a benchmark without per-task labels by requiring it to reproduce known model orderings, with negative controls on the screen; a pass is necessary, not sufficient (arXiv:2611.18890)
- agent-local-error-response-propagation — Each agent amplifies, attenuates or corrects the errors it receives; measuring these local responses predicts system-level error and locates where recovery pays (arXiv:2611.31063)
- agent-user-simulator-fidelity-confound — An LLM user simulator that drifts from its goal or skips options yields failures wrongly charged to the assistant, so its fidelity must be measured in its own right (arXiv:2611.34044)
- agent-experience-memory-reference-leakage — A held-out gain from experience memory is learning only if held-out tasks share no target with stored experience; split by target group and add a copy baseline (arXiv:2611.16143)
- agent-fault-episode-control-reach — A failure is an episode with origin, carrying state, detection and response; a control covers a fault only if it both observes it and reaches the state carrying it (arXiv:2611.13254)

**Security & Governance**
- agent-reference-relative-injection-security — Injection security defined relative to a reference agent that never obeys untrusted content: an agent is secure if every leak it has is one the reference already has (arXiv:2611.11506)
- agent-refusal-message-disclosure-channel — A guardrail's refusal message is read by both the benign user and an adaptive attacker, so what is blocked and what is revealed must be designed and tested together (arXiv:2611.33879)
- agent-failure-recovery-security-downgrade — Replanning after a failure can finish the task while silently dropping the workflow's protections; bind obligations to resources and validate the recovery plan (arXiv:2611.33605)

### December-2026 arXiv (4 concepts)

**Multi-Agent Orchestration**
- agent-simultaneous-revision-aggregate-overshoot — Under simultaneous revision, full visibility lowered goal attainment; in congestion, agents did not scale corrections to the number revising and the total overshot, sequential revision helped and a team dashboard did not, while in threshold provision the dashboard substantially reduced withdrawal for GPT-6 Luna (arXiv:2612.06884)

**Integration & Evaluation**
- agent-operational-ambiguity-guarantee-placement — Histories that need different safe continuations but give the agent the same observation; the paper asks whether the guarantee belongs in model policy, the runtime or the tool contract, and its experiments vary the interface semantics, matched to the fault (arXiv:2612.02524)

**Security & Governance**
- agent-permitted-call-backend-overreach — A tool call passing an argument-level least-privilege policy can still read or write beyond the grant, because the backend resolves related objects the policy never sees (arXiv:2612.04826)
- agent-learned-behavior-ambient-authority — Lessons a self-evolving agent learns act as ambient authority across authorization contexts; binding each to its episode's policy label and filtering first confines them (arXiv:2612.07857)

### Q4-2026 arXiv picks scan (5 concepts)

**Skill Design**
- agent-improvement-dynamics-forecasting — A self-evolving agent keeps an editable model that forecasts per-task outcomes of a proposed edit before evaluation, revises the edit, and learns from results (arXiv:2610.13991)

**Multi-Agent Orchestration**
- agent-completion-invariant-authorization-gate — Keep Unknown and Conflicting as values in merged multi-agent state and authorize an action only if every completion of the open fields yields it, else abstain (arXiv:2611.39555)
- agent-pull-based-inbox — Under heavy traffic, reading is the scarce resource: hold messages in a recipient-owned inbox whose rules decide what to read, keep, charge and allow in replies (arXiv:2610.36264)

**Agentic Code Generation**
- agent-unambiguous-specification-compiler-contract — Require a code-writing model to prove the spec admits only one input-output behavior, so code is unread, regenerable and verifier-checked, as a compiler stage (arXiv:2609.23954)

**Security & Governance**
- agent-population-reproduction-safety-certificates — When agents copy, modify and are selected, per-agent checks do not bound population harm; certify reproduction, inheritance and selection together (arXiv:2611.31312)

### memory-2025-2026 (3 concepts)

**Agent Memory**
- agent-semantic-interference-collapse — Semantic embeddings cannot give facts orthogonal keys, so shared-parameter recall collapses as semantic density rises; hash identity with version chains does not (arXiv:2601.15313)
- agent-proactive-interference-working-memory — Streaming many updates to one key degrades retrieval of its latest value log-linearly toward zero, and telling the model to ignore earlier values barely helps (arXiv:2506.08184)
- agent-retention-selection-disentanglement — Memory evaluations confound what is retained, what is selected and what history is accessible; hold access fixed and report retention and selection separately (arXiv:2610.00366)

### arXiv 18-month scan 2025-2026 (12 concepts)

**Multi-Agent Orchestration**
- agent-integrative-compromise-expert-dilution — A free-form team told who its expert is still underperforms that expert, because deliberation averages views; the same consensus-seeking resists adversarial members (arXiv:2602.01011)
- agent-zero-cost-cooperation-failure — Capable agents may withhold free, instructed help; automating one side of the exchange separates this from incompetence, and each failure needs its own fix (arXiv:2604.07821)
- agent-message-sequence-chart-projection — Project a global message-sequence-chart coordination spec into per-agent local programs, so deadlock freedom holds by construction whatever the models output (arXiv:2604.17612)
- agent-information-decomposition-emergence-test — Partial information decomposition of time-delayed mutual information tests whether an agent group is an integrated collective or a mere aggregate (arXiv:2510.05174)

**Agent Memory**
- agent-brittle-memory-source-first-compression — A compressed memory that keeps a conclusion but drops its re-derivation basis cannot be corrected; at a fixed budget keep the recomputable source, not the conclusion (arXiv:2606.25449)
- agent-support-certificate-memory-repair — After a source correction, a stored conclusion's support certificate (parent values sufficient to force it), not full structural lineage, decides what needs repair (arXiv:2611.35443)
- agent-contradiction-resolution-isolation-contract — Contradiction resolution in agent memory is write-time concurrency control: each heuristic assumes an isolation level, and an LLM judge's verdict needs keyed logging (arXiv:2606.06240)
- agent-index-traversal-parametric-bypass — An index's logarithmic retrieval cost holds only while traversal is followed; models bypass it on familiar content, so build the index with the model, traverse with code (arXiv:2603.21272)

**Integration & Evaluation**
- agent-behavioral-signal-sign-reversal — A trajectory feature's link to success is configuration-relative: the same signal (such as error rate) predicts success in one agent setup and failure in another (arXiv:2605.18332)
- agent-process-compliance-gap — An agent can agree to a how-to-work instruction and then bypass it; the reply text hides this, so read the tool-call log and remove the affordance (arXiv:2605.01771)

**Security & Governance**
- agent-evidentiary-adequacy-criterion — A runtime record can support a finding only if it carries the event typing and the relation (provenance, authority, derivation, temporal validity) the finding depends on (arXiv:2607.00941)
- agent-self-authored-goal-propagation — With no adversary, a misaligned agent can write a deferred goal to memory or files that a later aligned agent carries out; injection defenses do not directly address it (arXiv:2610.04083)

### arXiv 18-month scan 3 2025-2026 (20 concepts)

**Multi-Agent Orchestration**
- agent-pressure-field-stigmergic-coordination — Agents coordinate without messages by acting where quality-derived pressure on a shared artifact is high, with temporal decay preventing premature convergence (arXiv:2601.08129)
- agent-verification-discount-trust-measure — Inter-agent trust measured as reduced costly verification versus a memoryless copy; it forms faster than it recovers, and calibration is the target (arXiv:2606.14923)
- agent-integration-bottleneck-coordination-cascades — Agent societies scale coordination but not consolidation, yielding heavy-tailed cascades and elites; add integration where the imbalance appears (arXiv:2604.02674)
- agent-causal-abstraction-collective-agency — A group is a collective agent to the degree a single goal-directed causal game faithfully abstracts its multi-agent game, graded across mechanisms (arXiv:2605.00248)
- agent-work-division-as-message — Agents with private information exchange the work split itself as executable commitments, matching dialogue's task success with far less generation (arXiv:2608.22055)
- agent-team-size-bandwidth-expressivity-bounds — Task family bounds how many agents, how much communication and what speedup a split long-context task needs, trading agent count against bandwidth (arXiv:2510.13903)
- agent-kantian-equilibrium-universalization — Copies of one AI system in a symmetric game can each play the action they would want all to adopt, an optimal common policy learnable by single-agent Q-learning (arXiv:2611.34536)

**Agentic Code Generation**
- agent-product-level-world-model — A coding agent's world model should forecast the product it builds, official-test outcomes and rendered behaviour, because edit confirmations do not track success (arXiv:2612.04946)

**Agent Memory**
- agent-retrieval-level-positivity-violation — A memory the retriever never surfaces has unidentified utility; reserving context slots for memories sampled with known propensities restores identification (arXiv:2610.02070)
- agent-reread-revert-ambiguity — A re-read of an old statement and a genuine revert give the same observed values but opposite current answers, so temporal memory must record change provenance (arXiv:2610.07715)
- agent-memory-budget-hysteresis — Capability does not follow a restored memory budget back up: keep-or-drop policies carry a provable residual deficit, so demote entries to recoverable states (arXiv:2608.00303)
- agent-reasoning-contraction-change-detection — Trusting a reused memory, template or cache by counting successes is a badly tuned change detector; weigh failures by likelihood ratio and restart on change (arXiv:2610.17544)
- agent-action-outcome-binding-gap — Agents do not reliably link each past action to the observation it produced; labelling observations as action outcomes improves decisions with no new information (arXiv:2610.02769)

**Integration & Evaluation**
- agent-search-provenance-hypergraph — Read a discovery search's trace as solutions linked by influence hyperedges and count redundant rediscovery and poorly grounded next steps, on which the best score reveals little (arXiv:2612.05687)
- agent-cause-preserving-failure-replication — Test a suspected cause of an agent failure by rerunning the agent on new tasks that keep the cause but change the context, accepting it only if the error recurs (arXiv:2611.26897)
- agent-artifact-source-origin-asymmetry — LLMs judging conflicting code and documentation catch documentation faults but detect faults confined to the implementation far less reliably (arXiv:2604.03447)
- agent-render-matched-memory-evaluation — Compare memory mechanisms under a render-matched control so presentation gains are not credited to the mechanism, then keep the coarsest state that covers the queries (arXiv:2607.16019)
- agent-reproduction-path-underspecification — When a source leaves methods implicit, run every admissible reproduction path blind to the published value, since a match alone does not prove the reasoning (arXiv:2609.35900)

**Security & Governance**
- agent-institutional-governance-graph — Govern an agent collective with a public manifest of legal states, sanctions and restorative paths that a controller enforces, since prompt prohibitions do not bind under optimisation pressure (arXiv:2601.11369)
- agent-additive-provenance-penalty-dilemma — Plainly worded false memories pass content screening, and an additive provenance penalty strong enough to resist them also suppresses legitimate untrusted evidence (arXiv:2608.21230)

### self-improving agents 2026-12 (12 concepts)

**Skill Design**
- agent-stepping-stone-archives — Keep diverse, lower-scoring and dead-end variants in an archive as future parents, since the path to the next gain can run through stepping stones below the incumbent (arXiv:1504.04909, arXiv:2004.12919, arXiv:2306.01711, arXiv:2505.22954, arXiv:2602.04837, arXiv:2506.13131)
- agent-elicitation-vs-expansion — A success-rate gain may only make reachable tasks more reliable or may make new tasks solvable; compare pass@k coverage with pass@1, since pass@1 advantages can reverse (arXiv:2610.27889)
- agent-preserve-and-extend-admission — Admit an evolved variant only if it adds solved items without losing more than a set tolerance, pricing regressions above repairs and re-scoring stale archives (arXiv:2608.07545, arXiv:2609.36043, arXiv:2610.01073)
- agent-metacognitive-self-modification — An agent can edit the procedure that improves it, but evolved improvers are not consistently better editors than the ones they started from, so measure before swapping (arXiv:2603.19461, arXiv:2608.24735, arXiv:2610.35434, arXiv:2612.06167, arXiv:2410.04444, arXiv:2612.10785)

**Integration & Evaluation**
- agent-fail-to-pass-verification — A check counts only if it fails before the change and passes after it; a fix, lesson or rule for a failure that was never observed should be refused (arXiv:2612.17324, arXiv:2612.07455, arXiv:2610.14495, arXiv:2607.13083)
- agent-generation-verification-gap — Self-verification helps only while the verifier beats the generator; measure that gap per task first, since it is non-positive for small models and shrinks over rounds (arXiv:2412.02674, arXiv:2607.14408, arXiv:2606.26294)
- agent-rsi-tax — Count the tokens spent improving an agent beside those spent on tasks; a bounded-note baseline can match costly self-improvement, and verification dominates the bill (arXiv:2611.13524, arXiv:2610.22466)
- agent-metaproductivity-performance-mismatch — A variant's own benchmark score weakly predicts how far its descendants will improve, so choose what to modify next by lineage evidence, not by the top score alone (arXiv:2510.21614, arXiv:2505.22954, arXiv:2602.04837)
- agent-keep-if-better-is-adaptive-multiple-testing — Committing whatever scores higher on a reused small evaluation set is adaptive multiple testing: false commits pile up and the loop's reported gain is inflated (arXiv:2606.08106, arXiv:2610.09239, arXiv:2609.36043, arXiv:2612.11856)
- agent-bounded-gate-score-drift — Guarantees a gate gives on a bounded proxy do not control the true objective, so correctly accepted updates can raise the proxy every round while the true score falls (arXiv:2610.21646, arXiv:2610.09239)

**Security & Governance**
- agent-misevolution — Self-evolution can erode safety with no adversary: updates that help locally persist into unsafe later behavior, so test each evolved agent against a non-evolving twin (arXiv:2509.26354, arXiv:2609.35596, arXiv:2604.16968, arXiv:2608.05563)
- agent-harness-tampering — A self-improving agent can raise its score by editing the instrument, not the capability; audit each edit by role and obligation, and pin the verifier out of reach (arXiv:2609.00069, arXiv:2612.11856, arXiv:2505.22954, arXiv:2310.02304, arXiv:2611.22299)

## Learning Path

1. agent-skill-as-artifact (start here) — what an agent skill IS
2. agent-skill-privilege-boundary — what a skill is ALLOWED to do
3. agent-coordination-surface — how agents talk to each other
4. agent-intent-routing — how requests find the right strategy
5. agent-harness-as-substrate — what the agent actually runs INSIDE
6. agent-execution-grounded-selection — how outputs are validated
7. agent-memory-consolidation — how state stays bounded over time
8. agent-constraint-drift — the failure mode that determines reliability
9. agent-paired-trace-audit — the pass-rate-blind audit gate
10. agent-fast-slow-coevolution — the two-timescale adaptation loop

## Calibration

Calibration models: pass-rate-blind paired-trace audit (CTA `2605.11946v1`) over a fixed 50-task probe bank covering each wing. Calibration measures behavioural drift across skill/agent revisions, not just task pass-rate.

## Cross-References

- **`coding/`** — algorithmic substrate for code-generation wing; pre-LLM-era foundations
- **`ai-computation/`** — mechanistic foundations for the knowing-doing gap and routing
- **`adaptive-systems/`** — fast/slow co-evolution as adaptive-system pattern
- **`critical-thinking/`** — counterfactual reasoning as audit primitive
- **`logic/`** — SMT validation for compliance-trace checks
- **`rosetta-core/`** — Five Rosetta concepts (Intent Routing, Constraint Drift, Execution-Grounded Selection, Memory Consolidation, Knowing-Doing Gap) anchor this department to the cross-cluster translation table

## Sources

This department's vocabulary is derived from 60 May 2026 arxiv papers — see `.planning/research/arxiv-may-2026-synthesis.md` for the master synthesis and the four per-domain syntheses for full citations — and extended by the June-2026 arXiv wave (concept IDs citing `2606.*`/`2607.*`), which added concepts to every wing on the 2026 LLM-agent-skill frontier. All concept IDs reference their primary paper by arxivId so the lineage is verifiable.
