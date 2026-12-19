# monkeypatch, tmp_path and Markers

**Module**: M02 · The pytest Toolkit · **Type**: applied · **Estimated time**: 30 min
**Outcomes**: O3 · **Atoms**: A015, A016, A017, A018, A019, A020, A021

## Why this matters
Tests that depend on your real environment variables, working directory or installed tools are the first ones to turn flaky. The built-in fixtures in this lesson isolate those dependencies, so you can run the red-green loop anywhere. That serves outcome O3.

## Prior knowledge check
1. How does pytest inject a fixture into a test?
2. What does `parametrize` do?

<details><summary>Answers</summary>

1. By matching the test function's parameter names to fixture names (A010).
2. Runs one test function once per supplied tuple (A013).
</details>

## Core idea
The `monkeypatch` fixture helps you safely set or delete an attribute, a dictionary item or an environment variable, or modify `sys.path` for importing (A015). The key word is safely: all modifications are undone after the requesting test function or fixture has finished (A016). Nothing leaks into the next test.

By default monkeypatch is strict about typos: the `raising` parameter determines whether a KeyError or AttributeError is raised when the target of a set or delete operation does not exist (A018). That means a misspelled attribute name fails loudly instead of silently patching nothing.

The documentation gives the typical use: there is an API call or database connection you will not make for a test, but you know what the expected output should be (A015). You patch the function that would make the call and let the rest of the code run unchanged.

The `tmp_path` fixture solves a different problem. It provides a temporary directory unique to each test function, as a `pathlib.Path` object (A017). Code that reads or writes files can use it without touching the real disk, and two tests never share files.

Finally, markers organise a suite. pytest markers set metadata on test functions; plugins can use them, and they are commonly used to select tests on the command line with the `-m` option (A019). One limitation: marks can only be applied to tests and have no effect on fixtures (A020).

Finally, a practical setup note: install your application and pytest into a virtual environment. The documentation says not to work around protections with `--break-system-packages`, which can break tools of your operating system; create a virtual environment instead (A021).

## Worked example
Test-drive `get_api_url()`, which reads an environment variable with a default. This example is illustrative.

Step 1, red: the test uses monkeypatch to set the variable (A015).

```python
import os

def get_api_url():
    return os.environ.get("API_URL", "https://example.test")

def test_reads_api_url_from_environment(monkeypatch):
    monkeypatch.setenv("API_URL", "http://localhost:9000")
    assert get_api_url() == "http://localhost:9000"

def test_falls_back_to_default(monkeypatch):
    monkeypatch.delenv("API_URL", raising=False)
    assert get_api_url() == "https://example.test"
```

Step 2: in the second test, `raising=False` says it is fine if the variable is missing (A018). Without it, deleting a missing variable raises a KeyError.

Step 3: the first test's change is undone when it finishes (A016), so the second test starts from a clean environment.

Step 4: a file-writing function uses `tmp_path` (A017):

```python
import json

def save_settings(path, data):
    path.write_text(json.dumps(data))

def test_save_settings_writes_json(tmp_path):
    target = tmp_path / "settings.json"
    save_settings(target, {"debug": True})
    assert json.loads(target.read_text()) == {"debug": True}
```

Step 5: select tests with a marker (A019). Register `slow` in `pytest.ini` under `markers`, decorate a test with `@pytest.mark.slow`, and run `pytest -m "not slow"`.

## Try it
1. One blank. Set a variable for one test: `monkeypatch.____("API_URL", "x")`.
2. Two blanks. A test needs a file `notes.txt` in a unique folder: `def test_write(____): f = ____ / "notes.txt"`.
3. Fresh problem. Write a test showing that a monkeypatched attribute on `os.path` is restored after the test, using two tests.

<details><summary>Solutions</summary>

1. `setenv` (A015).
2. `tmp_path` in the signature and `tmp_path` in the body (A017).
3. In test A call `monkeypatch.setattr(os.path, "sep", "|")` and assert it; in test B assert `os.path.sep != "|"`. The second passes because the change is undone (A016).
</details>

## Common mistakes
- **"A marker on a fixture will apply to every test using it."** It feels plausible because both are decorators. Marks can only be applied to tests and have no effect on fixtures (A020).
- **"A missing attribute is silently skipped."** monkeypatch raises KeyError or AttributeError by default when the target does not exist, which is how it catches typos (A018).
- **Installing into the system Python.** Create a virtual environment instead of using `--break-system-packages` (A021).

## Retrieval practice
1. (Recall) What happens to monkeypatch changes after the test finishes?
2. (Why) Why is `tmp_path` safer than writing to a fixed `test_output/` folder?
3. (Apply) You want to skip slow tests locally. Which marker and which command-line option do you use?

<details><summary>Answers</summary>

1. They are undone (A016).
2. Each test gets a unique temporary directory, so tests cannot share or overwrite files (A017).
3. Mark them, for example `@pytest.mark.slow`, and run `pytest -m "not slow"` (A019).
</details>

## Summary & links
- monkeypatch safely sets or deletes attributes, dict items and environment variables (A015) and undoes every change (A016).
- By default a missing target raises, which catches typos (A018).
- `tmp_path` gives each test its own temporary directory (A017).
- Markers select tests with `-m`; they do not apply to fixtures (A019, A020).
- Use a virtual environment (A021).

**Atoms**: A015, A016, A017, A018, A019, A020, A021 · ← [Previous](./L03-fixtures-and-parametrization.md) · [Next](./L05-test-double-taxonomy-and-the-two-schools.md) →

Go deeper: [S006 monkeypatch](../../research/test-driven-development-in-python/01-sources/web/S006-pytest-monkeypatch.md) · [S007 tmp_path](../../research/test-driven-development-in-python/01-sources/web/S007-pytest-tmp-path.md) · [S008 markers](../../research/test-driven-development-in-python/01-sources/web/S008-pytest-markers.md)
