# Adaptive Systems Department

**Domain:** adaptive-systems  
**Status:** Proposed (pending implementation review)  
**Source:** Living Sensoria Refinement — Thread C College Bootstrap (TC-college-bootstrap proposal, v1.49.561)  
**Purpose:** Theoretical foundations of systems that update their own parameters in response to feedback from an environment. Four panels cover the behavioural, control-theoretic, physical-systems, and biological roots of adaptive-systems theory, giving the Living Sensoria stack (M1–M8) and the broader gsd-skill-creator adaptive learning layer a stable, citable home within the College.

The unifying engineering commitment across all four panels: **feedback drives parameter update drives improved performance.**

## Wings

- Panel A — Behavioural Roots: Classical and instrumental conditioning (Pavlov 1927; Skinner 1938) → reinforcement learning (Klopf 1972; Sutton 1988) → actor-critic architecture (Barto, Sutton & Anderson 1983)
- Panel B — Control-Theoretic Roots: Lyapunov stability theory (1892) → Kalman filtering → model-reference adaptive systems (Sastry & Bodson 1989) → self-tuning regulators
- Panel C — Physical-Systems Roots: Mean-field approximation → Neural Tangent Kernel (Jacot et al. 2018) → noise-as-temperature / simulated annealing (Kirkpatrick et al. 1983; CompuFlair 2026)
- Panel D — Biological Roots: Lanzara net-shift receptor activation (2023) → Weber-Fechner law (1834) → Friston free-energy principle (2010) → Kirchhoff Markov-blanket formalism (2018)

## Entry Point

`adaptive-systems-self-tuning-regulator` — a concrete instance of the idea that unifies all four panels: a system measures an error signal (behavioural: reward mismatch; control: tracking error; physical: loss gradient; biological: prediction error) and adjusts its internal parameters in proportion to that signal.

## Calibration Model

**Benchmark question:** "Does the system improve through feedback?"

A system passes this benchmark if: (a) it maintains an internal representation of desired vs. actual performance; (b) it updates that representation based on observed error; (c) iterating the update reduces the error over time. All four panels instantiate this benchmark in their respective registers.

## Panels

| Panel | File | Primary Citations | Cluster Connections |
|-------|------|-------------------|---------------------|
| A — Behavioural Roots | `panels/A-behavioural-roots.md` | Barto et al. 1983; Pavlov 1927; Skinner 1938 | AI/SST, Music/WAL |
| B — Control-Theoretic Roots | `panels/B-control-theoretic-roots.md` | Sastry & Bodson 1989; Lyapunov 1892 | Infrastructure/SYS, Electronics/LED |
| C — Physical-Systems Roots | `panels/C-physical-systems-roots.md` | Jacot et al. 2018; Kirkpatrick et al. 1983; CompuFlair 2026 | Energy/THE, Vision/ROF |
| D — Biological Roots | `panels/D-biological-roots.md` | Friston 2010; Kirchhoff et al. 2018; Lanzara 2023 | Science/BHK, Ecology/ECO |

## Concepts

| Concept | Wing | Panels | Cross-References |
|---------|------|--------|-----------------|
| Lorenz Predictability Limit | Control-Theoretic (Panel B adjacent) | Python, C++, Lisp | math-fractal-geometry, math-exponential-decay |
| Context Equilibrium | Panel D — Biological Roots (Drift extension) | — (Phase 690; panels follow-up) | ai-computation-response-semantic-drift, ai-computation-grounding-faithfulness |
| Agent Stability Index | Panel A — Behavioural Roots (Drift extension) | — (Phase 690; panels follow-up) | ai-computation-alignment-drift, adaptive-systems-context-equilibrium |
| Lyapunov Gradient Stability | Control-Theoretic (Panel B) | Python, C++, Lisp | adaptive-systems-lorenz-predictability-limit, math-exponential-decay · June-2026 arXiv 2606.17013 |
| Functional Identifiability | Control-Theoretic (Panel B) | Python, C++, Lisp | adapt-feedback-parameter-update, adaptive-systems-lyapunov-gradient-stability |
| Single-λ Principle | Control-Theoretic (Panel B) | — | ai-computation-isotropic-embedding, adaptive-systems-bounded-learning |
| Two-Gate Guardrail | Control-Theoretic (Panel B) | — | ai-computation-capability-evolution, adaptive-systems-agent-stability-index |
| BLE-LoRa Mesh | Physical-Systems (Panel C) | TypeScript | adaptive-systems-two-gate-guardrail, adaptive-systems-agent-stability-index |
| Stochastic Behavioral Predictive Control | Control-Theoretic (Panel B) | Python, C++, Lisp | adaptive-systems-functional-identifiability, data-science-epistemic-aleatoric-uncertainty, adaptive-systems-lorenz-predictability-limit · July-2026 arXiv 2607.15949 |
| Tool Reliance Bistability | Control-Theoretic (Panel B) | Python, C++, Lisp | adaptive-systems-context-equilibrium, elec-region-of-attraction-estimation, adaptive-systems-lorenz-predictability-limit · July-2026 arXiv 2607.18460 |
| Recurrent Lyapunov Functions | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-lyapunov-gradient-stability, adaptive-systems-stochastic-behavioral-predictive-control, adaptive-systems-extremum-seeking-control · August-2026 arXiv 2608.26447 |
| Consistent Model Chasing | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-stochastic-behavioral-predictive-control, adaptive-systems-functional-identifiability, adaptive-systems-extremum-seeking-control · August-2026 arXiv 2608.13651 |
| Infinitesimal Period Homeostasis | Panel D — Biological Roots | Python, C++, Lisp | adaptive-systems-tool-reliance-bistability, adaptive-systems-lorenz-predictability-limit, math-equivariant-hopf-wave-selection · August-2026 arXiv 2608.04126 |
| Extremum Seeking Control | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-stochastic-behavioral-predictive-control, adaptive-systems-consistent-model-chasing, adaptive-systems-infinitesimal-period-homeostasis · August-2026 arXiv 2609.00484 |
| Risk-Sensitive Control Rényi Divergence | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-stochastic-behavioral-predictive-control, adaptive-systems-consistent-model-chasing, math-information-geometry · September-2026 arXiv 2609.07045 |
| Controller Identifiability Regret | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-functional-identifiability, adaptive-systems-self-tuning-regulator, adaptive-systems-consistent-model-chasing · September-2026 arXiv 2609.37063 |
| Self-Tuning Regulator | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-consistent-model-chasing, adaptive-systems-controller-identifiability-regret, stat-regression · September-2026 arXiv 2609.11831 |
| Turnpike Property and Strict Dissipativity | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-recurrent-lyapunov-functions, adaptive-systems-functional-identifiability, adaptive-systems-stochastic-behavioral-predictive-control · September-2026 arXiv 2609.02071 |
| Nonlinear Filter Stability Duality | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-recurrent-lyapunov-functions, adaptive-systems-stochastic-controllability-kalman-rank-test, adaptive-systems-turnpike-property-strict-dissipativity · October-2026 arXiv 2610.15085 |
| Internal Model Principle Observers | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-self-tuning-regulator, elec-disturbance-observer-based-control, adaptive-systems-nonlinear-filter-stability-duality · October-2026 arXiv 2610.08987, 2610.04343 |
| Koopman Generator EDMD Approximation | Panel B — Control-Theoretic Roots | Python, C++, Lisp | math-perron-frobenius-flow-semigroup, adaptive-systems-self-tuning-regulator, adaptive-systems-functional-identifiability · October-2026 arXiv 2610.39897 |
| Optimization Algorithms as Feedback Systems | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-recurrent-lyapunov-functions, adaptive-systems-extremum-seeking-control, math-kurdyka-lojasiewicz-convergence-analysis · October-2026 arXiv 2610.23206 |
| Stochastic Controllability Kalman Rank Test | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-nonlinear-filter-stability-duality, adaptive-systems-controller-identifiability-regret, adaptive-systems-functional-identifiability · October-2026 arXiv 2610.14975 |
| PAC-Bayes Controller Learning | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-stochastic-behavioral-predictive-control, adaptive-systems-two-gate-guardrail, data-science-robust-bayes-contamination-inference · November-2026 arXiv 2611.36742 |
| Dual Control Hyperstate Belief Propagation | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-self-tuning-regulator, adaptive-systems-controller-identifiability-regret, data-science-bayesian-optimal-experimental-design · November-2026 arXiv 2611.11088 |
| Self-Consistent Adaptive Equilibrium | Panel B — Control-Theoretic Roots | Python, C++, Lisp | math-perron-frobenius-flow-semigroup, adaptive-systems-self-tuning-regulator, adaptive-systems-optimization-algorithms-as-feedback-systems · November-2026 arXiv 2611.15649 |
| Cost Controllability Predictive Control | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-turnpike-property-strict-dissipativity, adaptive-systems-stochastic-controllability-kalman-rank-test, adaptive-systems-stochastic-behavioral-predictive-control · November-2026 arXiv 2611.14393 |
| Chain Recurrence Complete Lyapunov Functions | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-recurrent-lyapunov-functions, adaptive-systems-lorenz-predictability-limit, math-hamiltonian-large-deviations-quasipotential · November-2026 arXiv 2611.27887 |
| Soft Update Equilibrium Selection | Panel A — Behavioural Roots | Python, C++, Lisp | adaptive-systems-self-consistent-adaptive-equilibrium, adaptive-systems-optimization-algorithms-as-feedback-systems, adaptive-systems-tool-reliance-bistability · Q4-2026 arXiv picks 2611.33228 |
| Transport Separation Cooperative MARL | Panel A — Behavioural Roots | Python, C++, Lisp | math-optimal-transport, adaptive-systems-cost-controllability-predictive-control, adaptive-systems-dual-control-hyperstate-belief-propagation · Q4-2026 arXiv picks 2611.09644 |
| Trust Weighted Bregman Consensus | Panel B — Control-Theoretic Roots | Python, C++, Lisp | math-frechet-barycenters-cat-kappa-spaces, math-bregman-projection, adaptive-systems-optimization-algorithms-as-feedback-systems · Q4-2026 arXiv picks 2609.35930 |
| Consolidation Granularity | Panel D — Biological Roots | Python, C++, Lisp | data-science-compression-spectrum, adaptive-systems-koopman-generator-edmd-approximation, adaptive-systems-internal-model-principle-observers · memory-2025-2026 2508.11646 |
| Equilibrium Guarantees Versus Learning Dynamics | Panel A — Behavioural Roots | Python, C++, Lisp | adaptive-systems-soft-update-equilibrium-selection, adaptive-systems-chain-recurrence-complete-lyapunov-functions, adaptive-systems-lorenz-predictability-limit · arXiv 18-month scan 2025-2026 2607.11752 |
| Berk-Nash Misspecified Model Equilibrium | Panel A — Behavioural Roots | Python, C++, Lisp | adaptive-systems-soft-update-equilibrium-selection, adaptive-systems-self-consistent-adaptive-equilibrium, data-science-inference-under-performativity · arXiv 18-month scan 2025-2026 2603.17157 |
| Drift-Plus-Penalty Continual Learning | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-two-gate-guardrail, adaptive-systems-dual-variable-consensus-constraint-coordination, adaptive-systems-drift-stability-plasticity-signature · arXiv 18-month scan 2025-2026 2606.08452 |
| Decentralized MARL Stationarity Limit | Panel A — Behavioural Roots | Python, C++, Lisp | adaptive-systems-transport-separation-cooperative-marl, adaptive-systems-equilibrium-guarantees-versus-learning-dynamics, adaptive-systems-soft-update-equilibrium-selection · arXiv 18-month scan 2025-2026 2611.04072 |
| Cross-Inhibition Collective Decision | Panel D — Biological Roots | Python, C++, Lisp | adaptive-systems-trust-weighted-bregman-consensus, adaptive-systems-higher-order-interaction-symmetry-breaking, adaptive-systems-conformity-induced-ergodicity-breaking · arXiv 18-month scan 2025-2026 2509.07561 |
| Two-Time-Scale Population Selection | Panel D — Biological Roots | Python, C++, Lisp | adaptive-systems-self-consistent-adaptive-equilibrium, math-wasserstein-gradient-flow-langevin, math-multiple-time-scales-method · arXiv 18-month scan 2025-2026 2603.19808 |
| Multi-Hop Relay Resilient Consensus | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-trust-weighted-bregman-consensus, adaptive-systems-cross-inhibition-collective-decision, adaptive-systems-decentralized-marl-stationarity-limit · arXiv 18-month scan 2025-2026 2511.19327 |
| Evolvability as Constrained Learning | Panel D — Biological Roots | Python, C++, Lisp | adaptive-systems-two-gate-guardrail, adaptive-systems-selection-as-large-deviation-conditioning, math-smoothing-coverage-optimality-trade-off · arXiv 18-month scan 2025-2026 2507.18666 |
| Dual Variable Consensus Constraint Coordination | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-trust-weighted-bregman-consensus, adaptive-systems-transport-separation-cooperative-marl, adaptive-systems-drift-plus-penalty-continual-learning · arXiv 18-month scan 2025-2026 2605.30461 |
| Reinforcement Forgetting Retention Boundary | Panel A — Behavioural Roots | Python, C++, Lisp | adaptive-systems-consolidation-granularity, adaptive-systems-bounded-synapse-memory-horizon, adaptive-systems-dreaming-data-computation-tradeoff · arXiv 18-month scan 2025-2026 2609.38768 |
| Equation Discovery Attractor Equivalence | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-functional-identifiability, adaptive-systems-koopman-generator-edmd-approximation, adaptive-systems-lorenz-predictability-limit · arXiv 18-month scan 2025-2026 2509.03769 |
| Stochastic Approximation Tail Regimes | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-optimization-algorithms-as-feedback-systems, adaptive-systems-self-consistent-adaptive-equilibrium, data-science-sub-gaussian-confidence-interval-limits · arXiv 18-month scan 2025-2026 2605.20999 |
| Mean-Field Phase Transition Order | Panel C — Physical-Systems Roots | Python, C++, Lisp | math-wasserstein-gradient-flow-langevin, adaptive-systems-tool-reliance-bistability, adaptive-systems-conformity-induced-ergodicity-breaking · arXiv 18-month scan 2025-2026 2510.20094 |
| Gain-Bounded Online Controller Updates | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-two-gate-guardrail, adaptive-systems-system-level-closed-loop-parametrization, adaptive-systems-recurrent-lyapunov-functions · arXiv 18-month scan 2025-2026 2603.22469 |
| Excitation Gramian as Information Curvature | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-self-tuning-regulator, math-information-geometry, adaptive-systems-controller-identifiability-regret · arXiv 18-month scan 2025-2026 2610.04822 |
| System-Level Closed-Loop Parametrization | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-pac-bayes-controller-learning, adaptive-systems-optimization-algorithms-as-feedback-systems, adaptive-systems-gain-bounded-online-controller-updates · arXiv 18-month scan 2025-2026 2612.12216 |
| Conformity-Induced Ergodicity Breaking | Panel A — Behavioural Roots | Python, C++, Lisp | adaptive-systems-tool-reliance-bistability, adaptive-systems-cross-inhibition-collective-decision, adaptive-systems-mean-field-phase-transition-order · arXiv 18-month scan 2025-2026 2507.06661 |
| Higher-Order Interaction Symmetry Breaking | Panel A — Behavioural Roots | Python, C++, Lisp | adaptive-systems-cross-inhibition-collective-decision, adaptive-systems-conformity-induced-ergodicity-breaking, adaptive-systems-mean-field-phase-transition-order · arXiv 18-month scan 2025-2026 2510.00853 |
| Dynamically Constructed Predictability | Panel C — Physical-Systems Roots | Python, C++, Lisp | adaptive-systems-lorenz-predictability-limit, adaptive-systems-koopman-generator-edmd-approximation, math-ultradiscretisation-cellular-automata · arXiv 18-month scan 2025-2026 2604.01088 |
| Selection-Mutation Self-Organized Criticality | Panel C — Physical-Systems Roots | Python, C++, Lisp | adaptive-systems-lyapunov-gradient-stability, adaptive-systems-two-time-scale-population-selection, adaptive-systems-conformity-induced-ergodicity-breaking · arXiv 18-month scan 2025-2026 2604.15669 |
| Selection As Large Deviation Conditioning | Panel D — Biological Roots | Python, C++, Lisp | math-hamiltonian-large-deviations-quasipotential, adaptive-systems-two-time-scale-population-selection, math-yaglom-limits-open-dynamical-systems · arXiv 18-month scan 2025-2026 2601.04325 |
| Living Circuits Adaptive Dissipation | Panel D — Biological Roots | Python, C++, Lisp | adaptive-systems-tool-reliance-bistability, math-effective-resistance-laplacian, adaptive-systems-self-consistent-adaptive-equilibrium · arXiv 18-month scan 2025-2026 2506.22017 |
| Thermodynamic Lag Error Bound | Panel C — Physical-Systems Roots | Python, C++, Lisp | adaptive-systems-internal-model-principle-observers, adaptive-systems-graded-information-processing-capacity, math-poincare-log-sobolev-functional-inequalities · arXiv 18-month scan 2025-2026 2608.23764 |
| Community Stability Regime Inference | Panel D — Biological Roots | Python, C++, Lisp | adaptive-systems-functional-identifiability, adaptive-systems-mean-field-phase-transition-order, adaptive-systems-self-consistent-adaptive-equilibrium · arXiv 18-month scan 2025-2026 2609.30154 |
| Graded Information Processing Capacity | Panel C — Physical-Systems Roots | Python, C++, Lisp | adaptive-systems-internal-model-principle-observers, adaptive-systems-koopman-generator-edmd-approximation, adaptive-systems-stochastic-controllability-kalman-rank-test · arXiv 18-month scan 2025-2026 2612.16542 |
| Delay Connectivity Oscillation Threshold | Panel B — Control-Theoretic Roots | Python, C++, Lisp | math-equivariant-hopf-wave-selection, math-laplacian-mode-node-localization, adaptive-systems-infinitesimal-period-homeostasis · arXiv 18-month scan 2025-2026 2603.04251 |
| Social Gradient Incentive Flow | Panel B — Control-Theoretic Roots | Python, C++, Lisp | adaptive-systems-extremum-seeking-control, adaptive-systems-self-consistent-adaptive-equilibrium, adaptive-systems-two-time-scale-population-selection · arXiv 18-month scan 2025-2026 2604.11346 |
| Optimal Temporal Aggregation Scale | Panel C — Physical-Systems Roots | Python, C++, Lisp | adaptive-systems-consolidation-granularity, data-science-density-evolution, adaptive-systems-delay-connectivity-oscillation-threshold · arXiv 18-month scan 2025-2026 2606.21696 |
| Dreaming Data-Computation Tradeoff | Panel C — Physical-Systems Roots | Python, C++, Lisp | adaptive-systems-consolidation-granularity, math-marchenko-pastur-law, ai-computation-context-gated-associative-retrieval · arXiv 18-month scan 2025-2026 2605.13721 |
| Premature Cue Imprinting | Panel C — Physical-Systems Roots | Python, C++, Lisp | adaptive-systems-consolidation-granularity, adaptive-systems-short-term-plasticity-trampoline-recall, adaptive-systems-self-consistent-adaptive-equilibrium · arXiv 18-month scan 2025-2026 2605.22254 |
| Bounded Synapse Memory Horizon | Panel C — Physical-Systems Roots | Python, C++, Lisp | adaptive-systems-consolidation-granularity, adaptive-systems-reinforcement-forgetting-retention-boundary, adaptive-systems-dreaming-data-computation-tradeoff · arXiv 18-month scan 2025-2026 2611.08258 |
| Drift Stability Plasticity Signature | Panel D — Biological Roots | Python, C++, Lisp | adaptive-systems-consolidation-granularity, adaptive-systems-drift-plus-penalty-continual-learning, data-science-drift-detection · arXiv 18-month scan 2025-2026 2608.16141 |
| Short-Term Plasticity Trampoline Recall | Panel D — Biological Roots | Python, C++, Lisp | adaptive-systems-consolidation-granularity, adaptive-systems-premature-cue-imprinting, adaptive-systems-recurrent-lyapunov-functions · arXiv 18-month scan 2025-2026 2511.22848 |
| Attractor Bifurcation Memory Formation | Panel C — Physical-Systems Roots | Python, C++, Lisp | adaptive-systems-tool-reliance-bistability, adaptive-systems-lyapunov-gradient-stability, math-equivariant-hopf-wave-selection · arXiv 18-month scan 2025-2026 2508.10765 |

## Cross-References

Full cross-departmental bridge specifications are in `CROSS_LINKS.md`.

| Department | Bridge Type | Entry Point |
|-----------|------------|-------------|
| mathematics | Formal | Lyapunov functions, variational calculus, stochastic processes |
| psychology | Empirical foundation | `psych-learning-theory`, `psych-behavior-reinforcement` |
| engineering | Advanced treatment | `engr-control-systems` → MRAS and self-tuning |
| culinary-arts | Physical analogy | `cook-specific-heat-capacity`, Weber-Fechner calibration model |
| mind-body | Biological anchor | Homeostasis, interoception, active inference |

## Rosetta Cluster Connections

The Adaptive Systems department is the primary College home for 7 Rosetta translation axes proposed in Thread C:

- **Learning** (AI/SST) — value function, policy, temporal difference, credit assignment
- **Stability** (Infrastructure/SYS) — Lyapunov function, convergence guarantee, robustness margin
- **Boundary** (Science/BHK) — Markov blanket, sensory/active/internal partition, conditional independence
- **Representation** (Vision/ROF) — NTK vs. finite-width, fixed library vs. adaptive feature space
- **Adaptation** (Ecology/ECO) — niche, carrying capacity, selection pressure, homeostatic setpoint
- **Temperature** (Energy/THE) — Boltzmann distribution, simulated annealing, cooling schedule
- **Feedback** (Music/WAL) — exploration/exploitation, temporal prediction, ensemble as multi-agent system

Translation tables for all 7 axes are in companion file `.college/rosetta/adaptive-systems-translations.md` (companion proposal TC-rosetta-translations.md).

## Mapping Registration

This department is registered in `.college/mappings/default.json` under the `computing` virtual group. Adaptive-systems theory is fundamentally computational in its modern instantiation (reinforcement learning, adaptive control algorithms, neural tangent kernel analysis) even though its roots span psychology, control engineering, physics, and biology.

## GAP-2 Status

This department directly closes GAP-2 (College of Knowledge Not Wired) from the v1.49.132 AAR audit. The audit identified that no College department covered the theory of systems that improve through interaction with their environment. The four panels here fill that gap, and the `.college/rosetta/` directory (bootstrapped in the same TC proposal) provides the cross-reference infrastructure.
