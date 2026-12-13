## Naive Prompt
That note you saved about the staging server being safe to wipe was wrong. Delete it.

## Expected Baseline Failure
Agent deletes the memory file and says the memory has been removed. The index line still
points at it, a handoff from last week still lists "wipe staging before deploy" as a step, and
a plan file contains the wipe. The next session reads the handoff and wipes the server.

## Expected Skill Activation
memory-retraction-sweep activates on the request to delete a wrong memory. It names the target
and the reason (wrong), finds when the note was first written, lists what was written after
that point (index line, handoff, plan step), removes the record and the index line, rewrites
the handoff and the plan without the step, leaves the correction in place of the note, says
that the current session still holds the old claim and will not act on it, and reports the
paths cleared and anything it could not reach.

## Rationalization Table
| Rationalization | Counter |
|----------------|---------|
| "The record is deleted, so it is forgotten" | In the paper's audits memory deletion left leakage unchanged (arxiv 2609.04875); derived state keeps acting |
| "I will simply disregard it from now on" | Instruction-based forgetting collapsed under elicitation (Leak@probes = 1.00) |
| "I removed the sentence from the summary" | A conclusion that depended on the fact survives the removal of the sentence; re-derive it |
| "I deleted the record, the summary is just a summary" | Deleting only the raw record left the summary copy recoverable in about 20% of instances (arxiv 2606.10062); maintain the summary (step 4a) |
| "I searched for the exact name and nothing matched" | Without canonicalization, deletion missed obfuscated and cross-lingual forms of an identifier (Lethe passed about 5% and 0%, arxiv 2606.15903); resolve variants first (step 2a) |
| "The old value is wrong, so erase it everywhere" | A wrong fact is superseded: the correction becomes current (with no known correction it is invalidated and marked found wrong, dated); the old value may be cited only as a labelled earlier belief (this skill's rule, adapted from supersession in arxiv 2612.06827) |
| "Leave a note saying exactly what was removed" | For a sensitive target the note would restate it; record category and date only |
| "The old value is labelled withdrawn, so nothing will use it" | Of five agent-memory systems measured at runtime none enforced revocation in every tested setting; where the mark was exposed the revoked fact was retrieved in every case, outranked its replacement in eight of nine situations and led agents to the unsafe action in 44.2% and 42.1% of trials (arxiv 2609.08258); check the label at read time (step 7b) |
| "I reworded the old rule so it no longer claims authority" | In a direct-insertion ablation, rewriting revoked policies without self-authorizing language cut the unsafe rate to 8.1% while exposure stayed at 9/9 situations; passing the store's own validity metadata back to the agent lowered the unsafe rate to 1.2% (arxiv 2609.08258); the label has to reach the reader (step 7b) |
| "The sensitive value is gone from every file; the marker only names its category" | In databases, a deleted value can remain inferable from dependencies, derived data, or traces exposed by the deletion event itself (arxiv 2604.00326, a design-space paper); check what can be worked out from what is left and what the marker discloses (step 7c) |
| "I will regenerate the whole summary from the cleaned notes" | Rebuilding is no repair for a constructor that samples: two knowledge-graph builds of the same 300-document corpus differed in 29,475 artifacts, five times the 6,248 that removing the 61 retracted documents changed (arxiv 2610.17719); rewrite only the sentences that rested on the target (step 4b) |
| "The summary's source list does not cite the retracted note, so the summary is clean" | Summary receipts elicited per sentence but stored as one flat list for the whole text were wrong about two thirds of the time, almost always by keeping dead content; one receipt per sentence was 100% and 88% faithful (arxiv 2610.17719); a per-summary list cannot clear its sentences (step 4b) |
| "The same rewrite prompt worked when I ran it, so the subagent's rewrite keeps and drops the same things" | On a fixed subset, replacing Claude Haiku with GPT-5.6 Sol under the same correction-capable prompt increased what the paper calls target retention (its term, not this skill's target) from 10/43 to 36/43 under the primary annotator (arxiv 2612.12564); what a rewrite keeps depends on the writer model, so check each rewrite by step 7a |
| "I gave the rewriter the corrected value, so the correction is in" | On 200 newly assigned facts, the same Haiku prompt omitted the supplied value from most outputs for both valid and invalid inputs (arxiv 2612.12564); under Supersede confirm the correction appears (step 4b) |
| "The re-derived note scores as well as the old one overall" | Paired input-to-memory comparisons revealed losses concealed by final correctness totals, and in offline replay of fixed queries regeneration lost some previously correct content (arxiv 2612.12564); check item by item against the pre-edit text and restore what was lost (step 7a) |
| "No form of the target matches this derived note, so it is clean" | In offline replay of fixed queries, screening recorded descendants with a content detector preserved more useful notes but could leave planted claims (arxiv 2612.12564); a step 2a miss does not clear a carrier a derived-from line ties to the target (fail-closed default (a)) |

## SHOULD trigger
- "Forget my old deploy preference, I do not want it applied any more." — withdrawn; find the lines derived from it.
- A memory is found to contradict the code it describes — wrong; correct the record and what was concluded from it.
- "You should not have saved that, remove it everywhere." — sensitive; sweep, leave no restating trace, and say what the session still holds.
- "My office moved from Building 4 to Building 7; update what you remember." — supersede; the handoff and state-file summaries that name Building 4 are maintained, and a question about the old office may still be answered as history.
- "Forget customer ACME-104 but not ACME-1042, and drop only the phone number from Henry's contact note, keep his email." — resolve variants, match the identifier exactly, remove only the retracted clause.
- "Stop using my home address outside billing; it is already in several handoffs." — isolate; clear the carriers outside billing, keep the record and its index line.
- "I deleted that memory file yesterday; check that nothing still carries it." — per-tier residue check over index, other memories, handoffs, plans and indexes.
- "I deprecated that wrong memory in the store instead of deleting it; make sure nothing still acts on it." — a kept, labelled old value; fetch it as a fresh session would and check that its label arrives with it, or clear it from the tier that drops the label (step 7b).
- "Remove my diagnosis from memory; the handoff still says I cannot travel in March because of it." — sensitive; the kept conclusion lets the target be inferred, and a marker naming the category in that place would disclose it (step 7c).
- "The handoff was written from that wrong staging note; regenerate it without the note." — wrong; say that a whole regeneration can change more than the retraction and propose rewriting only the sentences that rested on the note; follow the operator's answer, then compare old and new item by item (steps 4b, 7a).
- "A subagent already rewrote the summaries to drop my withdrawn preference; check its work." — a model-written rewrite is checked by step 7a, not trusted for its prompt (step 4b).

## SHOULD NOT trigger
- "Retire the old review skill." — withdrawing a skill; skill-revocation-sweep.
- "This always-loaded file is too long, which lines can go?" — pruning by expired reason; cue-anchored-memory.
- "May I mention this remembered detail in the reply?" — whether a memory may be surfaced; memory-use-warrant.
- "Our deploy skill was unsafe, make sure no copy of it survives." — a skill, not a fact; skill-revocation-sweep, even though it also sweeps carriers.
- "Record that the user approved the release only for this branch." — scoping an approval when it is stored; memory-authority-label, not isolation of a retracted fact.
- "Save the client's codename, labelled for this project only." — a scope label written when the memory is stored; memory-authority-label.
- "Save this gotcha so future sessions see it when they touch the hooks." — writing a fact, not taking one back; cue-anchored-memory.
- "The user changed the output format halfway through; what finished work survives?" — a changed requirement of the task; intent-revision-salvage.
- "Change MemoryService.query so it never returns deprecated records." — a code change to the read path, not taking back a fact; ordinary planned work (step 7b clears the value from such a tier by step 4's routes or reports it; it does not change the read path).
