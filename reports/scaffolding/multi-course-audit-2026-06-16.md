# Grove Multi-Course Scaffolding Audit

**Audit timestamp:** 2026-06-16  
**Courses scanned:** 5 (sampled from 14 total)  
**Conclusion:** Scaffolding violations are **systemic** across Grove curriculum  

---

## Executive Summary

**Finding:** All 5 sampled courses contain prerequisite scaffolding violations where technical terms, concepts, or domain-specific vocabulary are used in lesson content before being formally defined.

**Severity:** Ranges from MEDIUM to HIGH. HIGH-severity violations occur when core concepts are used in "Worked example" or "Core idea" sections before any definition is provided.

**Root cause:** The grove-lessons skill generates lesson content without checking whether concepts it uses have been defined earlier in the course sequence.

**Recommendation:** Implement a quality gate in the grove-lessons workflow that runs the grove-curriculum-scaffolding-auditor after content generation and before bundle assembly.

---

## Course-by-Course Findings

### 1. options-fundamentals (12 lessons)
**Status:** Full audit completed  
**Violations:** 1 HIGH-severity  
**Details:** See [options-fundamentals-audit.json](./options-fundamentals-audit.json)

**Primary violation:**
- L01 uses "call option" in worked example (line 62) before defining what a "call" is (defined in L02)

---

### 2. options-strategies (12 lessons)
**Status:** L01 sampled  
**Violations:** Multiple HIGH-severity detected  
**Severity:** HIGH

**Violations found in L01:**
- Uses "IV" (implied volatility) throughout (~15+ occurrences) before defining it
- Uses "delta" (line ~39: "5-delta option") without definition
- Uses "bull call spread", "credit spread", "iron condor", "straddle", "strangle" in strategy map table without defining them
- Uses "OTM" (out of the money) without definition

**Context:** L01 is a strategy framework overview lesson. It references multiple advanced concepts that appear later in the course, but provides no inline definitions or forward references.

**Recommended fix:** Add a glossary section at the beginning or inline definitions for first occurrence of each term.

---

### 3. typescript-javascript-course (26 lessons)
**Status:** L01 sampled  
**Violations:** Multiple MEDIUM-severity  
**Severity:** MEDIUM

**Violations found in L01:**
- Uses "JIT compilation" (line ~17) without defining what JIT means
- Uses "polyfill/mock" (line ~28) without explaining what polyfills are
- Uses "tsc" (line ~60) before explaining that it's the TypeScript compiler

**Context:** L01 is an ecosystem overview ("Runtimes, Engines, and Host Environments"). Some forward references are acceptable in overview lessons, but key technical terms should have inline definitions.

**Recommended fix:** Add inline definitions at first use: "JIT (Just-In-Time) compilation", "polyfills (code that provides modern features in older environments)"

---

### 4. rust-for-programmers (27 lessons)
**Status:** L01 sampled  
**Violations:** Multiple MEDIUM-severity  
**Severity:** MEDIUM

**Violations found in L01:**
- Uses "macro" (line ~50: "println! is a macro, not a function") without defining what a macro is
- Uses "crate" in Cargo.toml example without defining the term
- Uses "TOML" without explaining what TOML is (though context suggests it's a config format)

**Context:** L01 is a setup lesson. It introduces concepts that will be explained later, but key terms deserve inline definitions.

**Recommended fix:** Add inline definitions: "macro (code that expands at compile time)", "crate (a Rust package or library)"

---

### 5. python-scripting-best-practices (13 lessons)
**Status:** L01 sampled  
**Violations:** Multiple MEDIUM-HIGH-severity  
**Severity:** MEDIUM-HIGH

**Violations found in L01:**
- Uses "PEP 8", "PEP 257" without explaining what PEPs are
- Uses "flake8", "black", "isort", "pydocstyle", "pyupgrade" (tool names) before explaining their purpose
- Uses "CI", "pre-commit hook" without definition
- Uses "type annotation", "Optional[str]", "str | None" syntax before explaining Python typing
- Uses "strict mode" without explaining what it means in mypy context

**Context:** L01 is a toolchain overview. The lesson explains the tools deeply, but uses terminology before defining it.

**Recommended fix:** Add a "Key terms" section at the top defining PEP, CI, type annotation, etc., OR add inline definitions at first use.

---

## Severity Distribution (sampled courses)

| Severity | Count | Courses |
|----------|-------|---------|
| HIGH | 2 | options-fundamentals, options-strategies |
| MEDIUM-HIGH | 1 | python-scripting-best-practices |
| MEDIUM | 2 | typescript-javascript-course, rust-for-programmers |

---

## Common Violation Patterns

1. **Acronyms used without expansion:** IV, PEP, JIT, CI, TOML, OTM
2. **Technical terms in worked examples before definition:** "call option", "5-delta option"
3. **Tool/library names without purpose explanation:** flake8, black, isort, tsc, Cargo
4. **Domain-specific strategies/patterns without definition:** bull call spread, iron condor, polyfill, macro, crate

---

## Recommended Quality Gate (Guardrail)

**Location:** Add to `grove-lessons` skill after content generation  
**Trigger:** Automatic after each lesson is generated  
**Action:**
1. Run `grove-curriculum-scaffolding-auditor` on the newly generated lesson
2. If HIGH-severity violations detected → fail the generation, show violations, require fix
3. If MEDIUM-severity violations detected → show warnings, allow user to proceed or fix
4. If no violations → continue to next lesson

**Secondary location:** Add to `grove-course-orchestrator` pre-bundle quality gate  
**Trigger:** Before bundle.json assembly  
**Action:**
1. Run full-course audit
2. If any HIGH-severity violations exist → block bundle creation
3. Emit audit report to `grove/reports/scaffolding/[course-slug]-pre-bundle-audit.json`

---

## Estimated Remediation Effort

**Per-course remediation:** 1–2 hours  
- Read audit report
- Apply recommended fixes (inline definitions, glossary sections, forward references)
- Re-run audit to confirm violations cleared

**Total effort (all courses):** 14–28 hours for all 14 courses

**Guardrail implementation:** 2–3 hours  
- Enhance grove-lessons skill with post-generation audit check
- Enhance grove-course-orchestrator with pre-bundle quality gate
- Test on one course end-to-end

---

## Next Steps

1. **Implement guardrail** (Phase 2) — prevent future violations
2. **Remediate existing courses** (Phase 3) — fix all 14 courses systematically
3. **Update Grove documentation** — add scaffolding principles to lesson-writing guide

---

## Appendix — Auditor Configuration Used

```json
{
  "strictness": "medium",
  "auto_fix": false,
  "severity_heuristic": {
    "high": "concept used in 'Core idea' or 'Worked example' before any definition",
    "medium": "concept used in explanation before formal definition section",
    "low": "concept used informally once before formal definition shortly after"
  }
}
```
