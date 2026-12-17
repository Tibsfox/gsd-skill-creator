# Ratios and Proportions -- Deep Reference

Deep tier for `math-ratios`, the Mathematics department's entry point. `CollegeLoader.loadDeep('mathematics', 'math-ratios')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

A ratio a:b compares two quantities by division, not subtraction. A proportion a/b = c/d says that two ratios are equal, so knowing three of the four terms fixes the fourth: d = b*c/a. Scaling, unit conversion, percentages and probabilities all come down to this one equation.

The thing to learn is that scaling multiplies. Doubling a recipe doubles every ingredient. Adding the same amount to every ingredient changes the ratios between them.

## Worked example: baker's percentages (`cook-bakers-ratios`)

Baker's percentages write every ingredient as a ratio to the flour weight, and flour is always 100%. A standard cookie dough is 100% flour, 66% butter, 50% sugar and 25% eggs.

To make the dough with 500 g of flour, multiply each percentage by 500 g:

| Ingredient | Ratio to flour | For 500 g flour |
|------------|----------------|-----------------|
| Flour      | 100%           | 500 g           |
| Butter     | 66%            | 330 g           |
| Sugar      | 50%            | 250 g           |
| Eggs       | 25%            | 125 g           |

The ratio also predicts failures. Butter above about 70% of the flour weight makes cookies spread flat. Hydration (liquid as a percentage of flour) sets dough consistency: bread at 65-80%, pizza at 60-70%, cookie dough at 30-40%. A recipe written as ratios can be designed, not only followed.

## Where the same reasoning reappears

Other concepts in the College point back to `math-ratios`:

- **`data-probability-basics`**: a probability is a ratio of favourable to possible outcomes.
- **`math-perron-frobenius-centrality`**: eigenvector centrality gives each node an importance proportional to its neighbours' importances. The centrality vector is a fixed point of proportional reasoning.
- **`math-aperiodic-wang-tiles`**: forced non-periodicity depends on irrational proportions such as the golden ratio. No finite integer period can match those stripe densities, so ratios that are not fractions of integers have structural consequences.
- **`code-variables-data-types`**: integer, rational and floating-point types behave like the number sets in which ratios are computed. A ratio held in integer arithmetic truncates.
- **`math-fractions-ratios`** (math department): the same idea as a computational tool, with fractions, decimals and ratios as notations for one quantity. Read it before this concept if the arithmetic is unfamiliar.

## Common mistakes

- **Scaling by adding.** Scaling by adding a constant to each quantity instead of multiplying changes every ratio.
- **Mixing up ratio and difference.** "Twice as much" and "100 g more" describe different changes.
- **Changing the reference quantity mid-problem.** In baker's percentages every ratio is to flour. Taking a ratio to the total dough weight gives different numbers.

## Cross-References

- cook-bakers-ratios
- math-fractions-ratios
- data-probability-basics
- math-perron-frobenius-centrality
- math-aperiodic-wang-tiles
- code-variables-data-types
