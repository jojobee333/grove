# Running Subprocesses Safely

**Module**: M05 · Failing Safely · **Type**: applied · **Estimated time**: 30 min
**Outcomes**: O6 · **Atoms**: A123, A124, A125, A126, A127, A128, A129, A130, A131

## Why this matters
Scripts glue programs together, and every `subprocess` call is a place where untrusted text can become a command. Command injection is a classic vulnerability that Python makes easy to avoid. This lesson delivers outcome O6.

## Prior knowledge check
1. What does `check=True` do?
2. What does a subprocess `timeout` do on expiry?

<details><summary>Answers</summary>

1. Raises `CalledProcessError` on a non-zero exit status (A100).
2. Kills the child and raises `TimeoutExpired` (A107).
</details>

## Core idea
Pass subprocess arguments as a sequence, not as one command string (A123). A list is handed to the program as separate arguments, so spaces or punctuation inside a value cannot split it or start a new command. `shell=True` runs the command through `/bin/sh` on POSIX or `COMSPEC` on Windows, and the return code then reflects the shell and not the program (A124). It also exposes you to the attack described next. You do not need `shell=True` to run a batch file or a console executable (A127).

Putting user input into a command string can let an attacker append extra commands (A128). Escaping shell metacharacters stops the extra commands but not argument injection, where the attacker adds extra arguments to the command you intended (A129). Defence is layered. The first defence is to avoid OS commands entirely by using built-in library functions (A130), for example `shutil.copy` instead of `cp`. If you must run a command, use the list form, and validate both the allowed commands and the values of their arguments (A131).

For capturing output, `capture_output=True` captures stdout and stderr and cannot be combined with explicit `stdout` or `stderr` arguments (A125). To merge both streams into one, set `stdout=PIPE` and `stderr=STDOUT` (A126). Combine with `check=True` and a `timeout` (L09) for a call that fails loudly and cannot hang.

## Worked example
Compressing a user-supplied filename.

Unsafe:

```python
import subprocess
subprocess.run(f"gzip {name}", shell=True)
```

If `name` is `data.txt; rm -rf ~`, the shell runs two commands (A128, A124).

Safer:

```python
import subprocess
from pathlib import Path

def compress(name: str) -> None:
    path = Path(name)
    if not path.is_file() or path.name.startswith("-"):
        raise ValueError(f"not a plain file: {name}")
    subprocess.run(
        ["gzip", "--", str(path)],
        check=True,
        capture_output=True,
        text=True,
        timeout=60,
    )
```

The list passes `name` as a single argument (A123). The `--` marker and the check for a leading `-` guard against argument injection, where a name like `-f` would be read as an option (A129, A131). Validation happens before the call (A131). `check=True` raises on failure (A100), `capture_output=True` collects stdout and stderr (A125), and `timeout=60` prevents hanging (A107). Better still, Python's `gzip` module avoids the OS command altogether (A130).

## Try it
1. One blank. Pass subprocess arguments as a ____ rather than one string (A123).
2. Two blanks. Escaping stops extra ____ but not ____ injection (A129).
3. Fresh problem. A script runs `subprocess.run("ls " + path, shell=True)`. Rewrite it safely.

<details><summary>Solutions</summary>

1. Sequence (list).
2. Commands; argument.
3. Use `os.scandir`/`Path(path).iterdir()` (A130), or `subprocess.run(["ls", "--", path], check=True)` after validating `path` (A123, A131).
</details>

## Common mistakes
- **Using `shell=True` for convenience.** It brings shell parsing and injection risk (A124, A128).
- **Trusting escaping alone.** Argument injection survives it (A129).
- **Using a shell for batch files.** It is not required (A127).
- **Combining `capture_output` with explicit `stdout=`.** That combination is not allowed (A125).
- **Ignoring the return code with a shell.** It reports the shell's status (A124).

## Retrieval practice
1. (Recall) How do you merge stderr into stdout in `subprocess.run`?
2. (Why) Why is a list safer than a string?
3. (Apply) Name three layers of defence for a command that takes user input.

<details><summary>Answers</summary>

1. `stdout=PIPE, stderr=STDOUT` (A126).
2. Each element is one argument, so metacharacters cannot start a new command (A123, A128).
3. Avoid the OS command if possible (A130), use structured arguments (A123), and validate commands and values (A131).
</details>

## Summary & links
- List arguments, no shell by default (A123, A124, A127).
- Attackers add commands (A128) or arguments (A129); avoid commands (A130) and validate (A131).
- Capture options and combine with check and timeout (A125, A126).

**Atoms**: A123–A131 · ← [Previous](./L10-retries-backoff-jitter-and-idempotency.md) · [Next](./L12-paths-and-atomic-file-writes.md) →

Go deeper: [S011 subprocess](../../research/python-scripting-best-practices/01-sources/web/S011-subprocess-docs.md) · [S021 OWASP command injection](../../research/python-scripting-best-practices/01-sources/web/S021-owasp-command-injection.md)
