# GitHub Agentic Workflows: Natural-Language Automation with Least Privilege

**M03 · Bounding and Enforcing the Agent** · **core** · **25 minutes**
**Outcomes**: O3 · **Atoms**: A045, A046, A047, A048, A049

---

## Why this matters

Not every agent runs as a pull-request author. Some run as repository automation: triaging issues, summarizing activity, proposing fixes on a schedule. GitHub Agentic Workflows (gh-aw) put that automation in GitHub Actions with a design that matches the principle you applied in lessons L05 and L06: the agent reads, and a separate, sanitized step writes.

You will explain how a Markdown workflow becomes an Actions workflow, why safe outputs exist, and which options reopen the trust boundary.

## Prior knowledge check

1. What is a GitHub Actions workflow file?
2. Why would you want an automation to have read-only access by default?

<details><summary>Answers</summary>

1. A YAML file under `.github/workflows` that runs jobs on events or schedules.
2. If the automation is manipulated, read-only access limits the damage.

</details>

## Core idea

An **agentic workflow** is AI-powered repository automation defined in natural-language Markdown and executed by an AI engine in GitHub Actions (A045). You author Markdown with frontmatter; the `gh aw compile` command turns it into a hardened `.lock.yml` Actions workflow that embeds the frontmatter and loads the Markdown body at runtime (A046).

The generated agent job is read-only by default. The recommended write path is **sanitized safe outputs** that create issues, comments and pull requests without giving the agent direct write access (A047). The agent proposes; a constrained step applies the change.

Direct write permissions and custom jobs remain possible, but they form separate trust boundaries that must be reviewed on their own (A049).

Example: an Issue Clarifier workflow triggers on opened issues, reads with read-only permissions and requests an `add-comment` safe output when the issue is unclear (A048).

Sources: [S021](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S021-gh-aw-overview.md).

## Worked example

Design a weekly "stale dependency" reporter.

1. Define the Markdown: a schedule trigger, read permissions, a goal "list dependencies more than two major versions behind".
2. Choose the write path: a safe output that opens an issue (A047), not a token with `issues: write` (A049).
3. Compile with `gh aw compile` and commit both the Markdown and the `.lock.yml` (A046).
4. Review: put the workflow paths under CODEOWNERS (L06).

Outcome: if the dependency metadata contains hidden instructions, the agent still has no write token to misuse.

## Try it

a. What does `gh aw compile` produce?
b. Why prefer safe outputs over a write permission?
c. You add a custom job with `contents: write`. What changes in your review?

<details><summary>Answers</summary>

a. A hardened `.lock.yml` Actions workflow (A046).
b. The agent never holds a direct write token; changes are sanitized and constrained (A047).
c. It is a separate trust boundary that needs its own review (A049).

</details>

## Common mistakes

- **Treating the Markdown as the whole workflow.** The `.lock.yml` is what runs (A046).
- **Granting write permission for convenience** (A049).
- **Skipping review of custom jobs** (A049).

## Retrieval practice

1. What is an agentic workflow?
2. What is the default permission of the generated agent job?
3. What is the recommended write path?

<details><summary>Answers</summary>

1. AI-powered repository automation defined in Markdown and run by an AI engine in Actions (A045).
2. Read-only (A047).
3. Sanitized safe outputs (A047).

</details>

## Summary & links

- gh-aw automation is Markdown compiled to `.lock.yml` (A045, A046).
- Read-only agent job plus safe outputs is the default design (A047).
- Direct writes and custom jobs need separate review (A049).

Atoms: A045, A046, A047, A048, A049

Previous: [L06](L06-rulesets-codeowners-tokens.md) · Next: [L08 Prompt injection and the lethal trifecta](L08-lethal-trifecta.md)
