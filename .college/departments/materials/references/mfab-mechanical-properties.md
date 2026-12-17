# Mechanical Properties -- Deep Reference

Deep tier for `mfab-mechanical-properties`, the Materials & Fabrication department's entry point. `CollegeLoader.loadDeep('materials', 'mfab-mechanical-properties')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Mechanical properties describe how a material responds to applied forces. Five are key. Strength is the ability to resist force. Stiffness, or elasticity, is resistance to deformation. Ductility is the ability to deform without fracturing. Hardness is resistance to surface indentation. Toughness is the energy absorbed before fracture.

These are five separate questions, so no single number answers all of them. They are measured by standardized tests. The College names tensile testing, hardness testing (Rockwell and Brinell) and Charpy impact tests.

The properties are not fixed for a given material either. Microstructure, the arrangement of atoms, grains, phases and defects at the microscopic scale, determines them, and processing changes the microstructure. This structure-processing-properties paradigm is the unifying framework of materials science.

## Worked example: the parameters engineers select by (`engr-material-properties`)

Engineers select materials by the mechanical properties relevant to the application. The steps below follow the engineering parameters the College lists and tie each back to the entry concept.

1. **Separate the two kinds of deformation.** Stress-strain curves characterize elastic deformation, which is reversible, and plastic deformation, which is permanent.
2. **Stiffness.** Young's modulus is the stiffness parameter. It is the engineering form of stiffness/elasticity, resistance to deformation.
3. **Find where permanent deformation starts.** Yield strength marks the onset of permanent deformation. Ultimate tensile strength is listed beside it as a critical parameter.
4. **Check fracture.** Fracture toughness is the fourth critical parameter. The entry concept describes toughness as the energy absorbed before fracture.
5. **Add a margin.** Safety factors account for uncertainty: actual strength must exceed the design load by a margin.

Hardness does not appear among these parameters. The College names its own tests for it, Rockwell and Brinell.

## Where the same reasoning reappears

- **`mfab-microstructure`**: it explains why the same material in different conditions has different properties. Smaller grain size generally increases strength (the Hall-Petch relationship), and heat treatment (annealing, quenching, tempering) controls microstructure and therefore properties.
- **`mfab-metals-alloys`**: alloying and heat treatment change the strength, ductility and hardness of a metal. Steel (iron plus carbon) is the dominant structural material, and titanium alloys excel in aerospace for their high strength-to-weight ratio.
- **`mfab-thermal-properties`**: many materials lose strength and stiffness significantly at elevated temperatures. Material selection has to match the properties to the use environment.
- **`mfab-polymers`**: choosing a polymer means comparing its mechanical properties against metals and ceramics. Polymers offer low density and easy processability, but generally lower strength, stiffness and temperature resistance than metals.
- **`mfab-machining`**: machinability depends on hardness, ductility and thermal properties. For hard materials, EDM removes material by spark erosion.
- **`mfab-electrical-optical-properties`**: the same microstructural factors that control mechanical properties also determine electrical behaviour, so one microstructure bears on several kinds of property at once.

## Common mistakes

- **Treating stiffness as strength.** Stiffness is resistance to deformation; strength is the ability to resist force. Engineering keeps them as separate parameters: Young's modulus on one side, yield strength and ultimate tensile strength on the other.
- **Treating hardness as toughness.** Hardness is resistance to surface indentation. Toughness is the energy absorbed before fracture. They are separate properties with separate definitions.
- **Assuming one material has one set of properties.** The same material in different conditions has different properties. Grain size, heat treatment, alloying and temperature all move them.

## Cross-References

- engr-material-properties
- mfab-microstructure
- mfab-metals-alloys
- mfab-thermal-properties
- mfab-polymers
- mfab-machining
- mfab-electrical-optical-properties
