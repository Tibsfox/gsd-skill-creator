# Data Science Department

**Domain:** data-science
**Source:** DATA-101 Data Science & Analysis Foundational Knowledge Pack
**Status:** Active
**Purpose:** Data literacy, analysis, visualization, and ethics from K-College -- reading, working with, analyzing, and arguing with data

## Wings

- Data Collection -- Data sources, population vs. sample, sampling bias, data quality, and organization
- Exploratory Analysis -- Measures of center and spread, percentiles, distributions, outliers, correlation
- Visualization & Communication -- Chart types, visual design, misleading graphs, dashboards, data storytelling
- Statistical Inference -- Probability, normal distribution, hypothesis testing, confidence intervals, sampling error
- Data Ethics -- Privacy and consent, data ownership, algorithmic bias, transparency, and responsible practice
- Causal Inference -- Identification and estimands, instrumental variables and proxies, causal graphs and d-separation, causal discovery, mediation, interference, difference-in-differences, partial identification
- Bayesian Inference and Computation -- Priors and posteriors, empirical Bayes, variational inference, posterior asymptotics, Bayes factors, Hamiltonian and Markov-process samplers, belief updating and deletion
- Error Guarantees and Uncertainty -- Conformal prediction and coverage, calibration, aleatoric and epistemic uncertainty, e-values, anytime-valid and sequential tests, multiple testing and false discovery rate, selective inference, severity
- Measurement and Model Evaluation -- Benchmark reliability and validity, rater and judge agreement, intraclass correlation, evaluation estimands, drift monitoring, analytic robustness
- Dynamical Systems and Forecasting -- Data assimilation, ML weather forecasting, emulator validation, density evolution, trajectory inference, diffusion tests
- Information and Representation Learning -- Experience compression across memory types, self-supervised representation learning without anti-collapse heuristics, partial information decomposition

## Entry Point

data-data-sources

## Concepts

### Data Collection (4 concepts)
- data-data-sources -- Primary vs. secondary data, structured vs. unstructured, observational vs. experimental
- data-sampling-methods -- Random, stratified, cluster sampling -- when each applies and why
- data-sampling-bias -- Selection, confirmation, and survivorship bias in data collection
- data-data-quality -- Accuracy, completeness, consistency, timeliness -- the four pillars of good data

### Exploratory Analysis (4 concepts)
- data-measures-of-center -- Mean, median, mode -- when each is appropriate and how outliers affect each
- data-measures-of-spread -- Range, IQR, variance, standard deviation -- describing data variability
- data-distributions -- Normal, skewed, bimodal distributions and what shape reveals about data
- data-correlation -- Pearson r, scatter plots, correlation vs. causation -- the most important distinction

### Visualization & Communication (4 concepts)
- data-chart-types -- Bar, line, scatter, histogram, box plot -- matching chart to data type
- data-visual-design -- Color, scale, labels, and the principles of honest visualization
- data-misleading-graphs -- Truncated axes, cherry-picking, dual axes -- recognizing manipulation
- data-data-storytelling -- Narrative structure for findings: context, finding, implication, recommendation

### Statistical Inference (5 concepts)
- data-probability-basics -- Sample spaces, events, conditional probability, independence
- data-normal-distribution -- Z-scores, the 68-95-99.7 rule, central limit theorem
- data-hypothesis-testing -- Null hypothesis, p-values, Type I/II errors, statistical significance
- data-confidence-intervals -- Point estimates, margin of error, interpreting intervals
- data-signal-detection-theory -- Signal Detection Theory

### Data Ethics (4 concepts)
- data-privacy-consent -- Informed consent, anonymization, GDPR principles, data minimization
- data-algorithmic-bias -- Sources of bias in ML systems, disparate impact, fairness metrics
- data-data-ownership -- Who owns data, open data, data rights and responsibilities
- data-responsible-practice -- Reproducibility, transparency, open science, responsible data use

### Scientific ML & Geosciences Pipelines (2 concepts)
- data-science-data-assimilation-4dvar -- 4D-Variational data assimilation (ECMWF IFS baseline)
- data-science-ai-weather-pipeline -- 2022-2026 ML weather-prediction progression (FourCastNet → AIFS)

### Drift in LLM Systems (3 concepts, Phase 690)
- data-science-semantic-drift -- SD score 0.77–0.79 across major LLMs; 37% paragraph drift onset (Spataru 2024)
- data-science-knowledge-drift -- Misinformation-induced belief shift: +56.6% overconfidence / -52.8% uncertainty (Fastowski 2024)
- data-science-drift-detection -- DriftLens + D3Bench tooling; MMD/ADWIN/Page-Hinkley adapted to LLM context (Greco 2024, Muller 2024)

### Modern Inference & Uncertainty (6 concepts, June-2026 arXiv)
- data-science-conformal-prediction -- Distribution-free, finite-sample-valid prediction intervals via exchangeability (Statistical Inference)
- data-science-prediction-calibration -- Reliability of probabilistic forecasts; reliability diagrams, ECE, recalibration (Statistical Inference)
- data-science-prediction-powered-inference -- Valid, label-efficient inference from a few labels plus many model predictions (Statistical Inference)
- data-science-sequential-testing-by-betting -- Anytime-valid testing via test martingales / e-values over a data stream (Statistical Inference)
- data-science-d-separation -- Graphical conditional-independence criterion on a causal DAG; correlation vs causation made rigorous (Statistical Inference)
- data-science-density-evolution -- Multiscale KDE as heat-flow scale-space; modes and feature lifetimes across bandwidth (Exploratory Analysis)

### June-2026 arXiv T2 (2 concepts)
- data-science-causal-density-ratio -- Causal density functions -- Radon-Nikodym derivatives comparing interventional to observational laws -- act as pointwise density ratios so that… (arXiv:2606.00754)
- data-science-epistemic-aleatoric-uncertainty -- Predictive uncertainty separates into aleatoric (irreducible noise) and epistemic parts, with the epistemic part further split into sample-reducible… (arXiv:2606.12646)

### June-2026 arXiv scan backfill (2 concepts)
- data-science-compression-spectrum -- Unifies episodic memory, procedural skills, and declarative rules as points on one compression axis (5-20x / 50-500x / 1000x+); cross-community citation below 1%, exposing the missing adaptive cross-level compression diagonal (arXiv:2604.15877)
- data-science-heuristics-free-ssl -- LeJEPA replaces a decade of anti-collapse SSL tricks with one provable objective (SIGReg) targeting the isotropic Gaussian; stable 1.8B ViT-g training, 79% ImageNet-1K probe, Spearman ~0.99 loss-to-accuracy (arXiv:2511.08544)

### July-2026 arXiv (7 concepts)
- data-science-martingale-posterior-predictive-resampling -- Bayesian-style uncertainty without a prior: forward-simulate future data from a one-step-ahead predictive and read the posterior of any functional off the limit (arXiv:2607.24143, arXiv:2607.03927)
- data-science-robust-bayes-contamination-inference -- Swap the likelihood for a divergence-based loss so outliers have bounded influence, and infer the contamination proportion jointly to score each observation (arXiv:2607.25665)
- data-science-causal-sde-sigma-separation -- Sigma-separation reads sample-path conditional independences off the possibly cyclic causal graph of an SDE system, with a do-calculus for interventions on paths (arXiv:2607.12140)
- data-science-monte-carlo-test-validity -- Monte Carlo p-values keep type-I error at most twice alpha when each copy is only conditionally i.i.d. with the data given a latent variable, not jointly exchangeable (arXiv:2607.23010)
- data-science-invalid-instrument-plurality-identification -- Some instruments may be invalid, yet causal effects are identified when enough valid ones agree; with several treatments each defines a hyperplane in effect space (arXiv:2607.21481)
- data-science-decision-induced-uncertainty-measures -- A decision problem induces matched measures of uncertainty, discrepancy and dependence, each essentially determining the others, so its design criteria agree (arXiv:2607.26077, arXiv:2607.15196)
- data-science-jeffreys-approximate-bayes-factor -- A p-value plus the effective sample size gives an approximate Bayes factor under a unit-information prior, so the same p-value is weaker evidence in larger samples (arXiv:2607.12132)

### August-2026 arXiv scan (7 concepts)
- data-science-causal-estimands-unstructured-data -- When outcomes or treatments are text or images, define the causal query through a learned scalar feature chosen for the largest causal contrast (arXiv:2608.03085, arXiv:2608.00657)
- data-science-piecewise-deterministic-markov-samplers -- Samplers that follow deterministic paths between random velocity changes; sticky variants let coordinates rest at exact zero for spike-and-slab variable selection (arXiv:2608.27770)
- data-science-causal-variance-decomposition -- Variance-explained components depend on conditioning order and are not causal in general; a causal graph defines causal counterparts and says which are identified (arXiv:2608.27140)
- data-science-probabilities-of-causation-bounds -- Individual counterfactual probabilities (necessity, sufficiency, both) are only partially identified; data give bounds, and covariates and mediators tighten them (arXiv:2608.12657)
- data-science-bipartite-graphical-causal-models -- A bipartite graph of variable and equation nodes makes an intervention name the equation it replaces, removing the ambiguity of do(X = x) in equilibrium systems (arXiv:2608.19831)
- data-science-debiased-inference-multiple-measurements -- Three or more conditionally independent error-prone measurements identify their own error rates, so downstream inference stays valid without gold-standard labels (arXiv:2608.18294)
- data-science-plasmode-benchmark-validity-limits -- A resample-and-regenerate benchmark can refute a universal claim about an estimator but cannot certify one; overlap and outcome-model projection decide what it shows (arXiv:2609.26186)

### September-2026 arXiv (8 concepts)
- data-science-proximal-causal-inference-bridge-functions -- Two proxy sets identify an effect under unmeasured confounding; the treatment bridge is a balance condition, weights on one proxy set balancing the other (arXiv:2609.38175, arXiv:2609.22383)
- data-science-parallel-trends-sensitivity-analysis -- Difference-in-differences rests on untestable parallel trends; sensitivity analysis states how strong a violation must be to overturn the effect on the treated (arXiv:2609.19386, arXiv:2609.19081)
- data-science-local-false-discovery-rate -- The posterior null probability of one test under a two-groups mixture; conditioning on a covariate sharpens which hypotheses to reject under Bayesian FDR control (arXiv:2609.09471)
- data-science-empirical-bayes-f-g-modeling -- Learn a shared prior from many parallel problems and shrink: g-modeling fits it by marginal likelihood and survives adaptive sampling; Tweedie-based f-modeling may not (arXiv:2609.17158, arXiv:2609.11136)
- data-science-bayesian-optimal-experimental-design -- Pick the experiment maximizing expected information gain; signal-to-noise bounds from covariance and Fisher matrices avoid nested Monte Carlo, exact when linear-Gaussian (arXiv:2609.32282)
- data-science-birnbaum-likelihood-principle -- Evidence depends on the data only through the likelihood function; Birnbaum's theorem shows this is equivalent to the sufficiency and conditionality principles together (arXiv:2609.26776)
- data-science-dynamic-treatment-regime-sharp-bounds -- Sets of transition probabilities compatible with confounded data, combined by backward induction, give sharp bounds on a treatment regime's value and a maximin rule (arXiv:2609.06397)
- data-science-markov-boundary-causal-discovery -- The Markov boundary is the minimal set shielding a target from all other variables; boundaries found by reweighting assemble into a causal graph's equivalence class (arXiv:2609.23535)

### October-2026 arXiv (10 concepts)
- data-science-disintegration-measure-zero-conditioning -- Conditioning on a probability-zero observation is defined by disintegrating the joint measure along an observation map; limit shortcuts can give other posteriors (arXiv:2610.10792)
- data-science-sub-gaussian-confidence-interval-limits -- With heavy tails a mean can be estimated at sub-Gaussian accuracy, yet a data-dependent interval certifying that accuracy exists only up to a characterizable limit (arXiv:2610.15799)
- data-science-extreme-value-causal-identification -- Under heavy tails, extreme treatments with non-extreme safeguard variables make confounding asymptotically negligible; the extremal ray's slope is the causal effect (arXiv:2610.34002)
- data-science-relative-entropy-sampler-iteration-length -- The relative entropy between target and proposal sets how long a proposal-corrected sampler must run; output-based diagnostics can validate an inaccurate simulation (arXiv:2610.34531)
- data-science-improper-prior-proper-approximation -- Tests an improper prior by whether proper-prior posteriors converge to its posterior; strong inconsistency blocks expected KL and expected total variation convergence (arXiv:2610.26422)
- data-science-target-trial-estimand-specification -- Define a causal estimand by writing the protocol of the randomized trial that would answer the question; a compact framework such as PICO leaves it under-specified (arXiv:2610.28983)
- data-science-multiple-testing-coherence -- A coherent multiple testing procedure rejects every hypothesis that implies a rejected one; bounds on false discovery proportions can call for a stricter standard (arXiv:2610.18205)
- data-science-instrumental-variable-predictive-inference-limits -- When outcomes are missing not at random, an instrument permits informative distribution-free prediction sets only past a threshold; short of it none is informative (arXiv:2610.35605)
- data-science-anytime-valid-distribution-function-bands -- Confidence bands for a distribution function that hold at all times and all points under arbitrary dependence, by targeting the time-averaged conditional CDF (arXiv:2610.36149)
- data-science-record-linkage-causal-bias-tradeoff -- Linkage errors threaten causal consistency and attenuate effects, while stricter linkage keeps distinctive profiles and shifts covariates: stringency trades two biases (arXiv:2611.00760)

### November-2026 arXiv (11 concepts)
- data-science-induced-distribution-evaluation-estimands -- When users adapt, offline benchmarks estimate a common-distribution effect and live A/B tests an induced-distribution effect, and the two can rank models differently (arXiv:2611.17239)
- data-science-interference-exposure-mapping-estimands -- Exposure mappings split potential outcomes under interference into direct, spillover and interaction parts; average and expected effects can differ in estimation cost (arXiv:2611.12690)
- data-science-identification-multiplicity-triangulation -- One causal question has several identification strategies; their agreement is evidence only about the assumptions that differ, never about a bias common to all (arXiv:2611.29908)
- data-science-support-restriction-joint-outcome-identification -- Support restrictions such as monotonicity identify the joint potential-outcome distribution exactly when a similarity matrix over the allowed strata is invertible (arXiv:2611.31900)
- data-science-selective-inference-pvalue-fission -- Split a p-value into selection and inference parts that are independent under the null, so tests and intervals stay valid conditional on having been selected (arXiv:2611.07459)
- data-science-confidence-distribution-likelihood-combination -- A confidence distribution gives every confidence interval at once and, converted to a likelihood, combines with new data as a frequentist prior and posterior (arXiv:2611.35063)
- data-science-amortized-inference-learned-bayes-rules -- A network trained on simulated datasets with a decision-theoretic loss has the Bayes rule as its target and is reused on new data without refitting (arXiv:2611.33742)
- data-science-causal-graph-confidence-regions -- A set of CPDAGs that contains the true CPDAG with asymptotic coverage, summarized by balls and intervals in the model-inclusion order (arXiv:2611.17771)
- data-science-generalized-hamiltonian-monte-carlo -- One sampler family indexed by trajectory length, momentum refreshment and Metropolis correction, with Hamiltonian and Langevin samplers as special cases (arXiv:2611.15634)
- data-science-interventional-mediation-effects -- Direct and indirect effects that draw the mediator from its distribution under an arm stay identified under treatment-induced confounding, with no cross-world assumption (arXiv:2611.11903)
- data-science-causal-tail-coefficient-ancestry -- A tail coefficient equals one exactly when one variable is another's ancestor in heavy-tailed linear and recursive max-linear models, giving ancestry confidence graphs (arXiv:2611.18225)

### December-2026 arXiv (1 concept)
- data-science-bayesian-representer-theorem -- A Gaussian process posterior splits into an updated kernel-span part at the design points and an independent residual left at its prior; its mean is the representer fit (arXiv:2612.00717)

### Q4-2026 arXiv picks scan (2 concepts)
- data-science-inference-under-performativity -- When deployed predictions reshape the data a model is retrained on, confidence regions must carry uncertainty inherited from earlier rounds or they undercover (arXiv:2611.00438)
- data-science-conformal-set-size-information -- How much a conformal prediction set shrinks when information is added is a justified information-gain measure, tied to mutual information but not identical to it (arXiv:2610.08785)

### arXiv 18-month scan 2025-2026 (12 concepts)
- data-science-generalizability-theory-benchmark-reliability -- Split benchmark score variance into model signal and error from tasks, runs and judges; the coefficient says what a score supports and how many tasks it needs (arXiv:2612.12308)
- data-science-benchmark-convergent-discriminant-validity -- Measures of one concept should rank subjects alike, and more alike than measures of different concepts; applied to benchmarks, the test needs only correlations (arXiv:2609.08812)
- data-science-learner-confidence-axioms -- Confidence is trust in incoming information, separate from probability; it covers learning rates, weight of evidence and Kalman gain, with Bayes Rule a special case (arXiv:2508.11037)
- data-science-epistemic-potency-experiment-selection -- Rank costly experiments by epistemic potency, the worst-case guaranteed shrinkage of bounds on a partially identified causal query; graph criteria certify zero potency (arXiv:2605.06993)
- data-science-epistemic-uncertainty-regret-evaluation -- Epistemic uncertainty scores estimate regret over the Bayes-optimal predictor, and which score counts as best depends on the task used to evaluate it (arXiv:2607.14817)
- data-science-transductive-conformal-efficiency-bound -- Joint prediction sets for many uncertain points must grow exponentially with their number, at a rate set by conditional entropy plus a dispersion term (arXiv:2509.04631)
- data-science-e-closure-principle -- Every multiple testing method controlling an expected loss, FDR included, is a closed testing procedure on e-values, which yields uniform improvements and post hoc choice (arXiv:2509.02517)
- data-science-severity-probative-test-capacity -- A claim is warranted to the degree the test would have exposed its falsity; confidence intervals warrant claims outside them and power intervals claims inside (arXiv:2612.12103)
- data-science-partial-regression-coefficient-causal-criterion -- One graphical criterion unifying d-separation, single-door and back-door decides when a regression coefficient in a linear SEM is an unmediated causal effect (arXiv:2511.04060)
- data-science-forced-response-emulator-validation -- A learned dynamical model must reproduce the system's response to external forcing, not only its stationary statistics; linear response theory gives the reference (arXiv:2506.22552)
- data-science-diversity-metric-axiom-audit -- A descriptive metric is audited against stated properties (set and distance monotonicity, redundancy) and synthetic cases with known answers before its values are trusted (arXiv:2506.17839)
- data-science-maximum-caliber-trajectory-inference -- Maximum entropy over whole trajectories, not states: path constraints yield dynamical parameters fit from spatio-temporal data, and entropy production for irreversibility (arXiv:2506.17495)

### arXiv 18-month scan 3 2025-2026 (37 concepts)
- data-science-undeleted-data-deletion-leakage -- Exact retraining after deletions can expose the records that remain, so deletion security must protect the undeleted data as well as remove the deleted (arXiv:2602.16697)
- data-science-best-of-n-tail-competition -- With an imperfect reward model, Best-of-N accuracy depends on which class owns the upper reward tail, so more samples can help, stall or hurt (arXiv:2610.19362)
- data-science-guess-guided-test-ordering -- Untrusted expert or LLM guesses may set the order of a causal discovery algorithm's tests but never replace them, keeping correctness whatever the guess quality (arXiv:2510.14488)
- data-science-partial-information-decomposition-limits -- Splitting what several sources tell about a target into redundant, unique and synergistic atoms: consistent for two sources, impossible on the lattice for many (arXiv:2508.05530)
- data-science-doubly-robust-judge-evaluation -- Combining an outcome model built on LLM persona ratings with a reweighting model for a biased human sample, valid if either model is adequate (arXiv:2509.22957)
- data-science-post-bandit-sample-mean-bias -- Adaptive sampling biases post-bandit sample means; the bias is governed by the effective exploration rate, trades against regret and distorts tests most for tied-optimal arms (arXiv:2608.01069)
- data-science-replicable-tester-canonical-form -- A test is replicable when runs on fresh samples agree; any replicable tester can become a deterministic statistic compared with a shared uniform random threshold (arXiv:2507.02842)
- data-science-single-predictor-conformal-coverage -- One fitted conformal predictor has random coverage that can fall well below nominal at small calibration sizes, so the guarantee is stated on that coverage distribution (arXiv:2512.04566)
- data-science-black-box-correction-phase-transition -- Correcting a black-box predictor within delta of its target pays only once delta exceeds a threshold shrinking with n; a safe residual reverts to the black box otherwise (arXiv:2606.25743)
- data-science-epistemic-transfer-tool-removal-estimands -- Assistive tools need two estimands: a delayed transfer contrast across practice conditions and an immediate with-versus-without-tool contrast that measures availability (arXiv:2608.08882)
- data-science-behavioral-fiber-pac-bayes-decomposition -- The PAC-Bayes KL splits exactly along a behavior map into a behavior-selection term and a within-fiber realization term, so complexity can be charged for behavior alone (arXiv:2608.11465)
- data-science-forgetting-as-predictive-inconsistency -- Forgetting defined for any learner as lost self-consistency in its predictive distribution, a measure under which exact Bayesian updating adapts without forgetting (arXiv:2511.04666)
- data-science-judge-agreement-measurement-protocol -- Judge-human agreement estimates whatever its protocol fixes (scale, retained cases, abstentions, pooling); binary correlations coincide, kappa adds a marginal factor (arXiv:2606.00093)
- data-science-excursion-scaling-diffusion-test -- Excursion counts at size eps scale as quadratic variation over eps squared for any continuous semimartingale; the log-log slope separates diffusion from determinism (arXiv:2601.06009)
- data-science-conditional-mean-barrier -- Squared loss on a one-to-many task learns the conditional mean and discards the conditional spread; stochastic outputs do not escape it, a likelihood-type loss does (arXiv:2605.28076)
- data-science-overlap-obstruction-hypothesis-testability -- Hypotheses whose induced sets of distributions overlap admit no uniformly consistent test, so a testable hypothesis must be stated on identifiable observables (arXiv:2602.24165)
- data-science-fuzzy-prediction-sets-e-values -- A prediction set that excludes each candidate at its own data-driven level is an e-value, so it merges like one, and optimal e-values yield optimal sets in a sense the paper makes precise (arXiv:2509.13130)
- data-science-average-accuracy-masks-local-error -- An adaptive tree can have small integrated MSE while its worst-case error decays slower than any power of n, as greedy splits leave tiny leaves that honesty cannot fix (arXiv:2509.11381)
- data-science-bernstein-von-mises-adaptive-data -- Under adaptive collection the posterior still matches the Wald interval asymptotically, but that agreement gives frequentist coverage only when the design is stable (arXiv:2511.06639)
- data-science-tolerant-testing-tradeoff -- Testing whether data fit any distribution near a candidate, not the candidate exactly, buys tolerance to misspecification at a characterizable cost in power (arXiv:2510.20717)
- data-science-variational-tangent-space-functional-bias -- A variational fit misstates a posterior summary at first order only through its part orthogonal to the family tangent space; mean-field distorts cross-block dependence (arXiv:2603.08925)
- data-science-text-confounder-treatment-leakage -- Text standing in for a confounder can carry treatment signal even when written before treatment; adjusting for it causes post-treatment bias that distillation must weigh (arXiv:2601.02400)
- data-science-causal-specificity-confounding-test -- With many treatments and outcomes, assuming causal effects are limited in breadth lets broad shared associations be tested and adjusted as unmeasured confounding (arXiv:2506.18469)
- data-science-coherent-information-deletion -- Removing data from a posterior has one coherent target, the leave-data-out posterior, a principle that extends to loss-based generalized Bayes and possibilistic belief (arXiv:2602.09061)
- data-science-calibration-guarantees-not-belief-states -- Conformal coverage and prediction-powered intervals are confidence devices, not belief states: their guarantees do not by themselves support coherent updating, composition across stages or a reading as posteriors (arXiv:2512.23308)
- data-science-claim-design-guarantee-alignment -- A result licenses a claim only when the claim, the design actually run and the method's guarantee align; p-values, Bayes factors and e-values are not interchangeable (arXiv:2603.22594)
- data-science-predictively-oriented-posterior -- A posterior judged by its predictive: it concentrates when the model class contains the truth and stays spread under misspecification, the spread representing the irreducible uncertainty that misfit causes (arXiv:2510.01915)
- data-science-statistic-conditioned-credibility -- Credibility from a chosen statistic instead of the full data: a prior only on the parameter of interest, and any test's rejection worth a Bayes factor of power over size (arXiv:2601.17621)
- data-science-ternary-tests-partial-identification -- When data only partially identify a causal query, test it with three outcomes, yes, no or undetermined, as no binary verdict is reliable on data fitting both sides (arXiv:2602.23020)
- data-science-aggregate-treatment-intervention-ambiguity -- A treatment built from unobserved components with different effects has no single intervention effect, so an IV estimate on the aggregate needs restrictive conditions (arXiv:2601.12120)
- data-science-variational-posterior-target-separation -- Likelihood plus KL to the prior equals KL to the posterior minus log evidence, so its unique minimizer is the posterior; 4D-Var, mismatched KL control and RMSE rewards target others (arXiv:2604.12158)
- data-science-multiverse-decision-importance -- Score how much each analytic judgment call moves a conclusion from the outcomes of the analysis rerun over all plausible decision combinations, not from a surrogate model (arXiv:2610.38797)
- data-science-imperfect-detection-occurrence-models -- A record is not a presence: occupancy, distribution and presence-only models share one hidden-state observation process, and survey design decides what is identified (arXiv:2606.26323)
- data-science-repeated-judgment-intraclass-correlation -- Repeated samples from one model are correlated within an item, so n ratings act like n/(1+(n-1)rho); a beta-binomial latent class model prices this into its intervals (arXiv:2510.23874)
- data-science-competing-risks-km-overestimation -- Censoring a competing event makes one minus Kaplan-Meier overstate real-world risk by an amount set by event ordering, not just frequency; cumulative incidence fixes it (arXiv:2611.14457)
- data-science-subjective-noise-agreement-ceiling -- Vote noise in human ratings caps the correlation and floors the error any predictor can reach against mean scores, so agreement is read against that ceiling (arXiv:2603.13204)
- data-science-specification-agreement-band -- How far specifications of one analysis disagree in the population: width of the shortest interval holding a set weight of their effects, with confidence bounds (arXiv:2611.40373)

## Calibration Models

- Statistical models -- quantitative domains require precision calibration

## Safety Boundaries

None -- data science department has no safety-critical parameters.
