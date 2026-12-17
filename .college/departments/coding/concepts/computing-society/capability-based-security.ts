import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const capabilityBasedSecurity: RosettaConcept = {
  id: 'code-capability-based-security',
  name: 'Capability-Based Security',
  domain: 'coding',
  description: 'Access control decides which subjects (users, processes, programs) may perform which operations on which objects (files, devices, services). ' +
    'Lampson\'s access matrix records these rights: stored by column it becomes an access-control list (ACL) on each object, and stored by row it becomes each subject\'s list of capabilities. ' +
    'A capability is an unforgeable token or reference that both names an object and carries rights over it, so holding the capability is the permission, and a program has no authority except the capabilities it has been handed or has created. ' +
    'Authority therefore flows only along explicit grants: a capability can be delegated to another program, attenuated (passed on with fewer rights, such as read-only), and revoked, usually through an indirection the grantor keeps control of. ' +
    'This makes the principle of least privilege (Saltzer and Schroeder, 1975) practical, because each component receives exactly the rights its task needs. ' +
    'It also prevents the confused-deputy problem described by Norm Hardy (1988), in which a privileged program, such as a compiler allowed to write a billing file, is tricked into using its own authority on a file name supplied by a caller; a caller that must pass a capability instead of a name cannot confuse the deputy. ' +
    'Familiar examples are Unix file descriptors, object-capability languages and scoped, expiring API tokens.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'code-cybersecurity-basics',
      description: 'Capabilities are one concrete mechanism for the confidentiality, integrity and defense-in-depth goals introduced in cybersecurity basics.',
    },
    {
      type: 'dependency',
      targetId: 'tech-cybersecurity-basics',
      description: 'Builds on the split between authentication and authorization: a capability system authorizes by what a program holds rather than by who it is.',
    },
    {
      type: 'cross-reference',
      targetId: 'agent-skill-privilege-boundary',
      description: 'A skill\'s declared privilege boundary applies capability thinking to agents: a skill should hold only the tools and paths its task needs.',
    },
  ],
  // Position: an abstract access-control model one step beyond security basics
  complexPlanePosition: {
    real: 0.4,
    imaginary: 0.75,
    magnitude: Math.sqrt(0.4 ** 2 + 0.75 ** 2),
    angle: Math.atan2(0.75, 0.4),
  },
};
