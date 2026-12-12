/**
 * Critical Task Duration Retention try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/critical-task-duration-retention
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const criticalTaskDurationRetentionSession: TrySessionDefinition = {
  id: "adaptive-systems-critical-task-duration-retention-first-steps",
  title: "Critical Task Duration: When Remembering Starts to Cost",
  description:
    "Compare a warm-started and a fresh learner on toy error sequences to find the task length at which inherited bias outweighs the warm start, then see why a window over recent tasks can beat both keeping everything and keeping nothing. All numbers are this session's toy; the closed-form threshold and the benchmark results are the cited paper's (arXiv 2607.05609).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A fresh learner, started from scratch on a new task, makes per-step error 8, 4, 2, 1, ... (halving each step). A retaining learner, warm-started from its history, has settled on a compromise between old and new tasks and makes error 1 at every step: this constant is its stationary bias. Compute both learners' average error over tasks lasting T = 1, 2, 4 and 8 steps.",
      expectedOutcome:
        "The fresh learner averages 8, 6, 3.75 and 1.9921875 (about 1.99); the retaining learner averages 1 every time. For all four durations the warm start wins.",
      hint: "Average over a task means total error over its T steps divided by T.",
      conceptsExplored: ["adaptive-systems-critical-task-duration-retention"],
    },
    {
      instruction:
        "Work with total error instead. Over T steps the fresh learner's total is 16(1 - 2^-T), which never exceeds 16, and the retaining learner's total is T. Find the shortest duration at which the fresh learner's average error is lower.",
      expectedOutcome:
        "At T = 15 the fresh average is about 1.067, still worse; at T = 16 it is about 0.99998, just under 1. The toy's critical task duration is 16 steps, close to the fresh learner's total transient error (16) divided by the stationary bias (1).",
      hint: "The transient total saturates while the bias total grows without limit, so the bias must win eventually.",
      conceptsExplored: ["adaptive-systems-critical-task-duration-retention"],
    },
    {
      instruction:
        "Vary the bias. Repeat the search with a stationary bias of 2 per step, then of 0.5 per step.",
      expectedOutcome:
        "With bias 2 the fresh learner first wins at T = 8 (average about 1.992 against 2; at T = 7 it is about 2.268). With bias 0.5 it first wins at T = 32. In this toy, doubling the inherited bias halves the critical duration and halving the bias doubles it.",
      hint: "Solve b T = 16(1 - 2^-T) approximately as T = 16/b, then check the neighbouring integers.",
      conceptsExplored: ["adaptive-systems-critical-task-duration-retention"],
    },
    {
      instruction:
        "Set the bias to 0, so that retained knowledge does not conflict with the new task. Is there still a critical duration? Contrast the answer with drift-plus-penalty continual learning, which holds average forgetting under a fixed bound.",
      expectedOutcome:
        "No: the retaining learner's error stays 0 while the fresh learner's is positive at every step, so history never hurts. A critical duration exists only when retention leaves a positive stationary bias, the condition under which the paper's closed-form threshold applies. A fixed forgetting bound keeps retention as the goal whatever the task lengths, while this toy shows the best amount of retention depends on them.",
      hint: "Retention costs nothing when nothing retained conflicts with the present task.",
      conceptsExplored: ["adaptive-systems-critical-task-duration-retention","adaptive-systems-drift-plus-penalty-continual-learning"],
    },
    {
      instruction:
        "Now try a window. Task k has optimum k (in units of the drift per task). A learner that pools the last W tasks estimates the mean of their optima, so its bias on the current task is (W - 1)/2; model what a short window loses as an estimation error 4/W that shrinks as more tasks are pooled. Compute the toy error (W - 1)^2/4 + 4/W for W = 1, 2, 3 and 4, and for W = 10, joint learning over all ten tasks seen so far.",
      expectedOutcome:
        "W = 1 (independent learning) gives 4; W = 2 gives 2.25; W = 3 about 2.33; W = 4 gives 3.25; W = 10 gives 20.65. The best window, W = 2, beats both independent learning and joint learning over everything, because it trades the bias of conflicting old tasks against the cost of too little history.",
      hint: "The mean of the optima k - W + 1, ..., k is k - (W - 1)/2.",
      conceptsExplored: ["adaptive-systems-critical-task-duration-retention"],
    },
    {
      instruction:
        "Connect to the paper. Describe how a learner holding an explicit, updated model of how tasks change (drift per task, typical duration) would choose between keeping and discarding history.",
      expectedOutcome:
        "It would set its retention, here the warm-or-fresh choice or the window W, from predicted future tasks rather than keeping everything by default. The paper calls this Predictive Continual Learning, shows that Joint-Task Learning is only one instance of a broader family of objectives, and reports that a Window algorithm interpolating between Joint-Task and Independent-Task Learning outperforms both under controlled distributional drift (arXiv 2607.05609).",
      hint: "The predicted drift sets the bias term and the predicted duration sets how long the transient matters.",
      conceptsExplored: ["adaptive-systems-critical-task-duration-retention"],
    },
  ],
};
