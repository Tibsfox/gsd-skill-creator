/**
 * a09-dashboard-3: dashboard panels must HTML-escape untrusted text.
 *
 * Spec: the repo's own contract for the same page (commit-feed.test.ts,
 * "escapes HTML in commit subject") is that git-derived and file-derived
 * strings are escaped before they reach dashboard/index.html. Commit subjects
 * (activity feed), staging-queue entries parsed from JSON, topology labels from
 * skill/agent frontmatter and budget skill names are all untrusted text.
 * A payload such as <script>x</script> must never appear as a raw tag.
 */

import { describe, it, expect } from 'vitest';
import { renderActivityFeed, type FeedEntry } from './activity-feed.js';
import { renderStagingQueuePanel } from './staging-queue-panel.js';
import type { QueueEntry } from '../staging/queue/types.js';
import { renderTopologyPanel, type TopologyNode } from './topology-renderer.js';
import { renderBudgetGauge } from './budget-gauge.js';

const PAYLOAD = '<script>x</script>';
const IMG_PAYLOAD = '<img src=x onerror=alert(1)>';
const ATTR_PAYLOAD = '"><script>x</script>';

function expectNoRawTags(html: string): void {
  expect(html).not.toContain('<script>x</script>');
  expect(html).not.toContain('<img src=x');
}

function feedEntry(overrides: Partial<FeedEntry> = {}): FeedEntry {
  return {
    entityType: 'plan',
    domain: 'frontend',
    identifier: 'P-1',
    description: 'ordinary commit',
    occurredAt: '2026-02-14T10:00:00Z',
    ...overrides,
  };
}

function queueEntry(overrides: Partial<QueueEntry> = {}): QueueEntry {
  return {
    id: 'q-20260101-001',
    filename: 'alpha.md',
    state: 'uploaded',
    milestoneName: 'Alpha',
    domain: 'core',
    tags: ['tag-a'],
    resourceManifestPath: 'ready/alpha.manifest.json',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

function topologyNode(overrides: Partial<TopologyNode> = {}): TopologyNode {
  return {
    id: 'node-1',
    label: 'Node',
    type: 'skill',
    domain: 'backend',
    active: false,
    x: 0.5,
    y: 0.5,
    ...overrides,
  };
}

describe('activity feed escaping (a09-dashboard-3)', () => {
  it('escapes HTML in the description (commit subject)', () => {
    const html = renderActivityFeed([feedEntry({ description: `fix: ${IMG_PAYLOAD}` })]);
    expectNoRawTags(html);
    expect(html).toContain('&lt;img');
  });

  it('escapes a script tag in the description', () => {
    const html = renderActivityFeed([feedEntry({ description: PAYLOAD })]);
    expectNoRawTags(html);
    expect(html).toContain('&lt;script&gt;');
  });

  it('escapes HTML in the identifier', () => {
    const html = renderActivityFeed([feedEntry({ identifier: PAYLOAD })]);
    expectNoRawTags(html);
  });
});

describe('staging queue panel escaping (a09-dashboard-3)', () => {
  it('escapes HTML in milestoneName', () => {
    const html = renderStagingQueuePanel({
      entries: [queueEntry({ milestoneName: PAYLOAD })],
      dependencies: [],
    });
    expectNoRawTags(html);
    expect(html).toContain('&lt;script&gt;');
  });

  it('escapes HTML in domain', () => {
    const html = renderStagingQueuePanel({
      entries: [queueEntry({ domain: IMG_PAYLOAD })],
      dependencies: [],
    });
    expectNoRawTags(html);
  });

  it('escapes HTML in tags', () => {
    const html = renderStagingQueuePanel({
      entries: [queueEntry({ tags: [PAYLOAD] })],
      dependencies: [],
    });
    expectNoRawTags(html);
  });
});

describe('topology renderer escaping (a09-dashboard-3)', () => {
  it('escapes HTML in node labels', () => {
    const html = renderTopologyPanel({
      nodes: [topologyNode({ label: PAYLOAD })],
      edges: [],
      viewBox: { width: 800, height: 600 },
    });
    expectNoRawTags(html);
    expect(html).toContain('&lt;script&gt;');
  });
});

describe('budget gauge escaping (a09-dashboard-3)', () => {
  it('escapes HTML in deferred skill names', () => {
    const html = renderBudgetGauge({
      segments: [],
      totalUsed: 10,
      label: 'Token Budget',
      deferredSkills: [PAYLOAD],
    });
    expectNoRawTags(html);
  });

  it('does not let a segment name break out of its attribute', () => {
    const html = renderBudgetGauge({
      segments: [{ domain: ATTR_PAYLOAD, percentage: 10, color: 'var(--text-muted)' }],
      totalUsed: 10,
      label: 'Token Budget',
    });
    expectNoRawTags(html);
  });
});
