# Ohm's Law & Circuit Fundamentals -- Deep Reference

Deep tier for `elec-ohms-law-fundamentals`, the Electronics department's entry point. `CollegeLoader.loadDeep('electronics', 'elec-ohms-law-fundamentals')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Voltage, current and resistance are the three pillars of circuit analysis. Ohm's Law, V = IR, ties them together and governs every passive circuit element. It is a proportion: double the resistance and the current halves; double the voltage and the current doubles.

Two rules sit beside it. Kirchhoff's Voltage Law (KVL) says the voltages around any closed loop sum to zero. Kirchhoff's Current Law (KCL) says the currents into any node sum to zero. Series combinations add resistances, and parallel combinations reduce to R_eq = R1*R2/(R1+R2).

Power completes the set. A resistor dissipates P = V*I, which Ohm's Law rewrites as I^2*R or V^2/R. Use the form whose quantities you already know.

## Worked example: changing one quantity at a time (`elec-ohms-law-fundamentals`)

Ohm's Law predicts what happens to the current when one quantity changes and the other is held fixed. The power forms then say what happens to the power the resistor dissipates.

| Change | Current (V = IR) | Power (P = V^2/R) |
|--------|------------------|-------------------|
| Voltage doubles, resistance fixed | doubles | four times as much |
| Resistance doubles, voltage fixed | halves | half as much |

The same rules reduce a small resistor network and then check the result:

1. Combine resistors in series by adding them.
2. Combine two resistors R1 and R2 in parallel as R_eq = R1*R2/(R1+R2). Two equal resistors R in parallel give R*R/(R+R) = R/2.
3. Apply V = IR to the reduced network to get the current, then to each resistor to get the voltage across it.
4. Check with KVL: the voltages around each closed loop must sum to zero.
5. Check with KCL: the currents into each node must sum to zero.
6. Find each resistor's power with whichever of V*I, I^2*R or V^2/R fits the known values.

## Where the same reasoning reappears

- **`elec-passive-component-behavior`**: extends Ohm's Law to capacitors (V = Q/C) and inductors (V = L*di/dt), and generalizes resistance to frequency-dependent impedance: Z_C = 1/(j*omega*C) and Z_L = j*omega*L. Its Thevenin equivalent replaces any linear network with V_th and R_th in series, and the Norton form follows from I_n = V_th/R_th, a relation with the shape of Ohm's Law.
- **`elec-diode-rectification`**: a diode is a one-way valve for current, described by the Shockley equation, and a silicon diode drops about 0.6-0.7 V forward. Forward voltage drop and current calculations still use Ohm's Law in the surrounding circuit.
- **`elec-semiconductor-physics`**: the same law at the level of the material. Bulk semiconductor conductivity follows J = sigma*E: current density equals conductivity times electric field.
- **`elec-race-to-sleep-energy-budget`**: starts from P = V*I and multiplies it by the time a node stays awake, E = P*t. That turns a power figure into the energy per task that a battery budget is counted in.

## Common mistakes

- **Treating a diode as a resistor.** The diode's own current-voltage behaviour follows the Shockley equation, not V = IR. Ohm's Law applies to the circuit around it.
- **Choosing the lowest-power part to save energy.** Energy is power times awake time, so the lowest-power part is not necessarily the lowest-energy one. A part that draws more power but finishes sooner spends less energy per task whenever its speed-up exceeds its power ratio, with a further condition on how deeply the whole board then sleeps.
- **Giving capacitors and inductors the same DC behaviour.** In DC steady state a capacitor is an open circuit and an inductor is a short circuit. During transients a capacitor charges with time constant tau = RC.

## Cross-References

- elec-passive-component-behavior
- elec-diode-rectification
- elec-semiconductor-physics
- elec-race-to-sleep-energy-budget
