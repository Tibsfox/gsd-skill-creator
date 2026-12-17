# Dry Heat Methods -- Deep Reference

Deep tier for `cook-dry-heat-methods`, the Culinary Arts department's entry point. `CollegeLoader.loadDeep('culinary-arts', 'cook-dry-heat-methods')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Dry heat methods transfer heat to food without water or liquid. The group still includes methods that use fat or oil: sauteing uses a small amount of fat, pan-frying a moderate depth for partial immersion, and deep-frying submerges the food fully in oil.

The reason the group matters is temperature. Wet heat methods are capped at 100C (212F) at sea level, because water is the medium. All dry heat methods can reach temperatures above 140C, where Maillard browning begins. That browning produces complex flavours that are impossible with wet heat alone.

The methods differ in how heat reaches the food. Sauteing works mainly by conduction, roasting by convection and grilling by radiation. Most methods combine modes: oven roasting uses radiation from the walls plus convection from circulating air.

## Worked example: method, temperature and transfer mode (`cook-heat-transfer-modes`)

| Method | Temperature | Primary transfer mode | What it produces |
|--------|-------------|-----------------------|------------------|
| Sauteing | 190-230C / 375-450F | conduction | fond (caramelized bits) on the pan |
| Roasting | 150-230C / 300-450F | convection (oven air) | browned surface, cooked through |
| Grilling, broiling | 260-315C / 500-600F | radiation | char marks and smoky flavours |
| Deep-frying | 175-190C / 350-375F | convection (oil) | food fully submerged in oil |

The College gives no temperature for pan-frying, so it is left out of the table.

Now compare each range with the Maillard onset of 140C (280F). Every range in the table starts above it, even the bottom of the roasting range at 150C. The wet heat methods all sit below it: poaching at 71-82C, simmering at 85-96C and boiling at 100C (`cook-wet-heat-methods`). That gap is why roasting browns the surface, while wet heat alone cannot produce Maillard flavours.

The pan material also changes how heat arrives. Higher thermal conductivity means faster, more even heat distribution: copper (401 W/mK), aluminum (237), cast iron (80), stainless steel (16).

## Where the same reasoning reappears

- **`cook-maillard-reaction`**: dry heat enables the temperatures above 140C where Maillard browning produces complex flavours. Surface moisture must evaporate first, because water caps the temperature at 100C, which is why dry surfaces brown faster.
- **`cook-temperature-danger-zone`**: dry heat must still reach safe internal temperatures, checked with a thermometer regardless of surface browning. Poultry must reach 165F (74C), ground meat 160F (71C), and whole cuts of beef, pork and lamb 145F (63C) with a 3-minute rest.
- **`cook-preparation-nutrition`**: dry heat causes different nutrient changes than wet heat, because higher temperatures degrade more vitamins. Vitamin C, for example, degrades rapidly above 70C (158F).
- **`domestic-cooking-skills`**: home cooking uses these techniques, and culinary arts supplies the food science behind them.

## Common mistakes

- **Judging doneness by browning.** Browning happens at the surface; safety depends on the internal temperature. Use an instant-read thermometer whatever the surface looks like.
- **Searing to "seal in juices".** In braising the sear builds a Maillard crust for flavour. It is critical for flavour development, not for sealing in juices (`cook-combination-methods`).
- **Expecting a wet surface to brown.** Water caps the surface temperature at 100C. Moisture has to evaporate before the surface can pass 140C and brown.

## Cross-References

- cook-heat-transfer-modes
- cook-wet-heat-methods
- cook-maillard-reaction
- cook-temperature-danger-zone
- cook-preparation-nutrition
- domestic-cooking-skills
- cook-combination-methods
