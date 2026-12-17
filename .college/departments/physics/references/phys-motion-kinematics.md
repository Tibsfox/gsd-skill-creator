# Motion & Kinematics -- Deep Reference

Deep tier for `phys-motion-kinematics`, the Physics department's entry point. `CollegeLoader.loadDeep('physics', 'phys-motion-kinematics')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Kinematics describes motion without asking what causes it. It works with four core quantities: position, displacement, velocity and acceleration. Velocity is the rate of change of position. Acceleration is the rate of change of velocity.

These quantities change with time, so position, velocity and acceleration are functions of time. Each can be represented as a table, a graph or an equation, and graphical analysis of motion uses the same function concepts.

For constant acceleration, the kinematic equations relate these quantities to one another. That is what makes prediction possible: a projectile's range, a stopping distance, a free-fall time. Kinematics says how an object moves. Newton's laws say why.

## Worked example: splitting a projectile into two motions (`phys-projectile-motion`)

Projectile motion is two-dimensional motion under gravity alone. It looks like one hard problem, but the key insight turns it into two one-dimensional ones: the horizontal and vertical motions are independent. Projectile motion simply applies one-dimensional kinematics to each component separately.

| Component | Velocity | What governs it |
|-----------|----------|-----------------|
| Horizontal | constant (no air resistance) | velocity does not change, so there is no acceleration |
| Vertical | changes | free-fall kinematics |

The steps:

1. Split the motion into its horizontal and vertical components.
2. Treat the horizontal component as motion at constant velocity. This holds because the model ignores air resistance.
3. Treat the vertical component as free fall, using the kinematic equations for constant acceleration.
4. Put the two components back together. The decomposition gives the range, the maximum height and the time of flight for any launch angle and speed.

The material in the College does not give numbers for a specific launch, so this example stays at the level of method.

## Where the same reasoning reappears

- **`phys-newtons-laws`**: Newton's laws explain what causes the accelerations that kinematics measures and describes. The second law, net force equals mass times acceleration (F=ma), is the bridge from a description of motion to its cause.
- **`math-functions`** (math department): position, velocity and acceleration are functions of time, so graphical analysis uses function concepts. Rate of change is the idea that connects functions to both algebra and calculus.
- **`phys-special-relativity`**: special relativity reframes classical kinematics for objects moving near the speed of light. Its consequences include time dilation (moving clocks run slower) and length contraction, and these effects are measurable in particle accelerators and GPS satellite corrections.
- **`physics-reynolds-similarity`**: Reynolds similarity presumes a kinematic description of flow, with a characteristic speed and length scale. The Reynolds number, Re = ρuL/μ = uL/ν, is the dimensionless ratio of inertial to viscous forces. In pipe flow, Re below 2,300 is laminar and Re above 2,900 is fully turbulent.

## Common mistakes

- **Mixing description with cause.** Kinematics describes motion and does not ask what causes it. Causes belong to Newton's laws.
- **Using the kinematic equations when acceleration is not constant.** The kinematic equations in this concept relate the quantities for constant acceleration.
- **Assuming constant speed means no acceleration.** `phys-circular-motion` shows otherwise. An object moving in a circle at constant speed is continuously accelerating toward the center, because its direction changes. That centripetal acceleration is v²/r.

## Cross-References

- phys-projectile-motion
- phys-newtons-laws
- math-functions
- phys-special-relativity
- physics-reynolds-similarity
- phys-circular-motion
