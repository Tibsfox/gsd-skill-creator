/**
 * Dream session: offline, advisory consolidation over the project's memory
 * with a static wiki as output.
 *
 * @module dream
 */

export * from './types.js';
export { parseMemoryDoc, parseMemoryIndex, parseSessionStream, sessionOutcome, safeLocator, extractLinks, WITHHELD_PATTERN, BODY_WITHHELD_PATTERN, isWithheldText, withheldIdsOf, bodyWithheld, EXPLICIT_LINE_MARKER, type WithheldSet } from './memory-docs.js';
export { scrubDreamRecord, scrubDecisionsWithheld, filterWithheldLines, withheldMatcher, withheldNamesIn, type WithheldMatcher } from './privacy.js';
export { runDreamSession, DEFAULT_SESSION_CONFIG, type DreamSessionConfig } from './session.js';
export { renderDreamWiki, esc, memorySlug, sessionSlug, scrubRecord, scrubRecordWithheld, scrubDecisions, wikiNav, wikiPage } from './wiki.js';
export { DREAM_PAPERS, paperById, type DreamPaper } from './citations.js';
export { defaultMemoryDir, gatherMemory, gatherSessions, gatherRecords, streamStartMs, gatherCommits, gatherLedgerInputs } from './gather.js';
export { externalProbeReport, traceSlugFor, type ExternalProbeInputs } from './run.js';
export { runDream, writeWiki, dreamIdFor, ideaHistory, repoRelFor, rescrubRecord, rescrubData, seedsWithGitAges, type RunDreamOptions, type RunDreamResult, type WriteWikiOptions } from './run.js';
export { STUDIO_PIECES, creativePrompts, constellationData, tideData, orbitData, hypnogramData, scriptJson } from './studio.js';
export { surveyProject, isUnwired, DEFAULT_SURVEY_CONFIG, type AreaStat, type ProjectInput, type ProjectSurvey, type UnwrittenConcept, type AdoptionInfo } from './survey.js';
export { gatherProject, gatherCodeNotes, areaOf } from './gather.js';
export { runIdeation, applyDecisions, rankScore, seedsFromMarkdown, seedsFromPicks, seedsFromIndex, ideaId, DEFAULT_IDEATION_CONFIG, type IdeaSeed, type IdeaEntry, type IdeaDecisions, type IdeaStatus, type SeedKind } from './ideation.js';
export { dreamDigest, formatDigest, type DreamDigest } from './digest.js';
export { renderMarkdown, ABOUT_STAGES, type AboutStage, type WikiNote, type WikiOptions } from './wiki.js';
export { gatherSeeds, gatherSrcTerms, gatherDecisions, gatherNotes } from './gather.js';
export { phaseAuthority, memoryEdges, approvalGaps, hardRuleWithoutWhy, missingRationale, type MemoryEdge, type MemoryEdgeKind, type ApprovalGap } from './authority.js';
export { detectResolution, detectClaimResolution, seedAgeFromGit, extractPaths, type RepoFacts, type Resolution, type SkillParity } from './resolution.js';
export { gatherRepoFacts, gatherIndexDriftFacts, skillParityMap, dirtyPaths } from './repo-facts.js';
export { gatherVerifierFacts, gatherTraceDays } from './gather.js';
export { indexDriftFindings, analyzeIndexDrift, phaseIndexDrift, extractLocators, driftCandidates, visibleIndexLines, topicHasSha, topicHasVersion, DEFAULT_TOP_DIRS, type IndexDriftFacts, type Locators, type IndexDriftStats } from './index-drift.js';
export { verifierCensus, extractCitations, checkCitation, parseVerifiedBy, HOOK_RULES, type VerifierFacts, type VerifierClass, type CitedClass, type Liveness, type Citation, type CheckedCitation, type VerifierCensusStats, type VerifierCensusResult } from './verifier-census.js';
export { indexPromotion, protectedIndexLines, indexWikilinks, type IndexPromotionOptions, type IndexPromotionResult } from './index-promotion.js';
export { thresholdSensitivity, echoCounts, clusterCounts, isCliff, CLIFF_FRACTION_TENTHS, type ThresholdSensitivityInput, type ThresholdSensitivityResult, type EchoPoint, type ClusterPoint, type ReplayContext } from './threshold-sensitivity.js';
export { evaluateDreams, formatEvalMarkdown, renderEvalPage, EVAL_PAGE_NAV, DEFAULT_EVAL_CONFIG, type DreamEvalReport, type DreamEvalConfig } from './eval.js';
export { renderExtraViews, buildDreamGraph, journalEntries, type DreamGraph, type JournalEntry } from './views.js';
export { brainstormIdeas, renderBrainstormMarkdown, type BrainstormSession } from './brainstorm-bridge.js';
export { ideaLineage, renderLineagePage, formatHistoryMarkdown, sparklineSvg, LINEAGE_MAX_ROWS, SPARK_WINDOW, type IdeaLineage, type LineagePoint, type StatusChange } from './lineage.js';
export { buildSearchIndex, renderSearchPage, renderSearchFiles, searchScript, noteText, type SearchDoc, type SearchIndex, type SearchOptions } from './search.js';
export { buildProbeIndex, buildSessionProbes, buildFindingProbes, buildCommitProbes, buildSelfProbes, buildAllProbes, evaluateProbeSet, formatProbeMarkdown, isHeldOut, DEFAULT_PROBE_CONFIG, PROBE_SOURCES, type Probe, type ProbeConfig, type ProbeIndex, type ProbeSetReport, type CommitInfo } from './probes.js';
export { phaseProvenance, analyzeProvenance, recoverEdgesFromTraces, scoreAgainstLinks, DEFAULT_PROVENANCE_CONFIG, type ProvenanceCandidate, type ProvenanceConfig, type EdgeScore } from './provenance.js';
export { gatherTraceEvents, parseTraceEvents, projectSlugFor, type TraceEvent, type TraceTool } from './trace-events.js';
export { phaseLedger, buildLedger, summarizeLedger, parseLedgerSignals, outcomeOf, DEFAULT_LEDGER_CONFIG, type LedgerRow, type LedgerSignal, type LedgerSummary } from './ledger.js';
