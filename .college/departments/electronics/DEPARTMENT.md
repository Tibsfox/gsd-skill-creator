# Electronics

**Domain:** electronics
**Source:** Electronics Educational Pack (Horowitz & Hill, Art of Electronics, 3rd Ed.)
**Status:** Active
**Purpose:** Progressive electronics curriculum from Ohm's law through DSP and industrial systems -- five tier-based wings covering circuit foundations, active devices, analog systems, digital and mixed-signal, and applied embedded systems

## Wings

- Circuit Foundations -- Voltage, current, resistance, passive components (RC/RL/RLC), AC signals and frequency analysis
- Active Devices -- Diode circuits, BJT/MOSFET transistors, semiconductor physics and amplifier configurations
- Analog Systems -- Op-amp circuits, power supply design, feedback, stability, and active filter design
- Digital & Mixed-Signal -- Boolean logic, combinational and sequential digital circuits, ADC/DAC, DSP fundamentals
- Applied Systems -- Microcontrollers, sensors/actuators, PLC/ladder logic, off-grid power, and PCB design

## Entry Point

elec-ohms-law-fundamentals

## Concepts

### Circuit Foundations (5 concepts)
- elec-ohms-law-fundamentals -- Voltage, current, resistance, Ohm's Law, KVL/KCL, series/parallel circuits
- elec-passive-component-behavior -- Capacitors, inductors, RC/RL/RLC filters, impedance, Thevenin/Norton equivalents
- elec-signal-ac-analysis -- AC signals, frequency response, Bode plots, decibels, noise, spectrum analysis
- elec-saturating-core-magnetics -- Magnetic Cores, Saturation & Transformers
- elec-mixers-detectors -- Mixers & Detectors

### Active Devices (8 concepts)
- elec-diode-rectification -- Diode I-V characteristics, rectification, Zener regulation, LEDs, Shockley equation
- elec-transistor-amplifiers -- BJT/MOSFET amplifiers, common-emitter, emitter-follower, current mirrors, gain
- elec-semiconductor-physics -- Semiconductor junctions, carrier physics underlying diode and transistor behavior
- elec-load-line-analysis -- Load-Line Analysis & BJT Bias Stability
- elec-differential-pair -- Differential Pair & Common-Mode Rejection
- elec-bjt-switching -- Transistor Switches & Inductive Loads
- elec-solar-cell-iv-curve -- Solar Cells: I-V Curve & Maximum Power Point
- elec-miller-effect -- Amplifier Frequency Response & the Miller Effect

### Analog Systems (13 concepts)
- elec-opamp-configurations -- Inverting/non-inverting amplifiers, integrator, differentiator, comparator, golden rules
- elec-power-supply-design -- Linear and switching regulators, buck/boost, LDO, ripple, thermal management
- elec-feedback-stability -- Negative feedback, loop gain, stability analysis, compensation techniques
- elec-shunt-regulator-topology -- Shunt Regulators, Zener References & Supply Rejection
- elec-schmitt-trigger-hysteresis -- Comparators & Schmitt-Trigger Hysteresis
- elec-agc-servo-loop -- Automatic Gain Control & Variable-Gain Amplifiers
- elec-transimpedance-amplifier -- Transimpedance, Electrometer & Logarithmic Amplifiers
- elec-noise-figure -- Noise Figure, Noise Bandwidth & the Friis Cascade
- elec-friis-transmission -- Link Budgets: Friis Transmission & Radar Equations
- elec-phase-locked-loop -- Phase-Locked Loops
- elec-oscillators -- Oscillators
- elec-instrumentation-amplifier -- Instrumentation Amplifiers & Bridge and Shunt Sensing
- elec-battery-chemistry -- Electrochemical Cells: Batteries & Fuel Cells

### Digital & Mixed-Signal (5 concepts)
- elec-combinational-logic -- Boolean algebra, CMOS logic gates, truth tables, K-maps, De Morgan's theorem
- elec-sequential-logic-design -- Flip-flops, counters, registers, state machines, clocks, synchronous design
- elec-data-conversion-dsp -- ADC/DAC architectures, Nyquist sampling, FIR/IIR filters, FFT, convolution
- elec-modulation-multiplexing -- Modulation & Multiplexing: FM, PCM and TDM
- elec-binary-weighted-capacitor-array-dac -- Capacitor-Array DACs & Sample-and-Hold

### Applied Systems (4 concepts)
- elec-microcontroller-interfacing -- MCU architecture, GPIO, UART/SPI/I2C, interrupts, PWM, Arduino/ESP32
- elec-sensor-actuator-systems -- Wheatstone bridge, H-bridge, stepper motors, thermocouples, instrumentation amps
- elec-industrial-embedded -- PLC/ladder logic, off-grid/solar MPPT, PCB layout, Gerber files, IEC 61131-3
- elec-component-reliability -- Component Reliability & Failure Mechanisms

### June-2026 arXiv scan backfill (10 concepts)
- elec-absolute-stability-circle-criterion -- Circle criterion generalizes Nyquist to certify a feedback loop stable for every sector-bounded nonlinearity; relaxed KYP/LMI inequality avoids strict P>0 definiteness (arXiv:2606.19311)
- elec-analog-filter-discretization -- Converts continuous H(s) to discrete H(z) via bilinear/Tustin, impulse-invariance, or matched-z transforms, trading stability, aliasing, and frequency warping near Nyquist (arXiv:2606.18615)
- elec-chopper-stabilization-offset-flicker-noise -- Modulates the signal above the flicker corner then demodulates, banishing DC offset and 1/f noise; capacitor-flipping yields high Fch-independent input impedance (arXiv:2606.13129)
- elec-clock-gating-dynamic-power -- Inserts enable-gated ICG cells so idle registers stop toggling, cutting alpha*C*V^2*f dynamic power; AUTOGATE's LLM-driven RTL rewrite reaches ~49% reduction on small designs (arXiv:2606.17461)
- elec-doherty-power-amplifier -- Carrier Class-AB plus peaking Class-C amplifiers use active load modulation via a quarter-wave impedance inverter to sustain efficiency across ~6 dB back-off (arXiv:2606.18395)
- elec-feedback-linearization -- Algebraically cancels plant nonlinearities with a Lie-derivative control law, leaving a chain of integrators for linear pole placement; fast but demands an accurate model (arXiv:2606.07961)
- elec-low-power-bus-encoding -- Maps each bus word to a codeword minimizing Hamming distance from the last, lowering activity alpha; bus-invert caps transitions at n/2, random codebooks cut flips ~24.7% (arXiv:2606.14203)
- elec-lqr-kalman-duality -- Optimal LQR regulator and Kalman estimator are identical up to a transpose (A<->A', B<->C', Q<->W, R<->V); one Riccati solver serves both, combining as LQG (arXiv:2606.12327)
- elec-pid-anti-windup -- When an actuator saturates the integrator winds up; clamping or back-calculation (tracking gain 1/Tt) keeps it consistent, preventing overshoot; hybrid scheme adds systematic Tt tuning (arXiv:2606.01959)
- elec-wide-bandgap-power-devices -- SiC MOSFETs and GaN HEMTs have ~3x silicon's bandgap, raising E_crit ~10x so specific on-resistance falls 100-1000x (Baliga FOM) and switching runs faster (arXiv:2606.25281)

### July-2026 arXiv (5 concepts)
- elec-digital-predistortion-pa-linearization -- Linearize an efficient but nonlinear RF power amplifier by pre-distorting its digital input with an inverse model that has memory, trading accuracy against compute (arXiv:2607.15441)
- elec-haus-adler-noise-measure -- Noise measure M = (F-1)/(1-1/G) folds available gain into noise factor so candidate stages are ranked by their effect on cascade noise; the lowest M goes first (arXiv:2608.00223)
- elec-energy-recovery-reversible-logic -- Recover switching energy instead of dissipating it: ramp node voltages slowly from a resonant multi-phase supply so loss falls from (1/2)CV^2 toward (RC/T)CV^2 (arXiv:2607.10046)
- elec-region-of-attraction-estimation -- The set of initial states from which a nonlinear loop converges to equilibrium; invariant Lyapunov sublevel sets give certified but conservative inner estimates of it (arXiv:2607.07231)
- elec-breakdown-voltage-cutoff-frequency-limit -- Breakdown voltage times cutoff frequency is a geometry-free material limit, V_br*f_T = E_c*v_sat/(2*pi), so speed is bought with voltage unless the material changes (arXiv:2607.27625)

### August-2026 arXiv scan (7 concepts)
- elec-bode-fano-matching-bound -- A passive LTI network matching a reactive load trades bandwidth against reflection under a budget fixed by the load; beating it means leaving that network class (arXiv:2608.14933)
- elec-predictive-quantization-residual-saturation -- Predict the next sample and convert only the residual to cut conversion depth; a prediction error beyond the residual range is irreversibly clipped (arXiv:2608.00992)
- elec-mixer-first-receiver-frequency-translation -- A passive mixer placed first translates baseband impedance up to RF, giving clock-tuned selectivity and blocker tolerance at the cost of noise and clocking burden (arXiv:2608.22647)
- elec-port-extension-de-embedding -- Port extension moves a network analyzer reference plane through an adapter modeled as ideal delay; it corrects phase but leaves the adapter mismatch in the data (arXiv:2608.06313)
- elec-ring-down-logarithmic-adc -- Counting the cycles of a ringing LC tank that still exceed a threshold gives N = (Q/pi)*ln(A0/Vth): a logarithmic ADC with no logarithmic element (arXiv:2609.22116)
- elec-crowbar-latchup-protection -- A crowbar watches a supply for a fault threshold and removes power fast and latched, before a latched-up parasitic pnpn path can overheat the part (arXiv:2608.27772)
- elec-triple-modular-redundancy-granularity -- TMR masks a single fault only inside the voted boundary: triplicating just state or whole blocks leaves fault paths open, full triplication closes them at area cost (arXiv:2608.21288)

### September-2026 arXiv (6 concepts)
- elec-averaging-optimal-repetition-count -- Averaging N repeats gains sqrt(N) only if signal amplitude ignores repeat length; for a slow sensor in a fixed total time the gain peaks at an optimal repetition count (arXiv:2609.09744)
- elec-nonsinusoidal-reactive-power-readouts -- With distorted waveforms reactive power is not unique: scalar readouts weight the harmonics differently, and any single number discards information about the current (arXiv:2609.25329)
- elec-control-barrier-function-safety-filter -- A safety filter overrides the nominal input to keep the state in a safe set; the mode switching it creates can destabilise the loop, so design safety with stability (arXiv:2609.12990)
- elec-vernier-time-to-digital-converter -- Two delay lines with slightly different unit delays digitize a time interval with resolution equal to the delay difference, kept linear by a calibration loop (arXiv:2609.36083)
- elec-desaturation-short-circuit-protection -- A gate driver detects a short circuit from the switch's own on-state voltage; detection must beat the withstand time yet ignore dv/dt switching noise (arXiv:2609.23000)
- elec-displacement-damage-niel -- Non-ionizing energy loss displaces lattice atoms and raises dark current; it is budgeted in particle fluence and tested with a beam, separately from ionizing dose (arXiv:2609.25093)

### October-2026 arXiv (6 concepts)
- elec-interface-impedance-interaction-stability -- Two individually stable converters can go unstable when connected: stability is decided by source output impedance against load input impedance at the port (arXiv:2610.32076, arXiv:2610.32095)
- elec-disturbance-observer-based-control -- Estimate the lumped disturbance and model error against a nominal model, cancel it at the plant input, and pick a filter bandwidth that keeps the loop robustly stable (arXiv:2610.30559, arXiv:2610.17498)
- elec-bode-sensitivity-integral-conservation -- The integral of log sensitivity over frequency is a fixed budget, so feedback tuning only moves disturbance rejection from one band to another (the waterbed effect) (arXiv:2610.02719)
- elec-race-to-sleep-energy-budget -- Energy per task is power times awake time, so a faster part that draws more power but finishes sooner and then sleeps deeply can use less energy than a low-power part (arXiv:2610.14714)
- elec-time-interleaved-adc-timing-skew -- Interleaved ADC channels on staggered clocks leave spectral images when their sampling instants mismatch; background calibration estimates the skew from correlations (arXiv:2610.25974)
- elec-cycle-averaged-conversion-efficiency -- Under a swinging load, efficiency is energy out over energy in across the load cycle, below the curve value at average load, and the gap grows with each cascaded stage (arXiv:2610.33300)

### November-2026 arXiv (6 concepts)
- elec-bandgap-voltage-reference -- Sum a PTAT delta-VBE term and a CTAT VBE so their temperature slopes cancel, giving a low-voltage reference nearly independent of temperature (arXiv:2611.38878)
- elec-stochastic-computing-bitstreams -- Encode a value as the probability of ones in a bit-stream so single gates do arithmetic; accuracy depends on stream length, source randomness and stream correlation (arXiv:2611.33686)
- elec-integrate-and-fire-time-encoding -- Integrate a biased input to a threshold, fire, reset and keep only the firing times; each interval fixes one signal integral, so dense enough events allow exact recovery (arXiv:2611.38969)
- elec-isolator-common-mode-transient-immunity -- A common-mode dV/dt drives i = C*dV/dt through an isolation barrier's stray capacitance; a shield between the windings diverts it, and CMTI in kV/us rates the result (arXiv:2611.22520)
- elec-power-delivery-network-impedance -- A PDN is judged by the impedance the load sees versus frequency: regulator, decoupling stages and planes each cover a band, limited by loop inductance and anti-resonance (arXiv:2611.21982)
- elec-cic-decimator-passband-droop -- A CIC decimator cuts the sample rate by M with only integrators and combs, at the price of a pass-band droop set by N and M that a low-rate compensator corrects (arXiv:2611.38618)

### December-2026 arXiv (1 concept)
- elec-modulo-sampling-folding-adc -- A folding ADC wraps the input into [-lambda, lambda) instead of clipping, then recovers the folded multiples of 2*lambda from oversampled finite differences (arXiv:2612.07593)

### arXiv 18-month scan 2025-2026 (3 concepts)
- elec-idle-predictability-matched-power-gating -- Cut the supply to idle blocks to stop leakage, and place gate control (dataflow, hardware idle detection, or software) by how predictable each block's idleness is (arXiv:2508.02536)
- elec-measurement-uncertainty-budget -- Uncertainty is a stated property of a result, distinct from its error, evaluated by a GUM budget that combines all contributions or by Monte Carlo simulation (arXiv:2606.09385)
- elec-analog-kkt-circuit-optimization -- Variables become capacitor voltages and op-amp, diode and multiplier dynamics enforce the KKT conditions, so the optimum is the state the circuit settles to (arXiv:2604.19100)

### arXiv 18-month scan 3 2025-2026 (5 concepts)
- elec-modulation-energy-crossover-distance -- Energy per bit is fixed circuit power plus radiated power set by required SNR and range, so a carrier-free modulation beats coherent ones only below a crossover distance (arXiv:2604.19391)
- elec-intrinsic-noise-circuit-identification -- A circuit's own device noise can excite system identification, recovering stage connectivity and each stage's transfer function, even inside loops, with no stimulus (arXiv:2612.08669)
- elec-feedback-noise-suppression-boundary -- Feedback divides by 1 + L only noise generated inside the element it corrects; sources outside it, like a parasitic series resistance, pass unsuppressed at any loop gain (arXiv:2509.01850)
- elec-bias-state-radiation-test-fidelity -- Total-ionizing-dose damage depends on bias during exposure, so a part irradiated unbiased can falsely pass; qualify parts under operating or worst-case bias (arXiv:2509.20267)
- elec-landauer-erasure-bound -- Erasing a bit must dissipate at least kT ln 2 of heat, and any logically irreversible step pays for the information it discards; only reversible logic escapes the floor (arXiv:2506.10876)

## Calibration Models

- Electronics domain: circuit simulation parameters, MNA convergence tolerances, safety voltage thresholds

## Safety Boundaries

See Phase 26 -- electrical safety limits (voltage, grounding, component handling) defined there.
