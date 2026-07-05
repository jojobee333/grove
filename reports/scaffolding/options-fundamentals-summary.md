# Curriculum Scaffolding Audit: options-fundamentals

**Audit timestamp:** 2026-06-16  
**Strictness:** medium  
**Lessons scanned:** 12  
**Violations found:** 1  

---

## High-severity violations (immediate fix recommended)

### L01 — What an Option Is

**Concept:** call option  
**Issue:** Used in "Worked example" section (line ~62) before being formally defined  
**Current text:**
> AAPL is trading at $175. You buy one **call option** with a strike price of $180, expiring in 30 days, for a premium of $2.00.

**Problem:** The lesson introduces "option" as a general concept (conditional right without obligation), but the worked example uses "call option" as a technical term. The distinction between "call" and "put" is not explained until L02. A beginner reading L01 doesn't know what makes this a "call" specifically.

**Where the concept IS defined:** L02 ("Calls and Puts — The Four Basic Positions")

**Recommended fix:**  
Change the worked example to use generic "option" terminology and add a forward reference:

> AAPL is trading at $175. You buy one **option** with a strike price of $180, expiring in 30 days, for a premium of $2.00. (This is a call option — you'll learn about calls and puts in the next lesson.)

**Impact:** This makes L01 pedagogically clean — it teaches "what an option is" without requiring knowledge of option types. L02 then introduces the call/put distinction.

---

## Summary

✅ **Audit complete**  
✅ **1 violation confirmed** — matches user's reported issue  
✅ **Fix is straightforward** — one sentence change + forward reference  

---

## Next steps

1. **Apply the fix to L01** (auto-fix available — awaiting your confirmation)
2. **Optional:** Scan remaining Grove courses for similar violations using the new `grove-curriculum-scaffolding-auditor` skill
3. **Optional:** Add this check to the Grove quality gate suite so future generated lessons are scanned before bundle creation

---

**Auto-fix mode:** Run this audit again with `--auto-fix` to apply the recommended change to L01 with confirmation gate.
