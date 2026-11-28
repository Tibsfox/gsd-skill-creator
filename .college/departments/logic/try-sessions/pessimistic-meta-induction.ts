/**
 * Pessimistic Meta-Induction try-session (August-2026 arXiv scan).
 *
 * @module departments/logic/try-sessions/pessimistic-meta-induction
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const pessimisticMetaInductionSession: TrySessionDefinition = {
  id: "logic-pessimistic-meta-induction-first-steps",
  title: "Pessimistic Meta-Induction: Grading Induction by Convergence",
  description:
    "A pencil-and-paper pass from the argument's standard form to convergence to the truth: trace enumerative induction on data streams, meet a question that no method settles everywhere, then read what the cited paper claims about meta-induction.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write the pessimistic meta-induction in standard form using three textbook cases: phlogiston chemistry, the caloric theory of heat and the luminiferous ether. Number the premises, put the conclusion last, and label which lines form the historical premise and which move is the inductive step.",
      expectedOutcome:
        "You write something like: (1) Phlogiston, caloric and the ether were each empirically successful in their day. (2) Each was later rejected as false. (3) So currently successful theories will probably be rejected as false too. Lines 1 and 2 are the historical premise; the move from 2 to 3 is the inductive step. You note that the argument is not deductively valid: 3 past cases cannot guarantee a claim about present theories.",
      hint: "An inductive step projects a pattern from observed cases onto unobserved ones. Ask which lines speak only about the past and which line speaks about theories whose fate has not yet been observed.",
      conceptsExplored: ["logic-pessimistic-meta-induction","log-argument-structure","log-validity-soundness"],
    },
    {
      instruction:
        "Make ordinary induction precise. Data arrive as an endless stream of bits, 1 for a black raven and 0 for a non-black one, and the question is whether all ravens are black. Method E answers YES while no 0 has appeared and NO from the first 0 onward. Trace E on the stream 1,1,1,0,1,1 and count its changes of mind.",
      expectedOutcome:
        "E outputs YES, YES, YES, NO, NO, NO. It changes its mind exactly once, at observation 4, and from then on it gives the true answer NO however the stream continues, because a single non-black raven settles the question.",
      hint: "A method is a rule from the finite data seen so far to an answer. Apply the rule to the prefixes 1; then 1,1; then 1,1,1; then 1,1,1,0; and so on, one at a time.",
      conceptsExplored: ["logic-pessimistic-meta-induction","log-inductive-reasoning"],
    },
    {
      instruction:
        "Show that E converges to the truth in every possible world, where a world is a whole infinite stream. Split the worlds into two cases, all 1s and at least one 0, and say when E's answer becomes correct and stays correct. As a check: of the 16 possible four-bit openings of a stream, on how many is E still answering YES?",
      expectedOutcome:
        "If the stream is all 1s the truth is YES and E answers YES at every stage, with 0 changes of mind. If the first 0 arrives at position n the truth is NO and E answers NO from stage n onward, after at most 1 change of mind. No stream falls outside these two cases, so E converges everywhere. Of the 16 four-bit openings E answers YES on exactly 1 (1,1,1,1) and NO on the other 15. In the all-1s world E is right forever but never receives a signal that it has converged.",
      hint: "Convergence means there is some stage after which the answer is true and never changes again. It does not require the method to know that the stage has been reached.",
      conceptsExplored: ["logic-pessimistic-meta-induction","log-inductive-reasoning"],
    },
    {
      instruction:
        "Keep the same data but ask a harder question: does 0 occur only finitely often (FINITE) or infinitely often (INFINITE)? Try method F: answer FINITE when the latest observation is 1 and INFINITE when it is 0. Trace F on 0,0,1,1,1,1 continued with 1s forever, then on the alternating stream 1,0,1,0,1,0,1,0 continued in the same pattern.",
      expectedOutcome:
        "On the first stream F outputs INFINITE, INFINITE, FINITE, FINITE, FINITE, FINITE and then stays on FINITE, which is true: 1 change of mind, at observation 3, and convergence. On the alternating stream F outputs FINITE, INFINITE, FINITE, INFINITE, FINITE, INFINITE, FINITE, INFINITE: 7 changes of mind in 8 observations, with no end to them. The truth there is INFINITE, but F never settles on it. F converges in some worlds and not in others.",
      hint: "Decide the true answer for each whole stream first (the first has two 0s in total, the second has a 0 at every even position), then compare it with where F's answers end up.",
      conceptsExplored: ["logic-pessimistic-meta-induction","log-inductive-reasoning"],
    },
    {
      instruction:
        "Show that the failure in the previous step is not F's fault: no method converges everywhere on the FINITE/INFINITE question. Play a demon against an arbitrary method M: feed 1s until M answers FINITE, then feed 0s (at least one) until M answers INFINITE, and repeat. Work out what happens if M always eventually switches, and what happens if in some phase it never switches.",
      expectedOutcome:
        "If M always switches, the demon's stream contains infinitely many 0s, so the truth is INFINITE, yet M answers FINITE infinitely often and does not converge. If M never answers FINITE during some phase of 1s, the stream has finitely many 0s, the truth is FINITE, and M never settles on it. If M never answers INFINITE during some phase of 0s, the stream has infinitely many 0s and M never settles on INFINITE. In all 3 cases M fails in some world, so everywhere convergence is unachievable for this question, unlike the raven question. Convergence grades problems as well as methods.",
      hint: "The demon needs no knowledge of how M works; it only watches M's current answer and feeds the data that make that answer look wrong. Check each of the three cases separately.",
      conceptsExplored: ["logic-pessimistic-meta-induction","log-inductive-reasoning"],
    },
    {
      instruction:
        "Return to the meta-induction. Its data are not ravens but the fates of past theories: with the cases from the first step the record reads 1,1,1 (three theories, each later rejected), and the meta-inductive rule projects a 1 onto present theories. Using the convergence standard, state what Hanti Lin's paper (arXiv 2608.17213) claims about enumerative induction, about meta-induction and about every method in the meta-induction's problem context, and say which part of the argument this attacks.",
      expectedOutcome:
        "You state the three claims: ordinary enumerative induction can achieve everywhere convergence; meta-induction fails even to achieve almost everywhere convergence; and in the problem context where meta-induction arises no inference method whatsoever achieves almost everywhere convergence. You conclude that the paper undermines the inductive step, not the historical premise: a realist can grant the record 1,1,1 and still deny that projecting it is a reliable inference, because two inductions with the same surface form receive very different convergence grades.",
      hint: "The abstract gives the verdicts, not the proofs. Do not assume the FINITE/INFINITE question is the paper's model of the meta-induction's problem context; it only showed that convergence grades can differ between problems.",
      conceptsExplored: ["logic-pessimistic-meta-induction","log-inductive-reasoning","log-scientific-reasoning","log-argument-structure"],
    },
  ],
};
