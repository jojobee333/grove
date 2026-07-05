# Grove Scaffolding Guardrail — Implementation Summary

**Implementation date:** 2026-06-16  
**Implemented by:** The Assistant (session 2026-06-16-9c36)  
**Trigger:** User reported systemic curriculum quality issue — concepts used before definition  

---

## Problem Statement

Grove curriculum lessons were using technical terms, acronyms, and domain-specific concepts in "Core idea" and "Worked example" sections before those concepts were formally defined. This creates a prerequisite scaffolding violation that confuses learners.

**Example:** options-fundamentals L01 used "call option" in the worked example (line 62) before defining what a "call" is (definition appears in L02).

**Scope:** Multi-course audit found violations in 5/5 sampled courses, indicating the issue is systemic across the Grove curriculum.

---

## Solution — Two-Layer Guardrail

### Layer 1 — grove-lessons Quality Gate

**Location:** `.github/skills/grove-lessons/SKILL.md`  
**Trigger:** After generating each lesson  
**Action:**
- Run `grove-curriculum-scaffolding-auditor` on the newly generated lesson
- If HIGH-severity violations detected → fail the lesson generation, show violations, require fix before proceeding
- If MEDIUM-severity violations detected → show warnings, allow user to proceed or fix
- If no violations → continue to next lesson

**Added section:** "Quality Gate — Prerequisite Scaffolding Audit"

**Validation rules:**
- HIGH-severity: Concept used in "Core idea" or "Worked example" before any definition → BLOCK
- MEDIUM-severity: Concept used in explanation before formal definition section → WARN
- LOW-severity: Concept used informally once before formal definition shortly after → ALLOW

**Common violations to avoid:**
- Using technical terms or acronyms without inline definitions
- Referencing strategies, patterns, or tools by name before explaining their purpose
- Assuming domain-specific vocabulary knowledge that wasn't taught in prior lessons

**Remediation guidance:**
- Add inline definitions at first use: "IV (implied volatility)"
- Add a "Key terms" glossary section at the beginning of the lesson
- Move examples that use undefined concepts to later sections
- Add forward references: "(We'll cover this in detail in Lesson X)"

---

### Layer 2 — grove-course-orchestrator Pre-Bundle Quality Gate

**Location:** `.github/skills/grove-course-orchestrator/SKILL.md`  
**Trigger:** Phase 3 content generation, after grove-assess completes  
**Action:**
- Run `grove-curriculum-scaffolding-auditor` on the complete course
- If HIGH-severity violations detected → halt pipeline, log violations to `scaffolding-violations.log`, return failure status "scaffolding_violations_detected"
- If MEDIUM-severity violations detected → log warnings but allow pipeline to continue
- If no violations → proceed to content coverage validation and bundle assembly

**Added non-negotiable rule:**
> After Phase 3 content generation, the skill must run grove-curriculum-scaffolding-auditor on the complete course. If HIGH-severity scaffolding violations are detected (concepts used before definition), the skill must halt, log violations to `scaffolding-violations.log`, and return a failure status with the message "Scaffolding violations detected — concepts used before definition. See scaffolding-violations.log for details."

**Added failure mode:**
| Failure | Prevention / Recovery |
|---------|----------------------|
| HIGH-severity scaffolding violations detected after content generation | Halt before Phase 4. Return "scaffolding_violations_detected" with violation details. Log violations to `scaffolding-violations.log`. Suggest reviewing and fixing lessons with inline definitions or glossary sections. |

---

## Why Two Layers?

**Layer 1 (per-lesson):** Catches violations early, allows immediate fix, prevents accumulation  
**Layer 2 (pre-bundle):** Final safety net, catches cross-lesson violations, prevents shipping courses with pedagogical defects

Both layers are non-blocking for MEDIUM-severity violations (warnings only) to allow flexibility for overview lessons where some forward references are acceptable.

---

## How the Guardrail Works

### Per-Lesson Workflow (Layer 1)

```
1. grove-lessons generates lesson L01
2. grove-curriculum-scaffolding-auditor runs on L01
3. If HIGH-severity violation detected:
   - Show violation details (concept, line number, section)
   - BLOCK lesson approval
   - Show remediation options (inline def, glossary, move example)
   - User fixes violation
   - Re-run auditor to confirm fix
4. If MEDIUM-severity violation detected:
   - Show warning
   - User chooses: fix now or proceed
5. If no violations:
   - Continue to next lesson
```

### Pre-Bundle Workflow (Layer 2)

```
Phase 3 — Content Generation:
1. grove-lessons completes all lessons
2. grove-cards completes flashcard deck
3. grove-assess completes assessments
4. grove-curriculum-scaffolding-auditor runs on complete course
5. If HIGH-severity violations exist:
   - Write violations to scaffolding-violations.log
   - Halt pipeline
   - Return failure status "scaffolding_violations_detected"
   - User must fix violations and re-run orchestrator
6. If MEDIUM-severity violations exist:
   - Log warnings
   - Continue to Phase 4 (bundle assembly)
7. If no violations:
   - Continue to content coverage validation
   - Then proceed to bundle assembly
```

---

## Audit Report Outputs

**Per-lesson audit:** None (inline feedback during generation)

**Full-course audit:** Structured JSON report + markdown summary  
**Location:** `grove/reports/scaffolding/[course-slug]-audit.json`  
**Contents:**
- Violations array with {lesson_id, concept, severity, first_use_line, first_definition_line, section_at_first_use, recommendation, auto_fix_available}
- Summary statistics (courses scanned, violations found, severity distribution)
- Recommended fixes with actionable guidance

**Pre-bundle audit:** `scaffolding-violations.log` in course directory  
**Contents:**
- HIGH-severity violations that blocked bundle creation
- Line-level violation details
- Remediation instructions

---

## Testing the Guardrail

**To test Layer 1 (per-lesson):**
1. Generate a new lesson using grove-lessons
2. Intentionally use a technical term in the "Core idea" without defining it
3. Verify the auditor blocks the lesson and shows violation details
4. Add inline definition
5. Verify the auditor passes

**To test Layer 2 (pre-bundle):**
1. Create a course with existing scaffolding violations (e.g., options-fundamentals before fix)
2. Run grove-course-orchestrator
3. Verify the orchestrator halts at Phase 3 scaffolding audit checkpoint
4. Verify `scaffolding-violations.log` is created with HIGH-severity violations
5. Fix violations
6. Re-run orchestrator
7. Verify bundle assembly succeeds

---

## Remediation Plan for Existing Courses

**Status:** 5/5 sampled courses have violations (14 total courses)

**Next steps:**
1. Run full-course audit on all 14 courses
2. Prioritize HIGH-severity violations (options-fundamentals, options-strategies already identified)
3. Apply fixes (inline definitions, glossary sections, reorder content)
4. Re-run audit to confirm violations cleared
5. Regenerate bundles

**Estimated effort:** 1–2 hours per course × 14 courses = 14–28 hours total

---

## Success Criteria

✅ **Guardrail implemented:** Both layers active in grove-lessons and grove-course-orchestrator  
✅ **Non-negotiable rule added:** Scaffolding audit checkpoint mandatory in orchestrator Phase 3  
✅ **Failure mode documented:** scaffolding_violations_detected with clear recovery path  
✅ **Remediation guidance provided:** Inline definitions, glossary, reorder, forward references  

**Next validation:** Generate a new course using grove-course-orchestrator and verify the scaffolding audit runs and blocks bundle creation if violations are present.

---

## Files Modified

1. `.github/skills/grove-lessons/SKILL.md` — Added "Quality Gate — Prerequisite Scaffolding Audit" section referencing `agents/scaffolding-auditor.md`
2. `.github/skills/grove-course-orchestrator/SKILL.md` — Added scaffolding audit reflection checkpoint in Phase 3, non-negotiable rule, and failure mode referencing `../grove-lessons/agents/scaffolding-auditor.md`
3. `~/.the-assistant/portfolio.json` — Removed grove-curriculum-scaffolding-auditor from skill registry (now an internal agent, not a routable skill)

## Files Created

1. `.github/skills/grove-lessons/agents/scaffolding-auditor.md` — Scaffolding audit agent (moved from `.claude/skills/`)
2. `grove/reports/scaffolding/options-fundamentals-audit.json` — Full audit report for options-fundamentals course
3. `grove/reports/scaffolding/options-fundamentals-summary.md` — Human-readable summary for options-fundamentals
4. `grove/reports/scaffolding/multi-course-audit-2026-06-16.md` — Multi-course audit summary (5 courses sampled)
5. `grove/reports/scaffolding/guardrail-implementation.md` — This document

---

## Appendix — Scaffolding Auditor Agent

**Architecture change (2026-06-16):** Refactored from standalone skill to internal agent

**Original location:** `.claude/skills/grove-curriculum-scaffolding-auditor/SKILL.md` (portfolio entry)  
**New location:** `grove/.github/skills/grove-lessons/agents/scaffolding-auditor.md` (internal agent)

**Rationale:**
- Scaffolding auditor is a quality gate, not a user-facing task
- Always invoked as part of grove-lessons or grove-course-orchestrator workflow
- Similar to the-assistant/agents/critic.md pattern (quality verification)
- Removing from portfolio eliminates routing noise

**Invocation pattern:**
- grove-lessons invokes `agents/scaffolding-auditor.md` after each lesson generation
- grove-course-orchestrator invokes `../grove-lessons/agents/scaffolding-auditor.md` at Phase 3 checkpoint

**Purpose:** Detect prerequisite scaffolding violations in Grove curriculum  
**Algorithm:** 3-phase (concept extraction → violation detection → fix recommendation)  
**Severity heuristic:**
- HIGH: Concept in "Core idea" or "Worked example" before any definition
- MEDIUM: Mid-lesson usage before formal definition
- LOW: Used once informally then defined shortly after

**Outputs:**
- JSON report: `grove/reports/scaffolding/[course-slug]-audit.json`
- Markdown summary: `grove/reports/scaffolding/[course-slug]-summary.md`
- Violations log (pre-bundle gate): `scaffolding-violations.log`
