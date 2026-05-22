# Grove Course Effectiveness Evaluation

This defines a repeatable process to evaluate Grove courses with the same criteria every time.

The workflow now has two quality layers:
- Structural effectiveness layer (coverage, pacing, retrieval architecture)
- Agentic material-quality layer (lesson meaning, argument quality, explanation accuracy heuristics, example quality, and deep quiz item checks)

## Why this exists

Course quality drifts over time unless it is measured consistently.
This framework gives you:
- A stable score per course
- Comparable baseline reports across all courses
- Clear, prioritized fixes after each run

## Evaluation dimensions

The evaluator produces a 100-point content quality score with five dimensions:

1. Structure and alignment (25 points)
- Lesson file coverage
- Module quiz coverage
- Concept-link coverage in lessons

2. Retrieval design (20 points)
- Cards-per-lesson density
- Lesson card coverage
- SR metadata readiness

3. Assessment quality (20 points)
- Question density per module
- Constructed response ratio (short answer + essay)
- Final assessment presence

4. Transfer readiness (15 points)
- Code challenge coverage by module
- Practical application coverage by module

5. Adaptivity (20 points)
- Concept graph presence
- Learning paths presence
- Adaptive rules presence
- Prerequisite reference validity

## Agentic material-quality workflow

The evaluator runs a multi-agent judgment pass per course:

1. lesson_meaning_agent
- Checks core-idea framing, key-point synthesis, and lesson signal density.

2. argument_quality_agent
- Checks evidence-backed reasoning, citations, limitations handling, and claim traceability.

3. explanation_accuracy_agent
- Uses heuristics to flag unsupported absolute claims and low citation density.

4. example_quality_agent
- Checks concrete examples, code walkthrough depth, and edge-case handling.

5. quiz_item_quality_agent
- Deep-checks MCQ item quality (option set integrity, ambiguity, distractor plausibility, explanation strength).

6. source_grounded_claim_verifier_agent
- Verifies citation-link validity and evidence alignment between lesson prose and cited source artifacts.

7. material_quality_critic
- Combines specialist agent outputs with a bounded reflection pass.

## Calibration profiles

The workflow supports domain-calibrated thresholds via:
- `scripts/evaluation-calibration.json`

This prevents one-size-fits-all scoring across course types.

Calibrated dimensions include:
- citation density targets
- source overlap targets
- valid-source-link ratio targets
- claim-reference coverage targets
- critic weight mix

Profile resolution order:
1. explicit `course_overrides` by slug
2. `keyword_profiles` match on slug/topic
3. `default_profile`

Run with an explicit calibration file:

```sh
node scripts/evaluate-course-effectiveness.mjs --all --calibration scripts/evaluation-calibration.json
```

## Outcome score (optional)

If you provide a learner progress snapshot, the evaluator also computes an outcomes score:
- Lesson completion
- Average quiz score
- Quiz pass rate
- Concept mastery average
- Retention proxy from card reviews and lapses

When outcomes are present:
- Overall effectiveness = 35% content quality + 35% material quality + 30% outcomes

Without outcomes:
- Overall effectiveness = 55% content quality + 45% material quality

## How to run

From the Grove repo root:

```sh
# Single course
npm run evaluate:course -- clean-code-mastery

# Single course with explicit progress export
npm run evaluate:course -- clean-code-mastery --progress ./tmp/clean-code-mastery-progress.json

# All courses
npm run evaluate:courses

# All courses (content-only baseline, skip agentic material judge)
npm run evaluate:courses:content-only

# All courses with per-course progress snapshots
npm run evaluate:courses -- --progress-dir ./reports/progress-snapshots

# Auto-add missing concept tags to quiz questions
npm run tag:quiz-concepts
```

Outputs are written to:
- reports/effectiveness/effectiveness-report.json
- reports/effectiveness/effectiveness-report.md

## Progress snapshot format

The evaluator accepts the same structure Grove stores in localStorage under:
- grove_progress_<slug>

At minimum, include:
- lessons
- quizzes
- conceptMastery
- cards

## Weekly operating cadence

1. Run all-course evaluation and save report snapshot.
2. Review the bottom 3 courses by overall score.
3. Apply only the top 1-2 recommendations per course.
4. Re-run the evaluator after edits.
5. Track score deltas by date in a changelog.

Recommended ordering for each iteration:
1. Run `npm run tag:quiz-concepts`.
2. Run `npm run evaluate:courses`.
3. Fix the lowest 2 agentic sub-scores per low-performing course.
4. Re-run and compare deltas.

This keeps improvements focused and prevents broad, unmeasured rewrites.

## Suggested quality thresholds

- A (90+): strong candidate for active learner use
- B (80-89): production-usable with minor gaps
- C (70-79): acceptable skeleton, needs targeted reinforcement
- D (60-69): weak reliability; fix before relying on it
- F (<60): redesign required
