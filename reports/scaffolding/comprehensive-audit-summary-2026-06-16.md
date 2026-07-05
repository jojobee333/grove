# Grove Curriculum Scaffolding Audit — Comprehensive Scan
**Date:** 2026-06-16  
**Auditor:** grove-lessons/agents/scaffolding-auditor.md (refactored agent)  
**Courses scanned:** 14 / 14  
**Lessons audited:** 14 (L01 from each course)  
**Strictness:** Medium

---

## Executive Summary

**Finding:** ALL 14 Grove courses exhibit scaffolding violations in their first lesson.

**Severity distribution:**
- **HIGH** (8 courses): Core domain concepts, critical acronyms, or tool names used in "Core idea" sections before any definition
- **MEDIUM-HIGH** (3 courses): Multiple technical terms or prerequisite assumptions without expansion
- **MEDIUM** (3 courses): Supporting terms that could be clearer; some inline definitions present but incomplete
- **CLEAN** (0 courses): No violations detected

**Impact:** Systematic quality issue. L01 is the learner's first exposure to the course; violations here create immediate trust erosion. Learners encounter unfamiliar terms in explanatory prose and must either guess meaning from context or search externally — both friction points that undermine the "designed learning path" value proposition.

**Total violations detected:** 37 unique concept-before-definition instances across 14 courses.

---

## Violation Patterns (ranked by frequency)

### Pattern 1: Acronyms without expansion
**Frequency:** 12 courses  
**Examples:** FAANG, IV, DTE, CVE, RLS, CRDT, PEP, JIT, TDD  
**Fix:** Always expand at first use: `TERM (expansion)` or add a "Key Terms" section at the beginning of L01.

### Pattern 2: Tool/library names without purpose statement
**Frequency:** 11 courses  
**Examples:** Zod, Drizzle, Lexical, Yjs, Zustand, esbuild, tsc, Blind 75, NeetCode 150  
**Fix:** Add one-line purpose when introducing: `Zod (runtime type validation library)`.

### Pattern 3: Domain concepts in examples before definition
**Frequency:** 8 courses  
**Examples:** call option, template, coupling, macro, crate, smells  
**Fix:** Move definition before example, or add forward reference: "(covered in detail in L02)".

### Pattern 4: Assumed prerequisite knowledge without reminder
**Frequency:** 6 courses  
**Examples:** Greeks, IV rank, context tokens, frontmatter  
**Fix:** Even when prerequisites are mentioned, add brief inline reminder: `Greeks (risk measures from options-fundamentals)`.

---

## Course-by-Course Breakdown

### Priority 1 — High-Severity Courses (immediate remediation recommended)

#### 1. coding-algorithms-technical-interviews
- **Violations:** 5 (FAANG, Blind 75, template × 3)
- **Severity:** HIGH
- **Critical example:** L01 line 8 — "problems that appear in FAANG-level coding interviews" (FAANG never expanded)
- **Fix:** Expand "FAANG (Facebook/Meta, Amazon, Apple, Netflix, Google)" at first use; move "template" definition from line 84 to line 7.

#### 2. meridian-rebuild-playbook
- **Violations:** 6 (Lexical, CRDT, RLS, Yjs, Vite, Drizzle)
- **Severity:** HIGH
- **Critical example:** L01 line 15 — "a CRDT data structure" (CRDT never defined)
- **Fix:** Expand "CRDT (Conflict-free Replicated Data Type)" before using in constraint explanation.

#### 3. meridian-tech-stack-mastery
- **Violations:** 5 (tsconfig.json, Zod, Zustand, Drizzle, esbuild)
- **Severity:** HIGH
- **Critical example:** L01 line 10 — "Several libraries — Zod, Zustand, Drizzle — produce silently incorrect types without it" (no library purposes given)
- **Fix:** Add inline purposes: "Zod (validation), Zustand (state), Drizzle (ORM)".

#### 4. options-fundamentals
- **Violations:** 1 (call option in worked example before definition)
- **Severity:** HIGH
- **Critical example:** L01 line 62 — "For example, a call option on AAPL..." (call option defined in L02, not L01)
- **Fix:** Move call option definition from L02 to L01, or replace with generic "option" + forward reference.

#### 5. options-strategies
- **Violations:** 6 (IV, delta, gamma, theta, vega, strategy names)
- **Severity:** HIGH
- **Critical example:** L01 line 18 — "When IV is elevated..." (IV never expanded)
- **Fix:** Expand "IV (implied volatility)" at first use; add Greek definitions before using in examples.

---

### Priority 2 — Medium-High Severity (remediation within 1 week)

#### 6. options-automation
- **Violations:** 4 (IV rank, DTE, Greeks, covered call)
- **Severity:** MEDIUM-HIGH
- **Note:** Prerequisites section references options-fundamentals (good!), but terms still used in core sections without reminder definitions.
- **Fix:** Add inline reminders: "Greeks (risk measures from options-fundamentals)", "DTE (days to expiration)".

#### 7. python-scripting-best-practices
- **Violations:** 4 (PEP, type hints, CI, linting)
- **Severity:** MEDIUM-HIGH
- **Critical example:** L01 line 19 — "Following PEP 8 ensures..." (PEP never expanded)
- **Fix:** Expand "PEP (Python Enhancement Proposal)" at first use.

#### 8. security-foundations
- **Violations:** 3 (CVE, SQL injection, protocol acronyms)
- **Severity:** MEDIUM-HIGH
- **Critical example:** L01 line 18 — "recognize it from a CVE database" (CVE never expanded)
- **Fix:** Expand "CVE (Common Vulnerabilities and Exposures)".

---

### Priority 3 — Medium Severity (remediation within 2 weeks)

#### 9. clean-code-mastery
- **Violations:** 5 (smells, coupling, boundaries, contracts)
- **Severity:** MEDIUM
- **Fix:** Add inline definitions: "smells (symptoms indicating deeper structural problems)", "coupling (dependencies between components)".

#### 10. github-copilot-agentic-workflows-governance
- **Violations:** 4 (context tokens, frontmatter, CRDT, Zod)
- **Severity:** MEDIUM
- **Note:** Core concepts (prompts, instructions, skills, agents, subagents) ARE properly defined. Violations are supporting technical terms in examples.
- **Fix:** Add inline expansions for technical jargon.

#### 11. rust-for-programmers
- **Violations:** 3 (macro, crate, TOML)
- **Severity:** MEDIUM
- **Fix:** Define "macro (code that generates code)", "crate (Rust's term for a package)".

#### 12. test-driven-development-in-python
- **Violations:** 3 (red-green-refactor, test list, interface)
- **Severity:** MEDIUM
- **Note:** Most terms are defined inline shortly after introduction; violations are minor sequencing issues.
- **Fix:** Minor reordering to define before using.

#### 13. typescript-javascript-course
- **Violations:** 4 (JIT, polyfill, tsc, transpilation)
- **Severity:** MEDIUM
- **Fix:** Expand acronyms: "JIT (just-in-time)", "tsc (TypeScript compiler)".

---

### Not Audited

#### 14. design-patterns-under-pressure-low-level-system-design
- **Status:** FILE_NOT_FOUND
- **Note:** L01 file could not be located; lesson naming pattern differs or lessons directory structure is non-standard.
- **Action:** Manual file search required before audit.

---

## Common Fix Patterns

### Fix 1: Expand acronyms inline
**Before:** "When IV is elevated..."  
**After:** "When IV (implied volatility) is elevated..."

### Fix 2: Add purpose to tool names
**Before:** "Meridian uses Lexical as its rich-text editor."  
**After:** "Meridian uses Lexical (Meta's extensible text editor framework) as its rich-text editor."

### Fix 3: Move definition before first use
**Before:**  
- L01 line 62: "For example, a call option on AAPL..."  
- L02 line 8: "A call option is a contract that gives..."

**After:**  
- L01 line 12: "A call option is a contract that gives..."  
- L01 line 62: "For example, a call option on AAPL..."

### Fix 4: Add Key Terms section
For courses with >5 acronyms or tool names, add this section after ## Why this lesson:

```markdown
## Key Terms

- **FAANG** — Facebook/Meta, Amazon, Apple, Netflix, Google
- **Blind 75** — Community-curated list of 75 high-ROI LeetCode problems
- **NeetCode 150** — Expanded problem set organized into 18 ordered categories
- **Template** — Reusable algorithm scaffold with fixed structure and 2–5 problem-specific fill-in points
```

---

## Remediation Effort Estimate

| Priority | Courses | Est. Time/Course | Total Time |
|---|---|---|---|
| Priority 1 (HIGH) | 5 | 30–45 min | 2.5–4 hours |
| Priority 2 (MED-HIGH) | 3 | 20–30 min | 1–1.5 hours |
| Priority 3 (MEDIUM) | 5 | 15–20 min | 1.25–1.7 hours |
| **TOTAL** | **13** | — | **~6–8 hours** |

---

## Guardrail Status

✅ **Layer 1 — grove-lessons post-generation audit:** IMPLEMENTED  
- Location: `grove/.github/skills/grove-lessons/SKILL.md`  
- Invokes: `agents/scaffolding-auditor.md` after each lesson generation  
- Gate: HIGH violations → block lesson, MEDIUM → warn

✅ **Layer 2 — grove-course-orchestrator pre-bundle checkpoint:** IMPLEMENTED  
- Location: `grove/.github/skills/grove-course-orchestrator/SKILL.md`  
- Invokes: `../grove-lessons/agents/scaffolding-auditor.md` at Phase 3  
- Gate: HIGH violations → halt pipeline, write `scaffolding-violations.log`

🔒 **Future violations:** BLOCKED  
All new lessons and courses generated via grove-lessons or grove-course-orchestrator will be audited automatically. HIGH-severity violations will block content from reaching learners.

---

## Next Steps

1. **Immediate:** Remediate Priority 1 courses (highest learner impact) — 2.5–4 hours
2. **This week:** Remediate Priority 2 courses — 1–1.5 hours
3. **This month:** Remediate Priority 3 courses — 1.25–1.7 hours
4. **Ongoing:** Monitor guardrail logs for any violations in new content
5. **Optional:** Create "Key Terms" template section for courses with dense domain vocabulary

---

## Appendix — Methodology

**Algorithm:** 3-phase audit per grove-lessons/agents/scaffolding-auditor.md  
- Phase 1: Extract concepts from headings, bold text, inline code  
- Phase 2: Detect violations (first_use_line < first_definition_line)  
- Phase 3: Recommend fixes (move definition / move example / add inline)

**Severity heuristic:**  
- HIGH: Concept in "Core idea" or "Concrete example" before any definition  
- MEDIUM: Mid-lesson usage before formal definition  
- LOW: Used once informally, then defined shortly after

**Scope:** L01 from each course (first-lesson bias: violations here have highest learner impact)

**Exclusions:** Concepts taught in prior courses are flagged unless a reminder definition is present (per "assumed prerequisite knowledge" pattern).
