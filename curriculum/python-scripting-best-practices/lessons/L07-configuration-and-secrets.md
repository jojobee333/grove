# Configuration and Secrets

**Module**: M04 · Configuration, Secrets and Logging · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O4 · **Atoms**: A075, A076, A077, A078, A079, A080, A081, A082, A083, A084, A085, A086, A087, A088, A089

## Why this matters
The same script runs on your laptop, in CI and on a server, each with different paths, hosts and credentials. If those values live in the code, every deployment edits the code, and sooner or later a password lands in git. This lesson starts outcome O4.

## Prior knowledge check
1. Where do results go and where do diagnostics go?
2. What does `type=int` do in argparse?

<details><summary>Answers</summary>

1. Results to stdout, diagnostics to stderr (A064).
2. It converts the argument and rejects non-integer text at parse time (A050).
</details>

## Core idea
Configuration is everything likely to vary between deploys: handles to backing services, credentials for external services and per-deploy values such as the canonical hostname (A075). Storing those as constants in code violates the twelve-factor requirement of strict separation of config from code (A076). The reverse also holds: internal config that does not vary between deploys, such as how modules are wired together, is best kept in code (A077).

There are two common homes for external config. Twelve-factor guidance prefers environment variables, each one an independent control (A079). Config files outside version control are an improvement over constants but are easy to check in by mistake and tend to scatter across places and formats (A078). Grouping config into named environments such as development and production does not scale as deploys multiply (A080).

For a script, a layered design works well: built-in defaults, an optional TOML file, environment variables, then command-line flags, with later layers winning. TOML is read with `tomllib`, added to the standard library in Python 3.11 (A084). `tomllib.load(fp)` requires a file opened in binary mode (A081), and an invalid document raises `TOMLDecodeError`, a subclass of `ValueError` (A082). The standard library cannot write TOML, so writing needs a third-party package (A083).

**Secrets** are config with a blast radius. Secrets shared across services make it hard to identify where a compromise or leak began (A085). Centralizing secret storage reduces sprawl and allows uniform lifecycle, access and auditing policies (A089). Access should be limited with fine-grained policies scoped to what each workload needs (A086), and provisioning and rotation should be automated to remove error-prone manual steps (A087). A secrets manager also becomes an availability dependency, so its outage degrades dependent services (A088).

For a small script that means: read the secret from the environment or a secret store at runtime, never put it in source or a committed file, never log it, and give each script its own credential.

## Worked example
A script that needs a database URL, a timeout and an API token:

```python
import os
import tomllib
from pathlib import Path

DEFAULTS = {"timeout": 10, "db_url": "sqlite:///local.db"}

def load_config(path: Path | None = None) -> dict:
    cfg = dict(DEFAULTS)
    if path and path.exists():
        with path.open("rb") as fh:          # binary mode (A081)
            cfg.update(tomllib.load(fh))
    if "FETCH_DB_URL" in os.environ:
        cfg["db_url"] = os.environ["FETCH_DB_URL"]
    return cfg

def get_token() -> str:
    token = os.environ.get("FETCH_API_TOKEN")
    if not token:
        raise SystemExit("FETCH_API_TOKEN is not set")
    return token
```

Defaults live in code because they do not vary between deploys (A077). Per-deploy values come from a file or the environment (A079). The file is opened with `"rb"` as `tomllib.load` requires (A081), and a malformed file raises `TOMLDecodeError`, which `main()` can catch as a `ValueError` and report with a data-error exit code (A082). The token is never a constant (A076) and is not written to the log. If this script ran under a secrets manager, that dependency would be a place it can fail at startup (A088).

## Try it
1. One blank. `tomllib.load` needs a file opened in ____ mode (A081).
2. Two blanks. Twelve-factor guidance stores config in ____ variables rather than ____ in code (A076, A079).
3. Fresh problem. A teammate commits `config.local.toml` containing an API key. List two actions.

<details><summary>Solutions</summary>

1. Binary.
2. Environment; constants.
3. Treat the key as leaked and rotate it (A087); move secrets to the environment or a secret store and keep local config files untracked (A078, A089).
</details>

## Common mistakes
- **Hard-coding per-deploy values.** It breaks strict separation of config and code (A076).
- **Moving everything to the environment.** Config that never varies is clearer in code (A077).
- **Relying on named environments for every case.** They multiply as deploys grow (A080).
- **Reusing one secret across scripts.** A leak becomes impossible to trace (A085).
- **Trying to write TOML with `tomllib`.** It only reads (A083).

## Retrieval practice
1. (Recall) Which Python version added `tomllib`?
2. (Why) Why are config files outside version control still risky?
3. (Apply) Where do you put a retry count and where do you put an API token?

<details><summary>Answers</summary>

1. 3.11 (A084).
2. They are easy to check in by mistake and scatter across formats (A078).
3. The retry count in defaults in code or a config file (A077); the token in the environment or a secret store (A079, A089).
</details>

## Summary & links
- Config varies by deploy (A075); keep it out of code (A076) but keep non-varying wiring in code (A077).
- Environment variables are the preferred home (A079); files help but are risky (A078, A080); `tomllib` reads TOML (A081–A084).
- Secrets need separation, scoping, rotation and awareness of availability (A085–A089).

**Atoms**: A075–A089 · ← [Previous](./L06-output-streams-exit-codes-and-typer.md) · [Next](./L08-logging-for-scripts.md) →

Go deeper: [S015 Twelve-factor config](../../research/python-scripting-best-practices/01-sources/web/S015-twelve-factor-config.md) · [S016 OWASP secrets](../../research/python-scripting-best-practices/01-sources/web/S016-owasp-secrets-management.md) · [S017 tomllib](../../research/python-scripting-best-practices/01-sources/web/S017-tomllib-docs.md)
