import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const versionControl: RosettaConcept = {
  id: 'code-version-control',
  name: 'Version Control with Git',
  domain: 'coding',
  description: 'Version control records a project\'s history as a sequence of snapshots called commits, so any earlier state can be inspected, compared with the current one, restored or shared. ' +
    'Git, written by Linus Torvalds in 2005 for Linux kernel development, is distributed: every clone holds the full history. ' +
    'Internally Git is a content-addressed object store. ' +
    'A blob holds the bytes of one file version, a tree lists the blobs and subtrees of one directory, and a commit points to a top-level tree, its parent commits, an author and a message; every object is named by a hash of its content (SHA-1 by default). ' +
    'Identical content is therefore stored only once, any change produces a new id, and a commit id fixes the entire history behind it. ' +
    'A branch is a movable pointer to a commit, so parallel lines of work are cheap; a merge joins two lines in a new commit, and where both changed the same lines Git reports a conflict for a person to resolve. ' +
    'Remotes with push and pull share history between clones, and pull requests let teammates review a branch before it is merged. ' +
    'Small commits with clear messages keep history readable and make the change that introduced a bug easy to find, for example with git bisect.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'code-iterative-development',
      description: 'Each development iteration ends in commits, and version control keeps every iteration recoverable so a failed experiment can be rolled back.',
    },
    {
      type: 'cross-reference',
      targetId: 'code-peer-review',
      description: 'Pull requests are the version-control mechanism through which peer code review happens before a branch is merged.',
    },
    {
      type: 'analogy',
      targetId: 'agent-content-addressed-storage',
      description: 'Git names every blob, tree and commit by the hash of its content, the same scheme Grove applies to skill, agent and team records.',
    },
  ],
  // Position: a concrete everyday tool, slightly more involved than iterative development
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.45,
    magnitude: Math.sqrt(0.7 ** 2 + 0.45 ** 2),
    angle: Math.atan2(0.45, 0.7),
  },
};
