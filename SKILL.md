---
name: grove
description: >-
  Grove turns Strata research artifacts into a complete learning curriculum:
  a structured course outline, lesson content, a flashcard deck, and assessments.
  Use when: converting research into a course, building lessons from a Strata project,
  creating a learning plan, making flashcards from research, or any prompt containing
  "make a course", "create lessons", "learning plan", "study this", "teach me",
  "flashcards for", "quiz me on", "curriculum", or "grove". The single entry point
  for all Grove curriculum generation.
argument-hint: "Strata topic slug to convert (e.g. 'ai-regulation') or 'resume' to continue"
user-invokable: true
allowed-tools:
  - editFiles
  - search
---

# Grove — Curriculum generation from Strata

Grove reads Strata research artifacts and produces a complete, structured
curriculum that can be studied with or without an LLM.

```
/grove [topic-slug]

  Strata artifacts  →  course map  →  lessons  →  flashcards  →  assessments
  (your research)      (outline)      (content)    (recall)       (testing)
```

For an existing course quiz refresh in Codex, follow
`.agents/skills/grove-regenerate/SKILL.md` directly. It uses the Step 6a
rubric and rebuilds only selected quizzes. Skip full course creation.

## Step 1 — Validate Strata input

Look for the Strata project at `research/[topic-slug]/`.

Required files (all must exist and be non-empty):
- `03-synthesis/claims.md` — the conclusions to teach
- `03-synthesis/narrative.md` — the explanatory prose
- `02-analysis/themes.md` — the module structure
- `state.json` — phase must be `complete`

If any are missing or incomplete: tell the user which files need to be finished
in Strata first. Do not proceed with incomplete research.

Check for an existing Grove project at `curriculum/[topic-slug]/state.json`:
- **Found, complete** → show summary, ask if they want to regenerate anything
- **Found, in-progress** → resume from last completed step
- **Not found** → new project, proceed to Step 2

## Step 2 — Ask learner profile questions

Before generating anything, ask these questions together:

**Core questions (all modes):**

1. **Goal**: What do you want to be able to do after completing this course?
   (understand broadly / apply practically / teach others / pass an exam)

2. **Background**: How familiar are you with this topic already?
   (complete beginner / some exposure / intermediate / deep expert in adjacent area)

3. **Time**: How much time can you commit per session?
   (15 min / 30 min / 1 hour / flexible)

4. **Course mode**: Is this for self-paced personal study or for a formal academic course?
   (self-paced / academic)

**If `academic` is selected, ask these additional questions:**

5. **Course level**: What level is this course?
   (100-level introductory / 200-level foundational / 300-level intermediate / 400-level advanced / graduate)

6. **Credit hours**: How many credit hours does this course carry?
   (1 / 2 / 3 / 4 / other)

7. **Term length**: How many weeks is the term?
   (8 weeks / 15 weeks / 16 weeks / other)

Store all answers in `curriculum/[topic-slug]/learner.json`:

```json
{
  "goal": "apply practically",
  "background": "intermediate",
  "session_time_min": 60,
  "course_mode": "self-paced",
  "course_level": null,
  "credit_hours": null,
  "term_weeks": null
}
```

For academic mode, `course_mode` is `"academic"` and `course_level`, `credit_hours`, `term_weeks` are populated. These drive:
- Lesson depth and length (academic: 2,000–4,000 words; self-paced: 600–2,500 words)
- Flashcard density
- Assessment difficulty and format (academic: MCQ + reflections + synthesis essay)
- Week-by-week semester schedule (academic only)
- Syllabus generation (academic only)
- Pacing in the learning plan

## Step 3 — Generate course map (invoke /grove-map)

Load `.github/skills/grove-map/SKILL.md` and follow its instructions.

This produces `curriculum/[topic-slug]/course.json` — the master outline.

**If `course_mode === "academic"`**: grove-map will produce a week-by-week schedule and
Bloom's Revised Taxonomy objectives. The module list will show week ranges.

Tell the user: "Course map created — N modules, N lessons. Review before continuing?"
Show the module list (with week ranges if academic) and wait for confirmation.

## Step 3b — Generate syllabus (academic mode only)

**Skip this step entirely if `course_mode !== "academic"`.**

Load `.github/skills/grove-syllabus/SKILL.md` and follow its instructions.

This produces `curriculum/[topic-slug]/syllabus.md` — the formal course syllabus.
Run this immediately after Step 3 so the syllabus reflects the confirmed course map.

## Step 4 — Generate lessons (invoke /grove-lessons)

Load `.github/skills/grove-lessons/SKILL.md` and follow its instructions.

Generate lessons one module at a time. After each module, checkpoint state.

## Step 5 — Generate flashcards (invoke /grove-cards)

Load `.github/skills/grove-cards/SKILL.md` and follow its instructions.

Produces `curriculum/[topic-slug]/cards.json`.

## Step 6 — Generate assessments (invoke /grove-assess)

If installed, use `.github/skills/grove-assess/SKILL.md` for course-specific instructions.
Apply the following rules even when that companion is absent.

### Step 6a — Write and challenge each assessment

1. Map each module to a diagnostic concept. Write a pretest covering every module,
   then use fresh scenarios for module, cumulative and final quizzes. Keep each
   diagnostic focused on one concept because a correct answer can seed mastery.
2. For at least half of each set, require a decision, prediction or diagnosis.
   State the constraint that makes one answer best. Ask what happens if that
   constraint changes. If the same choice is obviously right in every context,
   rewrite the item. Keep prerequisite knowledge within the course.
3. Draft the answer before the choices. Derive three alternatives from specific
   mistakes such as solving a different bottleneck, applying a neighboring pattern
   or assuming a missing guarantee. For each, explain why it fails here. Match
   grammar, technical detail and scope. Remove silly alternatives, echoed wording,
   giveaway qualifiers and extra explanation embedded in only the right choice.
4. Hide the key and explanations. Solve from the stem, then try guessing from
   the options alone. Keep uncertainty words consistent. If alternatives combine
   two variables, offer symmetric combinations so the key cannot be reconstructed
   from repeated halves. Make every choice address the same actors and outcomes.
   Avoid copying a target verbatim into just one choice. Resolve ambiguity and rewrite any item solvable by style.
   Shuffle each item's options independently at generation time, relabel A–D in
   display order and remap the key and rationales together. Never rotate keys.
5. In each JSON questions array use unique id, type "mcq", question, options
   keyed A–D, correct (letter), explanation and distractor_rationales keyed by
   the three wrong letters. Preserve lesson_ref, concepts, outcome_ids and source
   references. For applied items use difficulty "application" and bloom "apply",
   "analyze" or "evaluate". Follow the curriculum artifact contract for metadata.

For example, replace “What is a timeout?” with “A connection succeeds but the
server never replies. Which setting bounds the worker's wait?” Contrast a request
deadline with a connection timeout, retry limit and queue limit. Each addresses
a real failure mode, and only one bounds the active wait.

Produces `curriculum/[topic-slug]/assessments/` with:
- `pretest.json` (kind "pretest", module "PRE", title and questions)
- `quiz-M*.json` (MCQ, all modes)
- `reflect-M*.md` (short-answer reflections — generated for both modes)
- `final-essay.md` (synthesis essay — generated for both modes)

### Step 6b — Generate module retention checks

After generating quizzes, create a short retention check for every module.
Write one file per module: `curriculum/[topic-slug]/assessments/modcheck-[MID].json`.

Each file must follow this schema:

```json
{
  "module": "M01",
  "title": "[Module Title] — Quick Check",
  "questions": [
    { "id": "MC01-1", "q": "...", "a": "..." },
    { "id": "MC01-2", "q": "...", "a": "..." },
    { "id": "MC01-3", "q": "...", "a": "..." }
  ]
}
```

Rules:
- 3–5 questions per module — no more, no less
- Questions must be recall-level (not recognition): no multiple-choice, just open-ended prompts
- Answers should be 1–3 sentences — concise, no padding
- IDs use the pattern `MC[module-num]-[question-num]`, e.g. `MC01-2`
- Questions should target the module’s stated learning objectives from `course.json`
- Do NOT duplicate questions already present in the module’s `quiz-*.json`

## Step 7 — Build the bundle

Before bundling, run the following check on every new or revised MCQ file.
For a new course run it on all files together to catch repeated prompts.
For partial edits pass only the affected files. Fix failures and rerun before
proceeding. For sets of six or more, the check flags a repeating key cycle,
a key used over half the time, or a uniquely longest or shortest correct answer
over 45% of the time. These are review thresholds. Check shorter sets manually
and review reasoning even when the script passes. Never pad text to pass.

```bash
node scripts/check-assessments.mjs curriculum/[topic-slug]/assessments/{pretest,quiz-*}.json
```

Then run the bundler to produce a single v3 bundle:

```
node build-bundle.mjs [topic-slug]
```

The bundler reads `course.json`, all lesson `.md` files, `cards.json`,
`assessments/`, and the three v3 adaptive artifacts (if present), then writes
`curriculum/[topic-slug]/bundle.json`.

The v3 bundle shape:

```json
{
  "version": "3.0",
  "slug":    "[topic-slug]",
  "bundled": "<ISO timestamp>",
  "course":  { /* course.json contents */ },
  "learner": { /* learner.json contents */ },
  "lessons": {
    "L01": "# full markdown content of L01",
    "L02": "# full markdown content of L02"
  },
  "cards": [ /* enriched cards (concepts, cognitive_level, weight, reviewable added) */ ],
  "quizzes": {
    "M01": { /* quiz-M01.json with enriched questions */ }
  },
  "modchecks": {
    "M01": { /* modcheck-M01.json */ }
  },
  "concepts":      { /* concepts.json contents  — empty shell if file missing */ },
  "adaptiveRules": { /* adaptive-rules.json      — empty object if file missing */ },
  "learningPaths": { /* learning-paths.json      — {paths:[]} if file missing */ }
}
```

Also update (or create) `curriculum/index.json` — the bundler handles this automatically.

**If the v3 adaptive artifacts are missing**, generate them before running the bundler:

### Step 7a — Generate `concepts.json`

Create `curriculum/[topic-slug]/concepts.json`:

```json
{
  "slug": "[topic-slug]",
  "concepts": [
    {
      "id": "concept-id",
      "title": "Human-readable title",
      "depends_on": ["other-concept-id"],
      "introduced_in": ["L01"],
      "reinforced_in": ["L03", "L05"],
      "assessment_sources": ["M01"]
    }
  ]
}
```

Derive one concept per distinct `teaches_concepts` entry across all lessons.
Use the `concepts.schema.json` in `schemas/` for reference.

### Step 7b — Generate `learning-paths.json`

Create `curriculum/[topic-slug]/learning-paths.json`:

```json
{
  "slug": "[topic-slug]",
  "generated": "YYYY-MM-DD",
  "paths": [
    {
      "id": "default-path",
      "title": "Complete Course",
      "description": "All lessons in recommended order.",
      "lessons": ["L01", "L02", "..."],
      "focus_areas": []
    }
  ]
}
```

Always include a `default-path` with all lessons. Add 1–3 tailored paths based on
the learner's stated goal (e.g. fast-track, teach-others, security-focus).

### Step 7c — Generate `adaptive-rules.json`

Create `curriculum/[topic-slug]/adaptive-rules.json`:

```json
{
  "slug": "[topic-slug]",
  "progression_rules": {
    "unlock_threshold": 0.75,
    "remediation_trigger": { "consecutive_failures": 2 }
  },
  "review_policy": {
    "intervals_days": [1, 3, 7, 14],
    "max_daily_reviews": 20,
    "decay_after_days": 21
  },
  "mastery_defaults": {
    "core": 0.80,
    "applied": 0.80,
    "debate": 0.75,
    "gap": 0.75
  },
  "remediation_policy": {
    "suggest_lessons":        true,
    "suggest_flashcard_review": true
  }
}
```

### Step 7d — Ensure course.json has v3 lesson fields

Every lesson in `course.json` must have:
`prerequisites`, `teaches_concepts`, `reinforces_concepts`, `mastery_threshold`,
`difficulty` (1–5), `unlock_rule`, `review_after_days`.

If any are missing, run the migration script first:
```
node scripts/migrate-course-v2-to-v3.mjs [topic-slug]
```

## Step 8 — Final output

Update `curriculum/[topic-slug]/state.json` to `phase: complete`.

Show the completion summary:

```
Grove curriculum complete
────────────────────────────────────────
Topic:       [topic]
Source:      Strata project research/[slug]/
Learner:     [goal] · [background] · [time/session]

Curriculum:
  Modules:     N
  Lessons:     N (avg N min each)
  Flashcards:  N cards
  Assessments: N quizzes (N questions total)
  Mod checks:  N retention checks (3–5 questions each)
  Concepts:    N adaptive concepts
  Paths:       N learning paths

Files:
  → curriculum/[slug]/course.json
  → curriculum/[slug]/lessons/L01.md … L0N.md
  → curriculum/[slug]/cards.json
  → curriculum/[slug]/assessments/quiz-*.json
  → curriculum/[slug]/assessments/modcheck-*.json
  → curriculum/[slug]/learner.json
  → curriculum/[slug]/concepts.json       ← adaptive concept graph
  → curriculum/[slug]/learning-paths.json ← learner paths
  → curriculum/[slug]/adaptive-rules.json ← progression rules
  → curriculum/[slug]/bundle.json         ← single-file v3 app bundle
  → curriculum/index.json                 ← course registry

To study:
  1. cd grove/
  2. npx serve .
  3. Open http://localhost:3000
  4. Click "Load bundle.json" and select curriculum/[slug]/bundle.json
────────────────────────────────────────
```

## Curriculum folder structure

```
curriculum/
├── index.json              ← course registry (all courses)
└── [topic-slug]/
    ├── state.json          ← Grove session state
    ├── learner.json        ← learner profile
    ├── course.json         ← master outline + learning plan (v3 lesson fields)
    ├── bundle.json         ← single-file v3 bundle for the app
    ├── concepts.json       ← adaptive concept graph (v3)
    ├── learning-paths.json ← learner path definitions (v3)
    ├── adaptive-rules.json ← progression + review rules (v3)
    ├── lessons/
    │   ├── L01-[slug].md   ← source markdown (also embedded in bundle)
    │   └── L0N-[slug].md
    ├── cards.json          ← full flashcard deck (also embedded in bundle)
    └── assessments/
        ├── quiz-M01.json       ← one full quiz per module (also embedded in bundle)
        ├── quiz-M0N.json
        ├── modcheck-M01.json   ← 3–5 short retention Qs per module
        └── modcheck-M0N.json
```
