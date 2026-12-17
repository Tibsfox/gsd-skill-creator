# Engineering

**Domain:** engineering
**Source:** ENGR-101 Foundational Knowledge Pack
**Status:** Active
**Purpose:** Foundational engineering thinking spanning the design process, materials and structures, mechanisms and systems, prototyping and testing, and engineering ethics -- developing the iterative problem-solving mindset that turns scientific knowledge into solutions

## Wings

- The Engineering Design Process -- Define, research, ideate, prototype, test, and communicate: the iterative design cycle
- Materials & Structures -- Stress, strain, material selection, structural systems, load distribution, failure modes
- Mechanisms & Systems -- Simple machines, gear trains, linkages, hydraulics, feedback and control systems
- Prototyping & Testing -- Rapid prototyping, model making, testing methodology, data collection, failure analysis
- Engineering Ethics & Impact -- Codes of ethics, safety and risk, environmental impact, inclusive design, societal responsibility

## Entry Point

engr-engineering-design-process

## Concepts

### The Engineering Design Process (4 concepts)
- engr-engineering-design-process -- Engineering Design Process
- engr-requirements-specifications -- Requirements & Specifications
- engr-systems-engineering -- Systems Engineering
- engr-tradeoff-analysis -- Tradeoff Analysis

### Materials & Structures (4 concepts)
- engr-failure-modes -- Failure Modes & Safety
- engr-material-properties -- Material Properties for Engineering
- engr-structural-forms -- Structural Forms
- engr-structural-loads -- Structural Loads & Forces

### Mechanisms & Systems (4 concepts)
- engr-simple-machines -- Levers, pulleys, inclined planes, screws, wheels, and wedges as force multipliers
- engr-fluid-systems -- Pascal's law, hydraulic cylinders, pneumatic actuators, and fluid power
- engr-electrical-systems -- Electrical Systems
- engr-linkages-gears -- Linkages & Gears

### Prototyping & Testing (5 concepts)
- engr-rapid-prototyping -- Low-fidelity models, cardboard prototyping, 3D printing, and iterative making
- engr-cad-technical-drawing -- CAD & Technical Drawing
- engr-iterative-improvement -- Iterative Improvement
- engr-testing-validation -- Testing & Validation
- engr-data-from-experiments -- Collecting, recording, and analyzing physical test data

### Engineering Ethics & Impact (5 concepts)
- engr-environmental-impact -- Life cycle assessment, ecological footprint, and sustainable engineering
- engr-inclusive-design -- Universal design, accessibility, and designing for diverse users
- engr-engineering-ethics -- Engineering Ethics
- engr-technology-society -- Technology & Society
- engr-safety-risk -- Risk assessment, factor of safety, and the engineer's responsibility to prevent harm

### Outline, not yet written

The source pack outline also lists these. Another concept touches each topic without teaching it fully. None of these ids exists yet, so do not link to them; write the concept under the outline id first.

- engr-ideation-techniques -- Brainstorming, morphological charts, and TRIZ for generating design alternatives (partly taught in prob-brainstorming)
- engr-material-selection -- Matching material properties (strength, density, conductivity) to design requirements (partly taught in engr-material-properties)

### Outline topics taught under other ids

The source pack outline also lists these topics. Each is already taught in the concept named after it, so link to that concept instead of writing a new one.

- engr-design-cycle -- The iterative loop: define, research, ideate, prototype, test, and iterate; taught in engr-engineering-design-process
- engr-problem-definition -- Translating a need into a clear engineering problem statement with constraints and criteria; taught in engr-requirements-specifications
- engr-design-communication -- Engineering drawings, specifications, CAD concepts, and presenting design decisions; taught in engr-cad-technical-drawing
- engr-stress-strain -- Internal forces in materials under load; elastic and plastic deformation; taught in engr-material-properties
- engr-structural-systems -- Beams, columns, arches, trusses, and how they carry loads to supports; taught in engr-structural-forms
- engr-structural-failure -- Buckling, fatigue, fracture, and learning from engineering failures; taught in engr-failure-modes
- engr-gear-linkage-systems -- Gear ratios, gear trains, four-bar linkages, and cam-follower mechanisms; taught in engr-linkages-gears
- engr-control-systems -- Open and closed loop control, feedback, sensors, actuators, and PID concepts; taught in tech-feedback-control
- engr-testing-methodology -- Defining test criteria, controlling variables, and systematic evaluation; taught in engr-testing-validation
- engr-failure-analysis -- Why designs fail and how failure teaches better engineering; taught in engr-failure-modes
- engr-codes-of-ethics -- Professional engineering ethics codes and the duty to public safety; taught in engr-engineering-ethics

## Cross-references — Adaptive Systems

**Department:** `.college/departments/adaptive-systems/`  
**Connection type:** Advanced treatment bridge — Engineering provides the structural framing (feedback, actuator, sensor, PID); Adaptive Systems Panel B extends it with update laws that make the gain adaptive rather than fixed.

**`engr-control-systems` (Mechanisms & Systems wing).**  
PID control covered in this concept is a fixed-gain regulator: the proportional, integral, and derivative gains are set at design time and held constant. Adaptive Systems Panel B (`B-control-theoretic-roots.md`) is the direct advanced extension: Model-Reference Adaptive Systems (MRAS; Sastry & Bodson 1989 Ch. 3) and self-tuning regulators (Sastry & Bodson 1989 Ch. 5) are closed-loop control systems where the gain parameters update in real time via an outer loop derived from Lyapunov stability arguments (Lyapunov 1892). The progression is: open-loop → closed-loop (PID, covered here) → adaptive-gain closed-loop (MRAS, Panel B). The engineering vocabulary established by this concept — plant, reference, tracking error, actuator, sensor — is the prerequisite for Panel B.

**`engr-failure-analysis` (Prototyping & Testing wing).**  
The robustness theorems of Sastry & Bodson (1989 Ch. 6) provide formal failure-mode bounds for adaptive control: if persistent excitation holds and disturbances are bounded by D, then tracking error is bounded by β·D. This is the formal version of factor-of-safety reasoning: instead of an empirical safety margin, the Lyapunov-derived bound gives a provable upper limit on deviation from the reference. Adaptive Systems Panel B §4 covers this result.

**`engr-testing-methodology` (Prototyping & Testing wing).**  
Kalman filtering (Kalman 1960) is the state-estimation backbone of adaptive control — it provides the minimum-variance estimate of plant state from noisy sensor data. Panel B §1 covers the Kalman filter as the MRAS state estimator, directly extending the sensor-data-collection methodology established in this concept.
