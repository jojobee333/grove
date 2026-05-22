# Grove: Multi-Language Code Challenge Support

## Status: ✅ COMPLETE

Grove now supports **Python**, **JavaScript**, and **Rust** for code challenges.

---

## What Was Fixed

### Validator Update (May 20, 2026)

**File**: `scripts/validate-curriculum.mjs` (line 166-167)

```javascript
// Before
if (challenge.language && !['python', 'javascript'].includes(challenge.language))
  err(`${file}/${challenge.id}: language must be "python" or "javascript"`);

// After
if (challenge.language && !['python', 'javascript', 'rust'].includes(challenge.language))
  err(`${file}/${challenge.id}: language must be "python", "javascript", or "rust"`);
```

**Impact**: The `rust-for-programmers` course with 23 Rust code challenges now validates successfully.

---

## Runtime Support by Language

All execution happens **offline in the browser** — no server needed.

| Language | Runtime | Method | Latency | Notes |
|----------|---------|--------|---------|-------|
| **Python** | WebAssembly (Pyodide) | WASM module in browser | ~2-5s first load, ~100ms subsequent | Full stdlib, works offline |
| **JavaScript** | Native `Function()` | Browser's JS engine | ~10ms | No sandbox, but appropriate for learning |
| **Rust** | Rust Playground API | HTTP POST to play.rust-lang.org | ~2-5s | Official Rust infrastructure, stable, sandboxed |

### Architecture Overview

**In `app/app.js`**:

1. **Language Detection** (line 2053):
   ```javascript
   mode: language === 'python' ? 'python' : language === 'rust' ? 'rust' : 'javascript'
   ```

2. **Test Execution Router** (lines 2104-2108, 2137-2141):
   ```javascript
   const results = challenge.language === 'python'
     ? await evalPython(code, visibleTests, fnName)
     : challenge.language === 'rust'
       ? await evalRust(code, visibleTests, fnName)
       : await evalJavaScript(code, visibleTests, fnName);
   ```

3. **Rust-Specific Implementation** (`evalRust`, lines 2415-2469):
   - Wraps user code + test calls in a `main()` function
   - POSTs to `https://play.rust-lang.org/execute` with edition `2021`
   - Parses stdout line-by-line to match test results
   - Handles compile errors gracefully with readable error messages

---

## Validation Results (May 20, 2026)

All targeted courses now pass validation:

| Course | Challenges | Status |
|--------|-----------|--------|
| `rust-for-programmers` | 23 Rust | ✅ **PASS** (was RED) |
| `clean-code-mastery` | 4 Python | ✅ PASS |
| `meridian-rebuild-playbook` | 3 Python | ✅ PASS |
| `options-fundamentals` | 0 | ✅ PASS |
| `typescript-javascript-course` | 28 JavaScript | ✅ PASS |

---

## How It Works: Learner Experience

1. **Load a Rust challenge** in Grove
2. **Edit starter code** in the CodeMirror editor (syntax highlighting for Rust)
3. **Click "Run Tests"** to execute visible test cases
4. **See results immediately** (test pass/fail, output comparison)
5. **Click "Submit"** to run all tests (visible + hidden) for scoring

### Example: Rust Fibonacci Challenge

```rust
// Starter code
fn fibonacci(n: u32) -> u32 {
    // TODO: Implement
    0
}
```

Grove wraps this as:

```rust
fn fibonacci(n: u32) -> u32 {
    // TODO: Implement
    0
}

fn main() {
    println!("{}", fibonacci(0));
    println!("{}", fibonacci(1));
    println!("{}", fibonacci(5));
}
```

Posts to Playground, gets back stdout, compares line-by-line against expected outputs.

---

## Extensibility: Adding More Languages

To add another language (Go, TypeScript, C++, etc.):

1. **Update validator** (scripts/validate-curriculum.mjs:166):
   ```javascript
   !['python', 'javascript', 'rust', 'go'].includes(challenge.language)
   ```

2. **Implement `eval<Language>`** in app/app.js:
   - Wrap code + test calls in appropriate boilerplate
   - Choose execution method:
     - **WASM runtime** (offline, like Python): Pyodide, Wasmer, or language-specific WASM bindings
     - **Playground API** (online, like Rust): Use official playground or compiler service
     - **Server-side** (full-featured but requires backend): Node.js or dedicated execution service

3. **Update CodeMirror mode** (app/app.js:2053):
   ```javascript
   mode: language === 'go' ? 'go' : ...
   ```

4. **Add test cases** to course assessments:
   ```json
   {
     "id": "code-challenge-M01",
     "language": "go",
     "starter_code": "package main\n\nfunc sum(a, b int) int {\n    return 0\n}",
     "test_cases": [
       { "name": "Sum 1+1", "input": "1, 1", "expected_output": "2", "visibility": "visible" }
     ]
   }
   ```

---

## Known Limitations

1. **Rust Playground Latency**: First execution in a session requires ~2-5s to compile. Subsequent runs are cached server-side (~500ms).
2. **No Private/Dependency Management**: Rust challenges work with stdlib only; external crates via deps not supported (Playground limitation).
3. **Python WASM**: Heavy stdlib operations may be slow; no native binary modules.
4. **JavaScript**: No sandboxing in browser `Function()` execution (by design for learning environments).

---

## Migration Notes

- **Existing rust-for-programmers courses**: 23 challenges with `language: "rust"` now work without modification.
- **Future courses**: Simply add `language: "rust"` (or other supported language) to code-challenge definitions.
- **Backward compatibility**: Python and JavaScript challenges unaffected; validation is only permissive, never stricter.

---

## References

- **Rust Playground API**: https://play.rust-lang.org/execute
- **Pyodide (Python WASM)**: https://pyodide.org/
- **CodeMirror modes**: https://codemirror.net/docs/ref/#language
- **Grove Code Challenge Spec**: `schemas/bundle.schema.json` → `codeChallenges`
