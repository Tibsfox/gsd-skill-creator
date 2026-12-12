/**
 * Simplicial Models Distributed Knowledge try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/logic/try-sessions/simplicial-models-distributed-knowledge
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const simplicialModelsDistributedKnowledgeSession: TrySessionDefinition = {
  id: "logic-simplicial-models-distributed-knowledge-first-steps",
  title: "Knowledge as a Shape: Views, Worlds and Pooled Knowledge",
  description:
    "Draw the simplicial model for two and then three agents with binary inputs, read individual and distributed knowledge off shared vertices, and see how one message changes the shape of the complex. The session ends with a small impossibility argument and the logical obstructions of the cited paper.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Agents a and b each hold a private input bit. Draw one vertex per (agent, bit) pair: a0, a1, b0, b1. A world is a pair of inputs (x, y), drawn as the edge joining ax and by. Count vertices and edges and name the shape.",
      expectedOutcome:
        "There are 4 vertices and 4 edges: (0,0) joins a0-b0, (0,1) joins a0-b1, (1,0) joins a1-b0, (1,1) joins a1-b1. The edges form a single cycle of length 4. Each vertex lies on exactly 2 edges.",
      hint: "No edge joins two vertices of the same agent, since a world contains one view per agent.",
      conceptsExplored: ["logic-simplicial-models-distributed-knowledge"],
    },
    {
      instruction:
        "An agent knows a formula at a world when it holds in every world containing the agent's vertex. At world (0,0), decide whether a knows 'b's input is 0', and whether a and b each know 'some input is 0'.",
      expectedOutcome:
        "Vertex a0 lies in worlds (0,0) and (0,1); b's input is 1 in the second, so a does not know b's input is 0. 'Some input is 0' holds in both worlds of a0, and in both worlds of b0, namely (0,0) and (1,0), so each agent knows it.",
      hint: "List the 2 worlds through the agent's vertex and test the formula in both.",
      conceptsExplored: ["logic-simplicial-models-distributed-knowledge","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Still at (0,0): does a know that b knows 'some input is 0'? Then explain why no formula that is false somewhere can be common knowledge anywhere in this model.",
      expectedOutcome:
        "No. World (0,1) contains a0; there b's vertex is b1, which also lies in (1,1), where no input is 0, so b does not know the formula at (0,1) and a does not know that b knows it. Everyone knows the formula at (0,0) but it is not common knowledge. In general, the 4-cycle is connected, so chains of shared vertices lead from any world to every world, and only formulas true in all 4 worlds are common knowledge.",
      hint: "Common knowledge at a world needs the formula at every world reachable through any sequence of shared vertices.",
      conceptsExplored: ["logic-simplicial-models-distributed-knowledge","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "A group has distributed knowledge of a formula when it holds in every world containing all of the group's vertices. At (0,0), check whether the group {a, b} has distributed knowledge of 'the two inputs are equal', and whether either agent knows it alone.",
      expectedOutcome:
        "The only world containing both a0 and b0 is (0,0), where the inputs are equal, so the group has distributed knowledge of it. Agent a alone does not know it, since (0,1) contains a0 and has unequal inputs; b alone does not either, because of (1,0). Pooling views yields knowledge neither member has.",
      hint: "Two vertices of an edge pin down that edge.",
      conceptsExplored: ["logic-simplicial-models-distributed-knowledge"],
    },
    {
      instruction:
        "Add a third agent c with an input bit. Worlds are now triangles {ax, by, cz}. Count vertices, edges and triangles, compute vertices minus edges plus triangles, and name the surface. Then at world (0,0,0) decide whether the group {a, b} has distributed knowledge of 'c's input is 0'.",
      expectedOutcome:
        "There are 6 vertices, 12 edges (3 pairs of agents times 4 bit combinations) and 8 triangles; 6 - 12 + 8 = 2, and the complex is the surface of an octahedron, a sphere. The edge a0-b0 lies in 2 triangles, (0,0,0) and (0,0,1), so the group {a, b} does not have distributed knowledge that c's input is 0. What a group cannot distinguish is seen as a shared face, here an edge, not as a binary relation.",
      hint: "Each triangle has 3 edges and each edge is shared by 2 triangles: 8 x 3 / 2.",
      conceptsExplored: ["logic-simplicial-models-distributed-knowledge","math-trickle-down-spectral-gap"],
    },
    {
      instruction:
        "Return to two agents. First, with no communication, suppose each agent must output a bit depending only on its view, both outputs must agree in every world, and the output must be 0 in world (0,0) and 1 in world (1,1). Follow the path (0,0), (0,1), (1,1) to show this is impossible. Second, let a send its bit to b, so b's view becomes (own bit, a's bit); redraw the complex and count vertices, edges and connected components.",
      expectedOutcome:
        "First: a0 must output 0 because of (0,0); agreement in (0,1) forces b1 to output 0; but b1 lies in (1,1), where the output must be 1. The specification needs the agents to know a common value that they cannot know. Second: a has 2 vertices and b has 4, giving 6 vertices and 4 edges; each b vertex lies in 1 world, and the complex splits into 2 components, one per value of a's bit. Now a's bit is common knowledge and both can output it.",
      hint: "After the message, the edges through a0 go to b's views (0,0) and (1,0), and the edges through a1 go to (0,1) and (1,1).",
      conceptsExplored: ["logic-simplicial-models-distributed-knowledge","adaptive-systems-multi-hop-relay-resilient-consensus"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2602.06945). Using only its abstract, state which task it relates to distributed knowledge, which models of communication it describes, and what it presents when the task is not solvable.",
      expectedOutcome:
        "The paper illustrates how distributed knowledge is related to majority consensus, which it describes as a task weaker than consensus, whereas common knowledge has been shown to be related to consensus. It describes three models of communication: some well-known (immediate snapshot) and others less studied (related to broadcast and test-and-set). When majority consensus is solvable it describes the distributed knowledge used to solve it; when it is not, it presents a logical obstruction, a formula that should always be known according to the task specification, but which the players cannot know.",
      hint: "Step 6 was an obstruction of the same form for a simpler task and a toy message model; it is this session's illustration and is not taken from the paper.",
      conceptsExplored: ["logic-simplicial-models-distributed-knowledge","logic-local-verification-cohomological-obstruction"],
    },
  ],
};
