# Ecosystem Structure and Function -- Deep Reference

Deep tier for `envr-ecosystem-structure`, the Environmental department's entry point. `CollegeLoader.loadDeep('environmental', 'envr-ecosystem-structure')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

An ecosystem is a community of living organisms interacting with each other and with their physical environment. The living (biotic) part has three roles: producers such as plants and algae, consumers such as herbivores and carnivores, and decomposers such as bacteria and fungi. The non-living (abiotic) part is the physical setting: sunlight, water, temperature, soil and atmosphere.

Two things move through this structure, and they move differently. Energy flows one way. Producers capture solar energy, primary consumers eat producers, and secondary consumers eat primary consumers. Only about 10% of the energy passes from one trophic level to the next. Nutrients, unlike energy, cycle within the ecosystem, through the carbon, nitrogen and phosphorus cycles.

The structure also sets limits and provides value. Carrying capacity is the maximum population a habitat can support with its available resources. Ecosystem services are the benefits people get from ecosystems: clean water, clean air, pollination, flood control and climate regulation. Keystone species have an impact out of proportion to their abundance, and removing one causes cascade effects.

## Worked example: the 10% rule down a food chain (`envr-food-webs`)

A food chain is a single linear sequence of who eats whom. Take the chain grass → rabbit → fox → apex predator, with each step one trophic level up. Start with an illustrative 10,000 units of energy captured by the grass and pass on about 10% at each step:

| Trophic level | Organism | Role | Energy (illustrative units) |
|---|---|---|---|
| 1 | Grass | Producer | 10,000 |
| 2 | Rabbit | Primary consumer | about 1,000 |
| 3 | Fox | Secondary consumer | about 100 |
| 4 | Apex predator | Top of this chain | about 10 |

Three levels up, about a thousandth of the original energy is left. That is why large predators are rare. Energy is lost at each trophic level, and the flow runs one way, so the loss is not made up further along the chain.

Carbon behaves differently. Producers fix it, consumers transfer it and decomposers return it, so it cycles through the same structure instead of running out at the top.

Real ecosystems are webs rather than single chains. A food web is the complete network of overlapping food chains, and it is the more realistic model.

## Where the same reasoning reappears

Concepts that build on `envr-ecosystem-structure`:

- **`envr-food-webs`**: food webs are the feeding-relationship dimension of ecosystem structure. They map the biotic interactions that determine energy flow.
- **`envr-carbon-cycle`**: the carbon cycle flows through ecosystems. Photosynthesis is the primary carbon sink, and respiration returns carbon to the atmosphere.
- **`envr-biodiversity-loss`**: losing species disrupts trophic levels, energy flow, nutrient cycling and ecosystem services. A keystone species extinction can trigger a trophic cascade: sea otters → sea urchins → kelp forests.
- **`envr-invasive-species`**: the harm runs through ecosystem structure. A newcomer changes food webs, competition and habitat.
- **`envr-pollution`**: toxic chemicals alter species interactions, kill off populations and trigger cascade effects. Nitrogen and phosphorus from agriculture cause algal blooms and hypoxic zones.
- **`nutr-gut-microbiome`** (nutrition department): the gut microbiome is a microbial ecosystem of about 38 trillion microorganisms. Biodiversity, keystone species and trophic interactions apply at the microscopic scale.

## Common mistakes

- **Treating energy like nutrients.** Energy flows one way through the trophic levels. Nutrients such as carbon, nitrogen and phosphorus cycle within the ecosystem.
- **Reading a food chain as the whole picture.** A food chain is one linear sequence. A food web is the network of overlapping chains and is more realistic.
- **Judging a species by its abundance.** A keystone species has an impact disproportionate to its numbers. Removing it causes cascade effects.

## Cross-References

- envr-food-webs
- envr-carbon-cycle
- envr-biodiversity-loss
- envr-invasive-species
- envr-pollution
- nutr-gut-microbiome
