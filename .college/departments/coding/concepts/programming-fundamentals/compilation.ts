import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const compilation: RosettaConcept = {
  id: 'code-compilation',
  name: 'Compilation and Interpretation',
  domain: 'coding',
  description: 'A processor executes only machine code in its own instruction set, so a program in a high-level language must be translated before it runs. ' +
    'A compiler translates the whole program ahead of time in phases. ' +
    'The lexer groups characters into tokens; the parser checks the tokens against the language\'s grammar and builds a syntax tree, reporting syntax errors; semantic analysis resolves names and checks types, so a statically typed language rejects type errors before the program ever runs. ' +
    'The front end then lowers the tree into an intermediate representation (IR), a simple machine-independent form on which optimisations such as constant folding, dead-code elimination and inlining are performed. ' +
    'The back end selects instructions and allocates registers for a target such as x86-64 or ARM. ' +
    'Separating front ends from back ends through a shared IR means that m languages and n targets need m + n components instead of m times n separate compilers; GCC and LLVM are organised this way. ' +
    'An interpreter instead executes the program directly, statement by statement, which starts quickly and eases experimentation but usually runs more slowly. ' +
    'Many languages combine the two: Java and Python compile source to bytecode for a virtual machine, and just-in-time compilers translate frequently executed code into machine code while the program runs.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'code-syntax-style',
      description: 'The parser enforces the language\'s syntax rules, which is why syntax errors are reported before a program can run at all.',
    },
    {
      type: 'dependency',
      targetId: 'tech-computer-architecture',
      description: 'Code generation targets a concrete instruction set such as x86 or ARM, whose instructions the CPU runs in its fetch-decode-execute cycle.',
    },
    {
      type: 'analogy',
      targetId: 'agent-skill-ir-compilation',
      description: 'Skill IR compilation reuses the front-end, IR and back-end split: one typed source rendered for many frameworks, so m by n adaptations become m plus n.',
    },
  ],
  // Position: concrete toolchain knowledge at the upper edge of the fundamentals wing
  complexPlanePosition: {
    real: 0.75,
    imaginary: 0.2,
    magnitude: Math.sqrt(0.75 ** 2 + 0.2 ** 2),
    angle: Math.atan2(0.2, 0.75),
  },
};
