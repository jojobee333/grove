# Research Plan — Grove Self-Learning Engine

## Main Research Question

What strategies, techniques, and features would make Grove a significantly more effective self-directed learning engine?

## Sub-Questions (Q1–Q6)

| # | Question | Priority |
|---|---|---|
| Q1 | What does the science say about spaced repetition algorithm variants beyond SM-2 — and which variants are most effective for self-paced learners? | High |
| Q2 | What adaptive sequencing techniques (e.g. prerequisite graphs, difficulty estimation, mastery-gating) have the strongest evidence for improving retention and comprehension? | High |
| Q3 | What does research say about self-directed learning engagement — what keeps learners coming back and reduces dropout in self-paced digital tools? | High |
| Q4 | What metacognition techniques (e.g. self-testing prompts, confidence calibration, error analysis) can be embedded in a learning app without a human instructor? | Medium |
| Q5 | What goal-setting and progress visualisation patterns have the strongest evidence for motivating learners in self-directed contexts? | Medium |
| Q6 | What are the most effective formats for presenting knowledge in a digital self-learning tool — e.g. interleaving, retrieval practice, elaborative interrogation, worked examples? | Medium |

## Source Strategy

- **Web sources:** Search for academic summaries, learning science blogs (e.g. Retrieval Practice, Learning Scientists, Gwern on spaced repetition), and EdTech research reviews
- **Papers:** Focus on peer-reviewed studies on spaced repetition, adaptive learning systems, self-regulated learning, and retrieval practice in digital environments
- **Target volume:** 8–12 active sources across all sub-questions; at minimum 2 sources per Q1–Q3 before analysis begins

## Known Prior Art in Grove

- SM-2 spaced repetition already implemented in `app/modules/sm2.js`
- Offline coding challenges via WASM/Function() executor
- MCQ, short-answer, essay quiz types
- Adaptive sequencer module exists (`app/modules/adaptive-sequencer.js`)

These are NOT research gaps — sources should focus on what is **not yet in Grove** or where existing implementations could be deepened.
