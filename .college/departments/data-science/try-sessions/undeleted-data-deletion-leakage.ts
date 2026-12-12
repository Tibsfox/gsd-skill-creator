/**
 * Undeleted Data Deletion Leakage try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/undeleted-data-deletion-leakage
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const undeletedDataDeletionLeakageSession: TrySessionDefinition = {
  id: "data-science-undeleted-data-deletion-leakage-first-steps",
  title: "Deleting Your Own Records to Read Everyone Else's",
  description:
    "Build a toy deletion service that retrains exactly after every request, play an adversary who deletes only its own records, and see why a deletion definition has to protect the data that stay.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A service holds three honest records with values 3, 8 and 12 and publishes their median. After any deletion it recomputes the median from scratch on what remains, which is exact retraining for this toy. What does one release reveal about each honest value?",
      expectedOutcome:
        "The release is 8. It gives the middle honest value exactly but only bounds the other two: one is at most 8 and the other is at least 8.",
      hint: "The median of an odd number of values is the middle one after sorting; of an even number, the average of the two middle ones.",
      conceptsExplored: ["data-science-undeleted-data-deletion-leakage","data-measures-of-center"],
    },
    {
      instruction:
        "An adversary adds four records of its own, 0, 0, 100 and 100. It knows there are three honest records, all strictly between 0 and 100, but not their values. Compute the release for all seven records, then again after the adversary asks to delete one of its 0s. What can it conclude?",
      expectedOutcome:
        "Seven records sort to 0, 0, 3, 8, 12, 100, 100, so the median is 8, the middle honest value. After one 0 is deleted the six records 0, 3, 8, 12, 100, 100 have median (8 + 12)/2 = 10. The adversary knows this is the average of the second and third honest values, so the largest honest value is 2 x 10 - 8 = 12.",
      hint: "Write the sorted list with unknowns h1 < h2 < h3 between the planted values and read off which positions the median uses.",
      conceptsExplored: ["data-science-undeleted-data-deletion-leakage","data-measures-of-center"],
    },
    {
      instruction:
        "Next the adversary deletes its two 100s, one request at a time. Compute both releases and finish the reconstruction.",
      expectedOutcome:
        "After the first 100 goes, the five records 0, 3, 8, 12, 100 have median 8 again. After the second, the four records 0, 3, 8, 12 have median (3 + 8)/2 = 5.5, so the smallest honest value is 2 x 5.5 - 8 = 3. Three deletion requests, all for the adversary's own records, recovered every honest value: 3, 8 and 12.",
      hint: "With 0, h1, h2, h3 left, the median is the average of h1 and h2, and h2 is already known.",
      conceptsExplored: ["data-science-undeleted-data-deletion-leakage"],
    },
    {
      instruction:
        "Audit the service. Every release was exactly the median of the records present at the time, as perfect retraining demands, and no honest user asked for anything. Which records did the deletion requirement protect, and whose data leaked?",
      expectedOutcome:
        "Perfect retraining only guarantees that deleted records leave no trace. Here the deleted records were the adversary's own and the leak fell on the undeleted honest records, whose owners never agreed to have other people's deletions used against them. A definition that checks only the removal of deleted data passes this service.",
      hint: "Ask what an auditor comparing the released model with a model retrained without the deleted records would conclude.",
      conceptsExplored: ["data-science-undeleted-data-deletion-leakage","data-privacy-consent","data-data-ownership"],
    },
    {
      instruction:
        "Run the same attack against a service that publishes the exact sum instead of the median. Compute the release for the seven records and after each of the three deletions. What does the adversary learn beyond the first release?",
      expectedOutcome:
        "The sum starts at 223; deleting a 0 leaves 223, and deleting the two 100s gives 123 and then 23. Each change equals the value of a record the adversary deleted, which it already knew, so it learns nothing beyond the honest total of 23 that the first release already implied (223 - 200). Whether deletions leak depends on the function being released.",
      hint: "Compare each difference between consecutive releases with the value of the record that was deleted.",
      conceptsExplored: ["data-science-undeleted-data-deletion-leakage","data-measures-of-center"],
    },
    {
      instruction:
        "Connect the toy to the paper. State what it shows about perfect retraining, what it finds in existing definitions, and what its new definition protects and still allows.",
      expectedOutcome:
        "Cohen, Kohen, Nissim and Stemmer show that for certain tasks, which can be computed securely without deletions, a mechanism adhering to perfect retraining allows an adversary controlling merely ω(1) data points to reconstruct almost the entire dataset merely by issuing deletion requests. Existing definitions are either susceptible to such attacks or too restrictive to support exact summation. Their new definition safeguards undeleted data against leakage caused by the deletion of other points and permits bulletin boards, summations and statistical learning.",
      hint: "The median toy is this session's own illustration; the abstract does not say which tasks or which attack the paper uses. ω(1) means a number of points that grows with the dataset, however slowly.",
      conceptsExplored: ["data-science-undeleted-data-deletion-leakage","data-science-coherent-information-deletion"],
    },
  ],
};
