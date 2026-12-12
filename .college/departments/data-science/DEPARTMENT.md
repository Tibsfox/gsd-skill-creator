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

### Statistical Inference (4 concepts)
- data-probability-basics -- Sample spaces, events, conditional probability, independence
- data-normal-distribution -- Z-scores, the 68-95-99.7 rule, central limit theorem
- data-hypothesis-testing -- Null hypothesis, p-values, Type I/II errors, statistical significance
- data-confidence-intervals -- Point estimates, margin of error, interpreting intervals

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

## Calibration Models

- Statistical models -- quantitative domains require precision calibration

## Safety Boundaries

None -- data science department has no safety-critical parameters.
