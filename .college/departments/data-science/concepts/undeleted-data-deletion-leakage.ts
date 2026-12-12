/**
 * Undeleted Data Deletion Leakage -- data-science concept (arXiv 18-month scan 3 2025-2026, Data Ethics wing).
 *
 * Source: arXiv:2602.16697 (2026).
 *
 * @module departments/data-science/concepts/undeleted-data-deletion-leakage
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 94 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const undeletedDataDeletionLeakage: RosettaConcept = {
  id: "data-science-undeleted-data-deletion-leakage",
  name: "Undeleted Data Deletion Leakage",
  domain: 'data-science',
  description:
    "Machine unlearning removes chosen records from a trained model, often by perfect retraining: each release must equal the model trained as if the deleted records had never been included. Every release is a function of the remaining records, so someone who deletes their own records and compares successive releases can learn about records they do not own. A deletion security definition must therefore bound what deletions of other points reveal about the undeleted data, not only remove the deleted data. Cohen, Kohen, Nissim and Stemmer (arXiv 2602.16697, 2026) present a reconstruction attack showing that for certain tasks, which can be computed securely without deletions, a mechanism adhering to perfect retraining allows an adversary controlling merely ω(1) data points to reconstruct almost the entire dataset merely by issuing deletion requests. Surveyed definitions prove either susceptible to such attacks or too restrictive to support exact summation; their proposed definition, which safeguards undeleted data against leakage caused by the deletion of other points, permits bulletin boards, summations and statistical learning. Distinct from the consent and privacy concept, which lists the right to erasure and warns of re-identification by linking fields, this one treats erasure by exact retraining as a leakage channel for the records that stay.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a toy deletion service is a function that refits from scratch on the remaining list after every request, for example statistics.median or a scikit-learn LinearRegression refit. A short script plays the adversary: it plants records of its own, deletes them one at a time, logs each released value, and solves for the honest values those differences pin down.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the dataset can live in a std::multiset<double>, so each deletion request is an erase followed by recomputing the released statistic, such as the median read with std::next from begin(). A loop that erases the planted values and prints every release shows which honest values become exposed, and the same harness can test whether a candidate mechanism keeps those releases uninformative.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the release can be a pure function from a List of records to a statistic, with deletion requests modelled as an ability whose handler replays exact retraining on the remaining list. Because definitions are pure and content-addressed, a request sequence always yields the same releases, so a test can enumerate request orders and check what each output sequence reveals about records never deleted.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-privacy-consent",
      description: "Privacy and consent introduces the right to erasure and re-identification by linking fields; this concept builds on it by showing that honoring erasure through exact retraining can expose the records that remain.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-coherent-information-deletion",
      description: "Coherent information deletion argues that the leave-data-out answer is the coherent way to delete data from a belief state; this concept asks what releasing such exact leave-out results reveals about the records left behind.",
    },
    {
      type: "cross-reference",
      targetId: "data-data-ownership",
      description: "Data ownership lists erasure among the rights a data subject holds; this concept adds that the mechanism used to grant one subject erasure can disclose the retained data of every other subject.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-forgetting-as-predictive-inconsistency",
      description: "Forgetting as predictive inconsistency measures how a learner loses predictive information on its own; this concept concerns forgetting on request and what the sequence of post-deletion models discloses about what is kept.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
