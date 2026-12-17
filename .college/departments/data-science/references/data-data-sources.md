# Data Sources & Methods -- Deep Reference

Deep tier for `data-data-sources`, the Data Science department's entry point. `CollegeLoader.loadDeep('data-science', 'data-data-sources')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Every analysis starts with where the data came from. Data enters from five kinds of source: observational studies, which measure what exists without intervening; experiments, which manipulate a variable to see its effect; surveys, which ask people directly; administrative records, such as government databases and hospital records; and sensors or IoT devices.

Two further distinctions describe any dataset. Primary data is collected directly for your question. Secondary data was collected for another purpose and is repurposed, as with government census data or the Twitter API. Data also has a shape. Structured data fits in rows and columns (spreadsheets, SQL databases). Unstructured data does not (emails, images, audio). Semi-structured data has partial organization (JSON, XML).

The idea that ties these together is provenance: knowing where data came from and how it was collected. Provenance determines how much you can trust the data, and it tells you which biases to look for.

## Worked example: the Literary Digest poll of 1936 (`data-sampling-bias`)

The Literary Digest poll is the College's example of a source that was large and still wrong.

|                                         | Landon | Roosevelt |
|-----------------------------------------|--------|-----------|
| Poll prediction (2.4 million responses) | 57%    | 43%       |
| Actual result                           | 38%    | 62%       |

Read it as a provenance question:

1. **Name the source.** A poll asks people directly, so in the terms of `data-data-sources` it is a survey.
2. **Ask who was reached.** The people sampled were phone and car owners.
3. **Ask what that method does to the sample.** Phone and car owners skewed Republican. That fits the College's definition of selection bias, in which the method of selecting participants skews the sample.
4. **Weigh the size.** 2.4 million responses did not help. The poll predicted the wrong winner.

The College's conclusion is direct: large biased samples are worse than small unbiased samples.

## Where the same reasoning reappears

Other concepts in the College point back to `data-data-sources`:

- **`data-sampling-bias`**: different data sources introduce different biases, and provenance determines which to watch for. Besides selection bias, the College names survivorship bias (studying only survivors, such as successful companies) and non-response bias.
- **`data-data-quality`**: data quality depends on the collection method and source, so provenance drives quality assessment. Its four dimensions are accuracy, completeness, consistency and timeliness.
- **`data-science-target-trial-estimand-specification`**: starts from the contrast between observational studies and experiments. A target trial names, component by component, the experiment that an observational analysis is trying to imitate.
- **`data-chart-types`**: chart type depends on whether data is categorical or quantitative, continuous or discrete, so what was collected limits how it can be shown.
- **`code-input-output`** (coding): in programming, data sources are input channels. Input sources such as files, databases, sensors and APIs are the same abstraction seen from the code side.
- **`diglit-information-representation`** (digital literacy): whatever its format, all data is ultimately a binary representation of measurements or symbols.

## Common mistakes

- **Trusting size over source.** A large sample from a biased source keeps its bias. The Literary Digest had 2.4 million responses and still picked the wrong winner.
- **Expecting cleaning or modelling to rescue bad data.** Garbage in, garbage out: no algorithm transforms bad data into reliable conclusions. Data cleaning occupies 60-80% of a data scientist's time in practice.
- **Asking a causal question of observational data without naming the experiment.** Observational studies measure without intervening. A causal question is well posed only when its estimand is defined precisely enough that two analysts would be estimating the same number. The target trial approach fixes it by asking for the protocol of the randomized trial that would answer the question.

## Cross-References

- data-sampling-bias
- data-data-quality
- data-science-target-trial-estimand-specification
- data-chart-types
- code-input-output
- diglit-information-representation
