# Grove

A spaced-repetition learning app with adaptive curriculum support. Load a course bundle and Grove tracks your mastery across flashcards, quizzes, and lessons — surfacing what to study next based on what you actually know.

---

## Quick start

### Prerequisites

- Node.js 18+
- Any static file server (`npx serve`, VS Code Live Server, etc.)

### 1. Open the app

```sh
cd grove
npx serve .
# open http://localhost:3000/app
```

Or open `app/index.html` directly in a browser (file:// works for everything except bundle fetching).

### 2. Build a bundle

The app loads a single `bundle.json` file. Build one from a curriculum folder:

```sh
node build-bundle.mjs python-scripting-best-practices
node build-bundle.mjs meridian-tech-stack-mastery
```

This writes `curriculum/<slug>/bundle.json`.

### 3. Load the bundle in the app

1. Click **"Load bundle.json"** in the app header
2. Navigate to `curriculum/<slug>/bundle.json`
3. The app unlocks the adaptive views: **My progress**, **Learning paths**, **What's next?**

> You can also load a plain `course.json` — the app works in basic mode without adaptive features.

---

## Available courses

| Slug | Lessons | Cards | Concepts |
|---|---|---|---|
| `python-scripting-best-practices` | 13 | 69 | 23 |
| `meridian-tech-stack-mastery` | 16 | 97 | 26 |

---

## App views

| View | What it does |
|---|---|
| **Course** | Module + lesson list; click a lesson to read it |
| **Cards** | Spaced-repetition flashcard review (SM-2 scheduler) |
| **Quiz** | Module assessments with MCQ + short answer |
| **Code challenges** | In-browser coding problems with WASM test execution (Python + JS) |
| **Practical applications** | Project and workflow ideas that turn a module into something shippable or usable |
| **My progress** | Concept mastery heatmap; per-module coverage stats |
| **Learning paths** | Pick a guided path (e.g. "Fast track", "Deep dive") |
| **What's next?** | Adaptive planner — next lessons, weak concepts, review queue |

---

## Learning features (optional bundle fields)

- **Card review**: Anki-style cloze (`{{c1::x::hint}}`), extra/example/mnemonic after reveal, hint, Again/Hard/Good/Easy (keys 1-4), leech badge (4+ lapses), suspend, flag-as-bad-card, daily new/review limits, interleaved ordering, free-recall mode.
- **Pretest** (`bundle.pretest`), **outcomes** (`course.outcomes`) and **module overviews** (`overview`, `entry_check`, `module_project`), plus a study planner with review forecast and streak.
- **Anki export**: Flashcards view → "Export to Anki (.txt)" (Notes in Plain Text; types `Grove Basic` / `Grove Cloze`). For a real `.apkg` with automated import run `npm run anki:sync -- <slug>`.

All fields are optional; older bundles keep working.

## Scripts

```sh
# Validate a course against the v3 schema
node scripts/validate-curriculum.mjs <slug>

# Evaluate one course's effectiveness (content quality + optional outcomes)
node scripts/evaluate-course-effectiveness.mjs <slug>

# Evaluate all courses and generate a scoreboard report
node scripts/evaluate-course-effectiveness.mjs --all

# Evaluate all courses without the agentic material-quality workflow
node scripts/evaluate-course-effectiveness.mjs --all --no-agentic

# Evaluate with an explicit calibration profile file
node scripts/evaluate-course-effectiveness.mjs --all --calibration scripts/evaluation-calibration.json

# Auto-add missing concept tags to quiz questions
node scripts/add-quiz-concept-tags.mjs --all --write

# Migrate an existing v2 course.json to v3 (idempotent)
node scripts/migrate-course-v2-to-v3.mjs <slug>

# Run tests (Node built-in test runner, no install needed)
node --test tests/build-bundle.test.mjs
node --test tests/planner.test.mjs
```

See `docs/course-effectiveness-evaluation.md` for the repeatable evaluation loop and scoring rubric.

---

## Curriculum folder structure

```
curriculum/
  <slug>/
    course.json          # Module + lesson map (v3 schema)
    concepts.json        # Concept graph
    learning-paths.json  # Guided learning paths
    adaptive-rules.json  # Mastery thresholds and unlock logic
    bundle.json          # Built artifact — load this in the app
    lessons/             # Lesson markdown files (L01-slug.md …)
    assessments/         # Quiz JSON files (quiz-M01.json …)
                         # Code challenges (code-challenge-M01.json …)
    cards.json           # Flashcard deck
    applications.json    # Practical project/workflow ideas by module
    learner.json         # Learner profile (goal, background, session time)
```

---

## Adding a new course

Use the `/grove` Copilot skill (requires Strata research artifacts) or follow the checklist in [.github/ISSUE_TEMPLATE/new-course.md](.github/ISSUE_TEMPLATE/new-course.md).

### Copilot skills

| Skill | Purpose |
|---|---|
| `/grove` | Full course generation from Strata research artifacts |
| `/grove-lessons` | Generate lesson markdown files |
| `/grove-cards` | Generate flashcard deck |
| `/grove-assess` | Generate MCQ + short-answer quizzes |
| `/grove-code-challenges` | Generate test-case based coding challenges (Python + JS) |
| `/grove-map` | Generate concept graph and adaptive rules |
| `/strata` | Run structured research pipeline; optionally generates code challenges at end |

### Adding code challenges to an existing course

1. Run `/grove-code-challenges <slug> <moduleId>` — or write `assessments/code-challenge-M<NN>.json` manually
2. Each challenge is a named function; test cases provide input expressions and expected outputs
3. The in-browser engine runs Python challenges via Pyodide (WASM) and JS via `Function()`
4. Validate and rebuild:
   ```sh
   node scripts/validate-curriculum.mjs <slug>
   node build-bundle.mjs <slug>
   ```
5. Load the bundle in the app — a **Code challenges** nav item appears automatically
