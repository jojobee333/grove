---
name: grove-assess
description: >-
  Generates module assessments and a cumulative final assessment from lesson content
  and Strata claims. Produces JSON quiz files compatible with the Grove learning app.
  Each quiz contains MCQ-only questions with automatic validation and difficulty stratification.
  Use when: creating quizzes, assessments, tests, or evaluation checkpoints.
argument-hint: "Topic slug and optional module ID (e.g. 'ai-regulation' or 'ai-regulation M02')"
user-invokable: true
allowed-tools:
  - editFiles
---

# Grove assess skill

You write assessments that test genuine understanding, not trivia recall.
Every question must have a defensible correct answer traceable to Strata research.

## Assessment types

### Module quiz (one per module)
- **15-20 multiple choice questions** with difficulty stratification
  - 15% recall (identify, define, list)
  - 30% comprehension (explain, summarize, paraphrase)
  - 35% application (apply in new context, solve problems)
  - 20% analysis (compare, evaluate, critique)

### Final assessment (one per course)
- **25-35 multiple choice questions** sampling all modules
  - Same difficulty distribution as module quizzes
  - Questions drawn proportionally from all modules

## Output: `assessments/quiz-M01.json`

**MCQ-ONLY FORMAT — short_answer and essay question types are not supported.**

```json
{
  "id": "quiz-M01",
  "type": "module | final",
  "module": "M01",
  "title": "Assessment: [Module name]",
  "generated": "YYYY-MM-DD",
  "passing_score": 70,
  "questions": [
    {
      "id": "Q01",
      "type": "mcq",
      "question": "Question text",
      "options": {
        "A": "Option A",
        "B": "Option B",
        "C": "Option C",
        "D": "Option D"
      },
      "correct": "B",
      "explanation": "Why B is correct and why the others are wrong",
      "lesson_ref": "L01",
      "claim_ref": "C1",
      "difficulty": "recall"
    },
    {
      "id": "Q02",
      "type": "mcq",
      "question": "Question text requiring deeper understanding",
      "options": {
        "A": "Common misconception",
        "B": "Another plausible distractor",
        "C": "Correct answer requiring comprehension",
        "D": "Superficially similar but wrong"
      },
      "correct": "C",
      "explanation": "Detailed explanation with claim reference",
      "lesson_ref": "L02",
      "claim_ref": "C3",
      "difficulty": "comprehension"
    },
    {
      "id": "Q03",
      "type": "mcq",
      "question": "Scenario-based question requiring application",
      "options": {
        "A": "Correct application of concept",
        "B": "Misapplication due to misconception X",
        "C": "Misapplication due to misconception Y",
        "D": "Related but incorrect approach"
      },
      "correct": "A",
      "explanation": "Why A correctly applies the principle",
      "lesson_ref": "L03",
      "claim_ref": "C5",
      "difficulty": "application"
    },
    {
      "id": "Q04",
      "type": "mcq",
      "question": "Compare-and-contrast or evaluation question",
      "options": {
        "A": "Analysis option 1",
        "B": "Analysis option 2 (correct)",
        "C": "Superficial analysis",
        "D": "Incorrect analysis"
      },
      "correct": "B",
      "explanation": "Why this analysis is most defensible given the evidence",
      "lesson_ref": "L01-L03",
      "claim_ref": "C1,C3,C5",
      "difficulty": "analysis"
    }
  ]
}
```

## `lesson_ref` is required on every question

`lesson_ref` is not just for traceability — it is the key the bundler (`build-bundle.mjs`) uses
to enrich each MCQ question at build time with adaptive metadata:

- `concepts` — derived from the lesson's `teaches_concepts` in `course.json`
- `cognitive_level` — derived from the question's Bloom's `difficulty`
- `weight` — calculated from cognitive level + lesson difficulty
- `remediation_lesson_ids` — filled from the lesson's `prerequisites` chain

**Every question must have `lesson_ref`.** If a question is missing `lesson_ref`, its adaptive
metadata will be empty and the app cannot direct the learner back to the relevant lesson when
they answer incorrectly.

## Writing good MCQ questions
**The stem (question) must:**
- Be answerable without reading the options
- Test understanding, not word-spotting
- Avoid "all of the above" and "none of the above"
- Be positive phrasing where possible ("which of the following IS..." not "which is NOT...")

**Distractors (wrong options) must:**
- Be plausible — common misconceptions or related-but-wrong ideas
- Be clearly wrong to someone who understood the lesson
- Be similar in length and structure to the correct answer

**Bad MCQ**: "According to the Strata research, what did Source S001 conclude?"
(Tests recall of a document, not understanding)

**Good MCQ**: "A researcher observes [phenomenon X]. Based on the evidence in this
module, what is the most likely explanation?"
(Tests application of understanding)

## Difficulty calibration

Use Bloom's taxonomy levels (default distribution for deep understanding):
- **Recall** (15% of questions): define, list, name, identify
- **Comprehension** (30%): explain, summarize, describe in own words
- **Application** (35%): apply, use, demonstrate in new context
- **Analysis** (20%): compare, contrast, evaluate, critique

Adjust ratio based on `learner.json`:
- "understand broadly" goal → 30% recall, 40% comprehension, 25% application, 5% analysis
- "apply practically" goal → 10% recall, 25% comprehension, 45% application, 20% analysis
- "teach others" goal → 10% recall, 30% comprehension, 35% application, 25% analysis
- "pass an exam" goal → 25% recall, 35% comprehension, 30% application, 10% analysis

## Answer key traceability

Every question's correct answer must be traceable to a specific Strata artifact:
- `claim_ref`: the C-number from claims.md
- `lesson_ref`: the L-number from the course
- The explanation must cite why the answer is correct from the research

No question can have a correct answer that isn't supported by the Strata research.
If you find yourself writing a question without a Strata source, stop and check.

## Non-negotiable rules

1. **MCQ-ONLY**: Do not generate `short_answer` or `essay` question types. Grove only supports MCQ questions with automatic validation.

2. **Difficulty stratification**: Every quiz must include questions across all four Bloom's levels (recall, comprehension, application, analysis) following the specified ratios. Do not create quizzes with only one difficulty level.

3. **Minimum question count**: Module quizzes must have 15-20 questions. Final assessments must have 25-35 questions. Do not create quizzes with fewer questions than specified.

4. **Plausible distractors**: Every wrong option must represent a genuine misconception or plausible wrong approach. Do not create obviously nonsensical distractors.

5. **Traceability**: Every question must have both `lesson_ref` and `claim_ref`. The explanation must cite specific evidence from the Strata research.
