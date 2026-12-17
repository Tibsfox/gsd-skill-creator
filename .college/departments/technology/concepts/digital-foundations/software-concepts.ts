import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const softwareConcepts: RosettaConcept = {
  id: 'tech-software-concepts',
  name: 'Software Concepts',
  domain: 'technology',
  description:
    'Software is the instructions and data that tell hardware what to do; changing the software changes what the same machine does. ' +
    'This rests on the stored-program idea: instructions are kept in memory like data, so a computer can be reprogrammed without rewiring. ' +
    'An algorithm is a finite, unambiguous sequence of steps that solves a problem, such as sorting a list or Euclid\'s method for the greatest common divisor; a program is an algorithm written in a programming language. ' +
    'Programmers write in high-level languages such as Python or C, which a compiler translates into machine code ahead of time or an interpreter carries out statement by statement; the processor itself runs only machine code from its instruction set. ' +
    'Software comes in layers: firmware starts the hardware, the operating system manages processes, memory, files and devices and offers services to programs, and application software carries out the user\'s tasks. ' +
    'Applications ask the operating system for hardware access instead of driving devices themselves. ' +
    'Software does not wear out, but it has bugs, needs testing and updates, and is licensed as proprietary or open-source.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'tech-computer-architecture',
      description: 'Programs run as machine instructions fetched and executed by the CPU, so software sits on top of the hardware architecture.',
    },
    {
      type: 'cross-reference',
      targetId: 'diglit-operating-systems',
      description: 'The operating system, the middle software layer, is covered there in detail: process and memory management, file systems and drivers.',
    },
    {
      type: 'cross-reference',
      targetId: 'code-compilation',
      description: 'Compilation is the step that translates a high-level program into the machine code the processor runs.',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-algorithmic-thinking',
      description: 'Algorithms are the core of every program; algorithmic thinking is the skill of writing precise step-by-step procedures.',
    },
  ],
  // Position: the software layer that sits just above computer architecture
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.45,
    magnitude: Math.sqrt(0.6 ** 2 + 0.45 ** 2),
    angle: Math.atan2(0.45, 0.6),
  },
};
