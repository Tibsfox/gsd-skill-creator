/**
 * College-specific types for progressive disclosure, exploration,
 * cross-reference resolution, and learning paths.
 *
 * These types are the return values of CollegeLoader, DepartmentExplorer,
 * and CrossReferenceResolver methods. They extend the base types from
 * rosetta-core/types.ts with College-layer semantics.
 *
 * @module college/types
 */

import type { DepartmentWing, RosettaConcept } from '../rosetta-core/types.js';

// ─── Progressive Disclosure Tiers ────────────────────────────────────────────

/** Returned by loadSummary() -- lightweight department overview under 3K tokens */
export interface DepartmentSummary {
  id: string;
  name: string;
  description: string;
  wings: Array<{ id: string; name: string; description: string; conceptCount: number }>;
  entryPoint: string;
  trySessions: Array<{ id: string; name: string; estimatedDuration: string }>;
  /** Every try-session in the department; trySessions may list fewer under the token budget. */
  trySessionCount?: number;
  /** Every concept file under concepts/, in wing subdirectories or not. */
  conceptCount?: number;
  /** Concepts outside the declared wings' subdirectories (flat or extra directories). */
  unassignedConceptCount?: number;
  tokenCost: number;
}

/** One try-session as listed by CollegeLoader.listTrySessions(). */
export interface TrySessionListing {
  /** The session's own id (TrySessionDefinition.id). */
  id: string;
  name: string;
  estimatedDuration: string;
  /** File name without extension, as resolved by TrySessionRunner.loadSession(). */
  file: string;
}

/** Returned by loadWing() -- full wing content under 12K tokens */
export interface WingContent {
  departmentId: string;
  wing: DepartmentWing;
  concepts: RosettaConcept[];
  /** True when concepts were left out to stay within the active token budget. */
  truncated?: boolean;
  tokenCost: number;
}

/** Returned by loadDeep() -- extended reference material */
export interface DeepReference {
  departmentId: string;
  topic: string;
  content: string;
  relatedConcepts: string[];
  tokenCost: number;
}

// ─── Exploration Types ───────────────────────────────────────────────────────

/** Returned by explore() -- concept with pedagogical context */
export interface ExplorationResult {
  path: string;
  concept: RosettaConcept;
  wing: DepartmentWing;
  departmentId: string;
  pedagogicalContext: string;
  relatedPaths: string[];
}

/** Returned by crossReference() */
export interface CrossReferenceResult {
  fromDepartment: string;
  fromConcept: string;
  toDepartment: string;
  matches: Array<{
    conceptId: string;
    conceptName: string;
    relationshipType: string;
    description: string;
  }>;
}

// ─── Learning Path ───────────────────────────────────────────────────────────

/** Learning path for a department */
export interface LearningPath {
  entryPoint: string;
  suggestedOrder: string[][];
  prerequisites: Record<string, string[]>;
}

// ─── Dynamic Mapping Layer ────────────────────────────────────────────────────

/** A named virtual grouping of subjects composed from the flat department pool */
export interface VirtualDepartment {
  id: string;
  name: string;
  description: string;
  subjects: string[];
}

/** A named mapping file (default or user-created) */
export interface MappingFile {
  id: string;
  name: string;
  source: 'default' | 'user';
  virtualDepartments: VirtualDepartment[];
}

/** An educational track with prerequisite ordering */
export interface EducationalTrack {
  id: string;
  name: string;
  description: string;
  subjects: string[];
  prerequisites: Record<string, string[]>;
}

/** Returned by MappingLoader.listTracks() */
export interface TrackFile {
  name: string;
  description: string;
  tracks: EducationalTrack[];
}
