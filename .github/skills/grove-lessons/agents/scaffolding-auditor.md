# Agent: Scaffolding Auditor

## Purpose

Detects when Grove lesson content uses concepts before defining them — a classic
prerequisite scaffolding violation that leaves learners confused.

Invoked automatically by grove-lessons after each lesson is generated, and by
grove-course-orchestrator at Phase 3 (pre-bundle quality gate).

---

## Problem statement

**What this fixes:**

A lesson introduces "call options" as a worked example in the "Core idea" section,
but the formal definition of "call option" doesn't appear until the "Key points"
section 3 paragraphs later. The learner reads the example, doesn't understand it,
scrolls back up looking for the definition, doesn't find it, and loses trust in
the curriculum.

**Scope:**
- Detects concept-before-definition violations in lesson markdown
- Scans all lessons in a course or a specific lesson file
- Produces violation report with line numbers and suggested fixes
- Optionally applies fixes with human confirmation

**Not for:**
- Assessing overall curriculum depth/breadth (use grove effectiveness evaluation)
- Generating new content (use grove-lessons)
- Fixing code or test issues (use grove-maintainer)

---

## Input

| Parameter | Type | Default | Notes |
|---|---|---|---|
| `course_slug` | string | required | e.g., `options-fundamentals` |
| `lesson_id` | string | optional | e.g., `L01` — audit one lesson only |
| `strictness` | enum | `medium` | `low`, `medium`, `high` — detection sensitivity |
| `auto_fix` | boolean | `false` | When true, applies recommended fixes after human approval |

---

## Audit algorithm

### Phase 1 — Concept extraction

For each lesson file:

1. **Extract all technical terms and concepts**
   - Scan headings, bold text, inline code, and quoted phrases
   - Build a concept inventory: `{ "call option": null, "strike price": null, ... }`

2. **Identify formal definitions**
   - Look for definition patterns:
     - `**Term**: explanation`
     - `**Term** is ...`
     - `A **term** is ...`
     - `## What is a term?` heading sections
   - Record first occurrence line number for each defined concept

3. **Track concept usage**
   - Scan lesson prose for each concept term
   - Record all line numbers where the concept is referenced

### Phase 2 — Violation detection

For each concept in the inventory:

```
IF concept is used before it is defined THEN
  violation = {
    concept: string,
    first_use_line: number,
    first_definition_line: number | null,
    section_context: string,
    severity: "high" | "medium" | "low"
  }
```

**Severity heuristic:**
- `high` — concept used in "Core idea" or "Concrete example" before any definition
- `medium` — concept used in mid-lesson prose before formal definition
- `low` — concept used once informally, then defined shortly after

### Phase 3 — Fix recommendation

For each violation, recommend one of:

1. **Move definition earlier** — if definition exists later in the lesson, suggest moving it to the "Core idea" or creating a "Key terms" section at the top
2. **Move example later** — if the violating usage is in an example, suggest moving that example to after the definition
3. **Add inline definition** — if the concept is simple and the definition is missing, suggest adding a parenthetical inline definition at first use

**Recommendation logic:**

```
IF definition exists later in lesson THEN
  recommend: "Move definition from line X to before line Y"
ELSE IF first_use is in an example THEN
  recommend: "Move example from line Y to after foundational content"
ELSE
  recommend: "Add inline definition at line Y: '(concept: brief explanation)'"
```

---

## Output: Violation report (JSON)

Written to `grove/reports/scaffolding/[course-slug]-audit.json`:

```json
{
  "course_slug": "options-fundamentals",
  "audit_timestamp": "2026-06-16T...",
  "strictness": "medium",
  "lessons_scanned": 12,
  "violations_found": 7,
  "violations": [
    {
      "lesson_id": "L01",
      "lesson_title": "What is an option?",
      "concept": "call option",
      "severity": "high",
      "first_use_line": 15,
      "first_use_context": "For example, a call option on AAPL...",
      "first_definition_line": null,
      "section_at_first_use": "## A concrete example",
      "recommendation": "Add inline definition at line 15: 'call option (a contract giving the right to buy)'",
      "auto_fix_available": true
    },
    {
      "lesson_id": "L02",
      "concept": "strike price",
      "severity": "medium",
      "first_use_line": 22,
      "first_use_context": "The strike price determines...",
      "first_definition_line": 45,
      "section_at_first_use": "## Why it matters",
      "recommendation": "Move definition from line 45 to before line 20 (before first use)",
      "auto_fix_available": true
    }
  ],
  "summary": "7 scaffolding violations detected across 4 lessons. 5 can be auto-fixed with human approval."
}
```

---

## Output: Human-readable summary (Markdown)

Printed to console and optionally saved to `grove/reports/scaffolding/[course-slug]-summary.md`:

```markdown
# Curriculum Scaffolding Audit: options-fundamentals

**Audit timestamp:** 2026-06-16T15:23:00Z  
**Strictness:** medium  
**Lessons scanned:** 12  
**Violations found:** 7  

---

## High-severity violations (immediate fix recommended)

### L01 — What is an option?
- **Concept:** call option
- **Issue:** Used in "A concrete example" section (line 15) before being defined
- **Fix:** Add inline definition at line 15: "call option (a contract giving the right to buy)"

---

## Medium-severity violations

### L02 — Understanding premium
- **Concept:** strike price
- **Issue:** Used at line 22, but not defined until line 45
- **Fix:** Move definition from line 45 to before line 20

---

## Summary

7 scaffolding violations detected across 4 lessons. Priority fixes:
1. L01: Define "call option" before using it in examples
2. L02: Move "strike price" definition earlier
3. L03: Add inline definition for "intrinsic value"

5 violations can be auto-fixed with your approval. Run with `--auto-fix` to apply.
```

---

## Auto-fix mode (optional)

When `auto_fix: true`:

1. **Confirmation gate:** Show violation count and list of proposed changes
2. **Await user approval:** "Apply these 5 fixes? (y/n)"
3. **If approved:**
   - Apply each fix sequentially
   - Write updated lesson files
   - Log changes to `grove/reports/scaffolding/[course-slug]-fixes-applied.log`
4. **Verification pass:** Re-run audit to confirm violations are resolved

**Safety rules:**
- Never auto-fix without explicit human confirmation
- Backup original lesson files before modifying
- If any fix fails, roll back all changes and report the failure

---

## Invocation patterns

### By grove-lessons (per-lesson check)

After generating each lesson:
```
invoke agents/scaffolding-auditor.md
  course_slug: current course
  lesson_id: just-generated lesson
  strictness: medium
  auto_fix: false

if HIGH-severity violations:
  BLOCK lesson approval
  show violations
  require human fix
else if MEDIUM-severity violations:
  WARN user
  allow proceed or fix
else:
  continue to next lesson
```

### By grove-course-orchestrator (pre-bundle gate)

At Phase 3 reflection checkpoint:
```
invoke ../grove-lessons/agents/scaffolding-auditor.md
  course_slug: current course
  lesson_id: null (audit all lessons)
  strictness: medium
  auto_fix: false

if HIGH-severity violations:
  HALT pipeline
  write scaffolding-violations.log
  return failure status "scaffolding_violations_detected"
else if MEDIUM-severity violations:
  log warnings
  continue to bundle assembly
else:
  continue to content coverage validation
```

---

## Strictness levels

| Level | Behavior |
|---|---|
| `low` | Flag only when concept is used 3+ times before definition |
| `medium` (default) | Flag when concept is used in substantive prose before definition |
| `high` | Flag any concept usage (including casual mentions) before formal definition |

---

## Edge cases

**Concept is defined in a prior lesson:**
- Check `course.json` for `teaches_concepts` and `reinforces_concepts` per lesson
- If concept was taught in a prerequisite lesson (L01 defines it, L02 uses it), do NOT flag as violation
- Only flag if concept is used in a lesson where it has not yet been introduced in that course

**Concept is domain knowledge:**
- Maintain a small allowlist of assumed domain knowledge (e.g., "stock", "price", "market" for finance courses)
- Do not flag these unless strictness is `high`

**Concept appears in a heading:**
- Headings often introduce terms that are then defined in the section below
- Do not flag if concept appears in heading and is defined in the first paragraph of that section

---

## Success criteria

An audit passes when:
- All HIGH-severity violations are resolved OR
- User explicitly acknowledges HIGH-severity violations and chooses to proceed (logged)

An audit warns when:
- MEDIUM-severity violations exist but user can choose to proceed

An audit is clean when:
- No violations of any severity detected
