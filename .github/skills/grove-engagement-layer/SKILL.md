---
name: grove-engagement-layer
description: >
  Implement engagement and self-regulation features in Grove to improve learning
  effectiveness and sustained use. Adds goal display, streak tracking, knowledge graph,
  onboarding, metacognition prompts, confidence calibration, weekly reflection, and
  misconception-driven remediation.
argument-hint: 'Wave number (1|2|3) or "all" to implement all waves sequentially'
---

# Grove Engagement Layer

## Purpose

Build engagement and self-regulation features into the Grove learning platform to reduce
user drop-off and improve learning effectiveness. Implements a three-wave feature set
grounded in learning science research: MVP engagement scaffolding (Wave 1), metacognitive
reflection support (Wave 2), and adaptive remediation driven by misconception detection
(Wave 3).

Output: Enhanced Grove client-side application with goal display, streak tracking,
knowledge graph visualization, onboarding flow, metacognition prompts, confidence
calibration tracking, weekly reflection ritual, and targeted remediation — all persisted
to localStorage without requiring backend changes.

---

## Use This Skill When

Trigger on any of:
- User says "implement grove engagement", "add engagement features to grove", "build wave N for grove"
- User asks to "add streaks", "build a knowledge graph", "add metacognition" in the context of Grove
- User references Phase 3 of the Grove Dynamic Learning Platform architecture
- User wants to improve retention, motivation, or sustained use of the Grove app
- User asks to "make grove more engaging" or "prevent drop-off"

Do NOT use for:
- Modifying the SM-2 spaced repetition scheduler (that's stable and validated)
- Backend changes (this skill is client-side only)
- Building new courses (use `grove` or `grove-lessons` skills instead)
- Fixing bugs in existing Grove features unrelated to engagement

---

## Inputs

| Input | Required | Type | Description |
| --- | --- | --- | --- |
| Wave number | No | `1`, `2`, `3`, or `"all"` | Which wave to implement. Defaults to `"all"` (sequential implementation of Wave 1 → 2 → 3). |
| Grove app directory | Yes | Directory path | Absolute path to the Grove client application root (containing `app/`, `curriculum/`, `index.html`). |
| Existing bundle path | No | File path | Path to a test bundle.json for validation. If omitted, skill assumes `curriculum/sample-bundle.json` exists. |
| Skip tests flag | No | Boolean | If `true`, skip validation checks. Default `false`. Use only for rapid prototyping. |

---

## Non-Negotiable Rules

- The skill must never modify or delete existing localStorage keys used by the SM-2 scheduler (`sm2_state`, `card_progress`) — only add new keys with an `engagement_` prefix.
- The skill must use atomic localStorage writes: always `JSON.stringify()` the full state object before writing, never mutate and save partial properties.
- Streak tracking must use UTC day boundaries (not local time) to avoid timezone-based streak loss when users travel.
- The onboarding modal must include a "Skip" button that is visible, clickable, and immediately dismisses the modal without requiring any other interaction.
- The knowledge graph must render within 2 seconds for courses up to 20 modules on a mid-range laptop (2015 hardware baseline). If rendering exceeds 2 seconds during validation, the skill must optimize (e.g., use canvas instead of SVG, limit node count, defer edge rendering).
- Metacognition prompts must appear after the user answers a card or quiz question, never before — do not interrupt the learning flow.
- All confidence calibration data must be exportable via a "Download Calibration Data" button that produces a timestamped JSON file.
- The skill must not implement Wave 2 until Wave 1 is complete and validated.
- The skill must not implement Wave 3 until Wave 2 is complete and validated.
- Wave 3 misconception detection requires distractor tags in quiz answer objects. If a quiz answer lacks a `distractorTag` field, the skill must skip misconception tracking for that answer and log a warning to the console.
- Before writing any file to disk, the skill must run a vague-verb check on all new code comments and reject any comment containing "handle", "manage", "process", or "deal with" — replace with the specific action (e.g., "write to localStorage", "render SVG nodes").

---

## Workflow

### Phase 0 — Validate Environment

**Entry:** Skill invoked with wave number and app directory path.
**Exit:** All prerequisites confirmed (app directory exists, bundle.json parseable, localStorage accessible).

**Control Pattern:** Plan-and-Execute with input validation gates.

Actions:
1. Verify the Grove app directory exists and contains `app/`, `curriculum/`, and `index.html`.
2. If a bundle path was provided, read and parse it as JSON. If parsing fails, return the error and stop.
3. Check that the browser environment supports localStorage. If not, return "localStorage not available — cannot implement engagement features" and stop.
4. If `skip_tests` is `false`, run a smoke test: write a test key to localStorage, read it back, delete it. If any operation fails, return the localStorage error and stop.
5. Record the wave number (or `"all"`) and app directory path as workflow context.

**Exit Gate:** All checks pass, or an error has been returned and the skill stops.

---

### Phase 1 — Implement Wave 1 (MVP Engagement)

**Entry:** Phase 0 passed AND wave number is `1` or `"all"`.
**Exit:** Goal display, streak tracking, knowledge graph, and onboarding are implemented, validated, and committed.

**Control Pattern:** Plan-and-Execute with feature sub-phases in parallel where independent.

**Sub-features (can be implemented in parallel):**

#### 1.1 — Goal Display
- Read the user's learning goal from localStorage key `engagement_learning_goal`. If not set, default to "Build expertise in [course title]".
- Add a goal display section to the main app UI (sticky header or sidebar) showing the goal text.
- Add an "Edit Goal" button that opens a modal allowing the user to update the goal text.
- On save, write the new goal to `engagement_learning_goal` and re-render the display.

#### 1.2 — Streak Tracking
- On app load, read `engagement_streak_data` from localStorage. Expected schema: `{ currentStreak: number, lastStudyDate: ISO8601 string in UTC }`.
- If the key does not exist, initialize: `{ currentStreak: 0, lastStudyDate: null }`.
- When the user completes their first card or quiz of the day:
  - Compare the current UTC date (YYYY-MM-DD) to `lastStudyDate`.
  - If dates are consecutive (current date is exactly 1 day after last date), increment `currentStreak` by 1.
  - If dates match (user already studied today), do nothing.
  - If the gap is > 1 day, reset `currentStreak` to 1.
  - Update `lastStudyDate` to the current UTC date and write to localStorage.
- Display the current streak count in the UI (e.g., "🔥 7 day streak").

#### 1.3 — Knowledge Graph
- Parse the loaded bundle.json to extract modules, lessons, and cards.
- Render a visual graph (SVG or canvas) showing:
  - Modules as top-level nodes
  - Lessons as child nodes connected to their parent module
  - Cards as smaller nodes or dots connected to their parent lesson
- Use the SM-2 scheduler state to color-code nodes:
  - Green: mastered (interval ≥ 21 days)
  - Yellow: learning (interval < 21 days)
  - Gray: not yet studied
- Render the graph within 2 seconds for courses up to 20 modules. If rendering exceeds 2 seconds, optimize:
  - Switch from SVG to canvas if using SVG
  - Limit visible nodes (show only top-level modules by default, expand on click)
  - Defer edge rendering until user interaction
- Add the graph as a new tab or collapsible section in the UI.

#### 1.4 — Onboarding
- On app load, check `engagement_onboarding_completed` in localStorage.
- If not set or `false`, show a modal overlay with:
  - Welcome message explaining Grove's learning system (SM-2 spaced repetition, adaptive sequencing)
  - Tour of key UI elements (goal display, streak counter, knowledge graph)
  - "Got it" button that sets `engagement_onboarding_completed: true` and dismisses the modal
  - "Skip" button (visible and clickable) that immediately sets `engagement_onboarding_completed: true` and dismisses the modal without requiring any other action
- Do not show the onboarding modal again once completed or skipped.

**Validation Checklist (must pass before Phase 1 exit):**
- [ ] Goal display shows the learning goal and "Edit Goal" button updates it correctly.
- [ ] Streak increments on consecutive study days, resets after a gap > 1 day.
- [ ] Knowledge graph renders within 2 seconds for a 20-module test bundle.
- [ ] Onboarding modal appears on first load and does not reappear after dismissal.
- [ ] Onboarding "Skip" button is visible and dismisses the modal immediately.
- [ ] All localStorage writes use atomic `JSON.stringify()` of the full state object.
- [ ] No code comment contains "handle", "manage", "process", or "deal with".

**Exit Gate:** All validation checklist items pass, or the skill returns the failing item and stops.

---

### Phase 2 — Implement Wave 2 (Reflection)

**Entry:** Phase 1 passed AND wave number is `2` or `"all"`.
**Exit:** Metacognition prompts, confidence calibration, weekly reflection, and pre-lesson priming are implemented, validated, and committed.

**Control Pattern:** Plan-and-Execute with feature sub-phases in parallel where independent.

**Sub-features (can be implemented in parallel):**

#### 2.1 — Metacognition Prompts
- After the user answers a card or quiz question, show a modal prompt: "How confident were you in that answer? (1 = guessing, 5 = certain)"
- Below the confidence slider, add a text area: "Why did you choose that answer?"
- Record the response to localStorage under `engagement_metacognition_log` as an array of entries: `[{ timestamp: ISO8601, cardId: string, confidence: number, rationale: string, wasCorrect: boolean }, ...]`.
- Limit the log to the most recent 500 entries (FIFO eviction).

#### 2.2 — Confidence Calibration
- For each metacognition entry, compare `confidence` to `wasCorrect`.
- Calculate calibration metrics:
  - **Overconfidence:** % of entries where `confidence >= 4` but `wasCorrect === false`.
  - **Underconfidence:** % of entries where `confidence <= 2` but `wasCorrect === true`.
- Display calibration stats in a "Reflection" tab: "You're overconfident on 23% of hard questions."
- Add a "Download Calibration Data" button that triggers a JSON file download (`calibration-data-YYYY-MM-DD.json`) containing the full `engagement_metacognition_log` array.

#### 2.3 — Weekly Reflection Ritual
- On app load, check `engagement_last_reflection_date` in localStorage.
- If the current UTC date is ≥ 7 days after the last reflection date, show a modal prompt:
  - "What surprised you this week?"
  - "What's still confusing?"
  - "What are you most proud of learning?"
- Save the user's responses to `engagement_reflection_log` as an array of entries: `[{ timestamp: ISO8601, surprises: string, confusions: string, proudMoments: string }, ...]`.
- Update `engagement_last_reflection_date` to the current UTC date.
- Do not show the reflection prompt more than once per 7-day window.

#### 2.4 — Pre-Lesson Priming
- Before displaying a new lesson (one the user has not started yet), show a modal: "What do you already know about [lesson topic]?"
- Save the response to `engagement_priming_log` as an array of entries: `[{ timestamp: ISO8601, lessonId: string, priorKnowledge: string }, ...]`.
- After the user completes the lesson, show a follow-up: "How did your prior knowledge help? What was new?"
- Append the follow-up response to the same entry in the priming log.

**Validation Checklist (must pass before Phase 2 exit):**
- [ ] Metacognition prompt appears after answering a card, not before.
- [ ] Confidence calibration stats are calculated correctly and displayed in the UI.
- [ ] "Download Calibration Data" button produces a timestamped JSON file.
- [ ] Weekly reflection prompt appears once per 7-day window (not more frequently).
- [ ] Pre-lesson priming appears before the lesson starts and follow-up appears after completion.
- [ ] All localStorage writes are atomic.

**Exit Gate:** All validation checklist items pass, or the skill returns the failing item and stops.

---

### Phase 3 — Implement Wave 3 (Adaptivity)

**Entry:** Phase 2 passed AND wave number is `3` or `"all"`.
**Exit:** Misconception detection, targeted remediation, and adaptive sequencer enhancement are implemented, validated, and committed.

**Control Pattern:** Plan-and-Execute with dependency chain (detection → remediation → sequencer integration).

**Sub-features (must be implemented in order):**

#### 3.1 — Misconception Detection
- For each quiz answer object in bundle.json, check for an optional `distractorTag` field (e.g., `"distractorTag": "confuses_X_with_Y"`).
- When a user selects a wrong answer that has a `distractorTag`, log the misconception to `engagement_misconceptions` as an array of entries: `[{ timestamp: ISO8601, quizId: string, distractorTag: string, lessonId: string }, ...]`.
- If a wrong answer lacks a `distractorTag`, log a console warning: `"Misconception tracking skipped: answer [answerId] has no distractorTag"` and do not add an entry.

#### 3.2 — Targeted Remediation
- After detecting a misconception, look up the associated `lessonId` from the quiz metadata.
- Add that lesson to a remediation queue: `engagement_remediation_queue` as an array of lesson IDs.
- Before the next study session, prepend the remediation queue to the adaptive sequencer's session plan.
- After the user reviews a remediated lesson, remove it from the queue.

#### 3.3 — Adaptive Sequencer Enhancement
- Integrate misconception data into the existing adaptive sequencer module (e.g., `app/sequencer.js` or equivalent).
- Before generating the next session plan, the sequencer must:
  - Read `engagement_remediation_queue`.
  - Prepend remediation lessons to the session plan.
  - Proceed with normal SM-2-based scheduling for non-remediation items.
- Do not modify the SM-2 scheduler logic itself — only adjust the session plan input.

**Validation Checklist (must pass before Phase 3 exit):**
- [ ] Misconception detection logs the `distractorTag` when a wrong answer is selected.
- [ ] If an answer lacks a `distractorTag`, a console warning is logged and no entry is added.
- [ ] Remediation queue is prepended to the session plan before the next study session.
- [ ] After reviewing a remediated lesson, it is removed from the queue.
- [ ] Adaptive sequencer integration does not modify the SM-2 scheduler state keys (`sm2_state`, `card_progress`).
- [ ] All localStorage writes are atomic.

**Exit Gate:** All validation checklist items pass, or the skill returns the failing item and stops.

---

### Phase 4 — Final Validation and Commit

**Entry:** All requested waves have passed their exit gates.
**Exit:** All changes validated, no regressions detected, code committed.

**Control Pattern:** Plan-and-Execute with regression testing.

Actions:
1. Run a full regression test of existing Grove features:
   - Load a test bundle.
   - Complete one card via the SM-2 scheduler.
   - Verify the card's interval is updated in `sm2_state`.
   - Verify no new localStorage keys have overwritten or deleted `sm2_state` or `card_progress`.
2. If `skip_tests` is `false`, run a smoke test of each implemented wave feature:
   - Wave 1: Display goal, increment streak, render knowledge graph, show onboarding.
   - Wave 2: Show metacognition prompt after answering, display calibration stats, trigger weekly reflection.
   - Wave 3: Detect misconception, add to remediation queue, prepend to session plan.
3. If any regression or smoke test fails, return the failing test name and error details, then stop.
4. If all tests pass, commit the changes with a commit message:
   ```
   [feat] Implement Grove Engagement Layer (Wave 1/2/3)

   - Wave 1: Goal display, streak tracking, knowledge graph, onboarding
   - Wave 2: Metacognition prompts, confidence calibration, weekly reflection
   - Wave 3: Misconception detection, targeted remediation, adaptive sequencer integration

   All features validated. SM-2 scheduler state preserved.
   ```

**Exit Gate:** All tests pass and changes committed, or a test failure is returned and the skill stops.

---

## Output Contract

The skill is complete when ALL of the following are true:

**Wave 1 Outputs (if wave = 1 or "all"):**
- [ ] Goal display section added to the main UI with "Edit Goal" button.
- [ ] Streak tracking logic implemented using `engagement_streak_data` in localStorage with UTC day boundaries.
- [ ] Knowledge graph renders modules → lessons → cards, color-coded by SM-2 state, within 2 seconds for 20-module courses.
- [ ] Onboarding modal appears on first load, includes "Skip" button, and respects `engagement_onboarding_completed` flag.

**Wave 2 Outputs (if wave = 2 or "all"):**
- [ ] Metacognition prompts appear after answering cards/quizzes, log to `engagement_metacognition_log`.
- [ ] Confidence calibration metrics calculated and displayed in UI.
- [ ] "Download Calibration Data" button produces timestamped JSON file.
- [ ] Weekly reflection prompt appears once per 7-day window, logs to `engagement_reflection_log`.
- [ ] Pre-lesson priming prompt appears before new lessons, logs to `engagement_priming_log`.

**Wave 3 Outputs (if wave = 3 or "all"):**
- [ ] Misconception detection logs distractor tags to `engagement_misconceptions` when wrong answers are selected.
- [ ] Remediation queue (`engagement_remediation_queue`) is populated and prepended to session plans.
- [ ] Adaptive sequencer integration does not modify SM-2 state keys.

**Universal Outputs (all waves):**
- [ ] All localStorage writes are atomic (full object stringify before write).
- [ ] No code comment contains "handle", "manage", "process", or "deal with".
- [ ] No existing SM-2 localStorage keys (`sm2_state`, `card_progress`) are modified or deleted.
- [ ] Regression tests pass: SM-2 scheduler still updates intervals correctly after engagement features are added.
- [ ] Changes committed with the specified commit message format.

**Failure to deliver:**
- If any output checklist item is false, the skill returns the item name and the specific gap, then stops before committing.

---

## Failure Mode Handling

| Failure | Prevention / Recovery |
| --- | --- |
| App directory does not exist | Phase 0 validation fails → return "App directory not found: [path]" and stop. |
| bundle.json is malformed | Phase 0 validation fails → return JSON parse error and stop. |
| localStorage not available | Phase 0 validation fails → return "localStorage not supported" and stop. |
| Knowledge graph rendering exceeds 2 seconds | Phase 1.3 optimization: switch to canvas, limit nodes, defer edges. If still exceeds 2s after optimization, return "Knowledge graph too slow for [N]-module course" and stop. |
| Onboarding "Skip" button not visible | Phase 1 validation fails → return "Onboarding skip button missing or hidden" and stop. |
| Streak resets incorrectly due to timezone | Use UTC day boundaries in `engagement_streak_data.lastStudyDate` (ISO8601 string), not local time. |
| Metacognition prompt interrupts learning flow | Phase 2.1 rule: prompt must appear after answer, never before. If prompt appears before answering, validation fails. |
| Calibration data export missing | Phase 2.2 validation fails → return "Download Calibration Data button not found" and stop. |
| Quiz answer lacks `distractorTag` | Phase 3.1 logs a console warning and skips the misconception entry (does not fail the skill). |
| Remediation queue grows unbounded | Not addressed in this skill version. Log a warning if queue length exceeds 50 items. Consider adding FIFO eviction in a future iteration. |
| SM-2 state overwritten by engagement feature | Phase 4 regression test catches this → return "SM-2 state corrupted" and stop. Do not commit. |
| Wave 2 or 3 implemented before prior wave validated | Non-negotiable rule enforces sequential validation. Skill must not proceed to Wave 2 until Wave 1 passes all checks. |
| User provides `skip_tests: true` and ships broken code | Accept the risk — skill proceeds without validation. Log a warning: "Tests skipped — no validation performed." |

---

## Anti-Patterns

- Implementing Wave 2 or Wave 3 before Wave 1 is complete and validated.
- Using local time instead of UTC for streak tracking (causes streak loss when users travel).
- Modifying or deleting existing SM-2 localStorage keys (`sm2_state`, `card_progress`).
- Mutating localStorage properties in-place without atomic `JSON.stringify()` of the full object.
- Showing metacognition prompts before the user answers (interrupts learning flow).
- Rendering the knowledge graph with SVG for large courses (exceeds 2-second budget).
- Omitting the "Skip" button from the onboarding modal or making it hidden/hard to find.
- Writing code comments that say "handle", "manage", "process", or "deal with" instead of naming the specific action.
- Implementing misconception detection for quizzes that lack `distractorTag` fields (must skip and log a warning instead).
- Proceeding to Phase 4 (commit) without running regression tests when `skip_tests` is `false`.

---

## Examples

### Example 1 — Happy Path (Wave 1 only)

**Input:**
- Wave number: `1`
- Grove app directory: `/Users/dev/grove`
- Existing bundle path: `/Users/dev/grove/curriculum/sample-bundle.json`
- Skip tests: `false`

**Phase 0:** Validates app directory, parses bundle.json, checks localStorage. All pass.

**Phase 1:**
- Goal display added to UI, "Edit Goal" button updates `engagement_learning_goal`.
- Streak tracking increments correctly on consecutive study days, resets after 2-day gap.
- Knowledge graph renders 18 modules in 1.7 seconds (within budget).
- Onboarding modal shows on first load, "Skip" button dismisses immediately.

**Phase 1 Validation:** All checklist items pass.

**Phase 4:**
- Regression test: SM-2 scheduler updates interval from 1 day → 2.5 days after correct answer. Pass.
- Smoke test: Goal displays, streak increments, graph renders, onboarding shows. Pass.
- Commit: `[feat] Implement Grove Engagement Layer (Wave 1)` with full message.

**Output:** Wave 1 features live in `/Users/dev/grove/app/`, all validation passed, no SM-2 state corrupted.

---

### Example 2 — Failure / Edge Case (Wave 3 misconception tag missing)

**Input:**
- Wave number: `3`
- Grove app directory: `/Users/dev/grove`
- Skip tests: `false`

**Phase 0:** Validates app directory, bundle.json, localStorage. All pass.

**Phase 1:** Already implemented (skipped).

**Phase 2:** Already implemented (skipped).

**Phase 3.1 (Misconception Detection):**
- User answers a quiz incorrectly.
- Selected answer object: `{ "id": "ans_2", "text": "Option B", "isCorrect": false }`
- No `distractorTag` field present.
- Skill logs console warning: `"Misconception tracking skipped: answer ans_2 has no distractorTag"`
- No entry added to `engagement_misconceptions`.
- Skill proceeds to Phase 3.2 (no failure).

**Phase 3 Validation:** All checklist items pass (missing tag is expected and handled).

**Phase 4:** All tests pass, commit proceeds.

**Output:** Wave 3 features live, misconception tracking skipped for untagged answers (documented in logs).
