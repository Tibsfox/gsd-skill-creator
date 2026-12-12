/**
 * Text Confounder Treatment Leakage -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2601.02400 (2026).
 *
 * @module departments/data-science/concepts/text-confounder-treatment-leakage
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 115 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const textConfounderTreatmentLeakage: RosettaConcept = {
  id: "data-science-text-confounder-treatment-leakage",
  name: "Text Confounder Treatment Leakage",
  domain: 'data-science',
  description:
    "Adjusting for a covariate is guaranteed to remove confounding bias when it fully carries the confounder and contains nothing affected by the treatment. Text standing in for an unobserved confounder can carry both, and adjusting for a proxy that is a common effect of treatment and confounder opens a non-causal path. Adel Daoud, Richard Johansson and Connor T. Jerzak study treatment leakage (arXiv 2601.02400, 2026), which occurs when text intended to capture confounding information also contains signals predictive of treatment status, inducing post-treatment bias; it can arise even when documents precede treatment assignment, because authors may employ future-referencing language. They give formal statistical and set-theoretic definitions and four distillation methods: similarity-based passage removal, distant supervision classification, salient feature removal and iterative nullspace projection. In simulations and an application to International Monetary Fund structural adjustment programs and child mortality, their findings indicate that moderate distillation optimally balances bias reduction against confounder retention, whereas overly stringent approaches degrade estimate precision. Distinct from the partial-regression causal criterion, which places post-treatment bias in the choice of regressors in a linear model, this concept finds treatment signal inside one confounder proxy and weighs removing it against keeping confounder information.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, TfidfVectorizer from scikit-learn turns documents into features and LogisticRegression predicting treatment from them ranks treatment-predictive terms. Dropping the top terms at rising stringency, then fitting statsmodels OLS of outcome on treatment plus the remaining features, traces the effect estimate against stringency; a linear toy with simulated confounder, treatment and leaky text checks the curve against known truth.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, store document embeddings as rows of an Eigen::MatrixXd. Iterative nullspace projection fits a linear direction w that predicts treatment, multiplies the embeddings by I minus w w transpose over w.dot(w), and repeats k times. After each round, a colPivHouseholderQr least-squares solve of outcome on treatment plus projected embeddings reports the treatment coefficient, tracing the estimate as more directions are removed.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, each document is a record holding its embedding and treatment flag, and every distillation step is a pure function from a list of records to a list of records, so a pipeline is ordinary composition. Each stringency level is its own content-hashed definition, and test watches on a linear toy pin the treatment coefficient at each level, making the bias-versus-retention curve reproducible from the hashes.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-partial-regression-coefficient-causal-criterion",
      description: "The partial-regression criterion says which regressors make a coefficient causal and why post-treatment regressors fail; treatment leakage is that failure arriving inside a single text covariate meant to stand for a confounder.",
    },
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "Leakage bias reads off a graph: text caused by both the confounder and the treatment is a collider, and conditioning on it d-connects treatment and outcome through the confounder.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-proximal-causal-inference-bridge-functions",
      description: "Proximal inference also handles an unmeasured confounder through proxies but states which proxies may relate to treatment or outcome; text-as-confounder adjustment uses the proxy directly, so leaked treatment signal goes unchecked.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-target-trial-estimand-specification",
      description: "A target trial protocol fixes time zero, where eligibility, assignment and the start of follow-up coincide, and baseline adjustment uses covariates measured before it; treatment leakage shows that a document dated before time zero can still carry treatment-predictive content, so timing alone does not certify a covariate.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
