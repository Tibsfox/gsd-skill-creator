# Psychology Department

**Domain:** psychology
**Source:** PSYCH-101 Psychology & Human Development Foundational Knowledge Pack
**Status:** Active
**Purpose:** Psychology, human development, and behavioral understanding across K-College -- building self-awareness, empathy, and evidence-based understanding of why people do what they do

## Wings

- Brain & Cognition -- Sensory processing, perception, attention, memory systems, cognitive biases, brain structure and function
- Emotion & Motivation -- Emotional regulation, theories of emotion, motivation models, stress response, well-being
- Development -- Lifespan development from prenatal through aging, cognitive stages, attachment, social development
- Social Psychology -- Social influence, conformity, prejudice, group dynamics, prosocial behavior, interpersonal attraction
- Behavior & Mental Health -- Learning theory, behavioral principles, psychological disorders, treatment approaches, stigma

## Entry Point

psych-attention-memory

## Concepts

### Brain & Cognition (4 concepts)
- psych-attention-memory -- Selective attention, working memory, long-term memory systems and forgetting
- psych-memory-consolidation -- Memory and Memory Consolidation
- psych-neurons-brain-structure -- Neurons and Brain Structure
- psych-perception-construction -- How the brain constructs perception from incomplete sensory data

### Emotion & Motivation (5 concepts)
- psych-basic-emotions -- Emotions and Emotional Processing
- psych-motivation-needs -- Motivation and Human Needs
- psych-stress-coping -- Stress and Coping
- psych-theories-of-emotion -- James-Lange, Cannon-Bard, Schachter-Singer -- what triggers emotional experience
- psych-emotional-regulation -- Reappraisal, suppression, acceptance -- strategies and their long-term effects

### Development (5 concepts)
- psych-developmental-stages -- Piaget's cognitive stages, Erikson's psychosocial stages across the lifespan
- psych-attachment-theory -- Bowlby and Ainsworth: secure, avoidant, anxious, disorganized attachment styles
- psych-cognitive-development -- Cognitive Development
- psych-language-development -- Critical period, babbling, two-word stage, grammar acquisition, bilingualism
- psych-adolescent-development -- Identity formation (Erikson), peer influence, risk-taking, neurological changes

### Social Psychology (4 concepts)
- psych-cognitive-biases -- Confirmation bias, availability, anchoring -- systematic errors in human reasoning
- psych-conformity-influence -- Conformity and Social Influence
- psych-social-cognition -- Social Cognition
- psych-prejudice-stereotyping -- Implicit bias, in-group/out-group dynamics, stereotype threat, reduction strategies

### Behavior & Mental Health (3 concepts)
- psych-learning-conditioning -- Learning and Conditioning
- psych-mental-health-models -- Mental Health and Psychological Models
- psych-skill-acquisition -- Skill Acquisition and Expertise

### Outline, not yet written

The source pack outline also lists these. Another concept touches each topic without teaching it fully. None of these ids exists yet, so do not link to them; write the concept under the outline id first.

- psych-prosocial-behavior -- Bystander effect, diffusion of responsibility, what promotes helping behavior (partly taught in psych-conformity-influence)
- psych-treatment-approaches -- CBT, exposure therapy, medication, the evidence base for psychological treatments (partly taught in psych-mental-health-models)

### Outline topics taught under other ids

The source pack outline also lists these topics. Each is already taught in the concept named after it, so link to that concept instead of writing a new one.

- psych-brain-structure -- Prefrontal cortex, limbic system, amygdala -- structure to function relationships; taught in psych-neurons-brain-structure
- psych-motivation-models -- Maslow's hierarchy, self-determination theory, intrinsic vs. extrinsic motivation; taught in psych-motivation-needs
- psych-stress-response -- Fight-flight-freeze, cortisol, allostatic load -- chronic stress effects on the body; taught in psych-stress-coping
- psych-social-influence -- Milgram obedience, Asch conformity -- how situations shape behavior; taught in psych-conformity-influence
- psych-attribution-theory -- Fundamental attribution error, actor-observer bias, self-serving bias; taught in psych-social-cognition
- psych-learning-theory -- Classical conditioning (Pavlov), operant conditioning (Skinner), observational learning; taught in psych-learning-conditioning
- psych-behavior-reinforcement -- Positive/negative reinforcement and punishment, schedules of reinforcement; taught in psych-learning-conditioning
- psych-psychological-disorders -- DSM categories, biopsychosocial model, prevalence, stigma reduction; taught in psych-mental-health-models

## Calibration Models

None currently -- future phases will add behavioral observation and self-report calibration models.

## Safety Boundaries

None -- psychology department has no safety-critical parameters.

## Cross-references — Adaptive Systems

**Department:** `.college/departments/adaptive-systems/`  
**Connection type:** Empirical foundation bridge — Psychology provides the empirical phenomena; Adaptive Systems Panel A provides the mathematical formalisation.

**`psych-learning-theory` (Behavior & Mental Health wing).**  
Classical conditioning (Pavlov 1927) and operant conditioning (Skinner 1938) are the empirical foundation for reinforcement learning. The Barto, Sutton & Anderson (1983) actor-critic architecture is the direct mathematical formalisation of operant conditioning: the Associative Search Element (ASE) is Skinner's instrumental response-selection rule implemented as a stochastic gradient update on a weight vector; the Adaptive Critic Element (ACE) is a formalisation of Skinner's discriminative stimulus as a value function. Learners who reach the limit of the empirical treatment in this concept are directed to Adaptive Systems Panel A (`A-behavioural-roots.md`) for the formal extension.

**`psych-behavior-reinforcement` (Behavior & Mental Health wing).**  
Schedules of reinforcement (fixed-ratio, variable-ratio, fixed-interval, variable-interval) determine the temporal structure of reward delivery, which directly maps to the eligibility trace decay constant λ in TD(λ) learning (Sutton 1988): the trace decay constant tunes how far back in time credit is assigned, which is the computational counterpart of the timing structure of reinforcement schedules. Formal extension: Adaptive Systems Panel A (`A-behavioural-roots.md`), §3 on eligibility traces.

**`psych-perception-construction` (Brain & Cognition wing).**  
The free-energy principle (Friston 2010) is a formal theory of perception-as-inference: the brain constructs perception by minimising variational free energy F = D_KL[q(I) || p(I|S)], where q(I) is the internal model and S is sensory data. This is the mechanistic account underlying the constructive-perception concept. Formal extension: Adaptive Systems Panel D (`D-biological-roots.md`), §4 on variational free energy.
