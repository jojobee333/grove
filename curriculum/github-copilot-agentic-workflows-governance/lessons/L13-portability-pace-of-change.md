# Portability and Pace of Change: Keeping Governance Current

**M06 · Operating Agents Over Time** · **synthesis** · **30 minutes**
**Outcomes**: O6 · **Atoms**: A097, A098, A099, A100, A101, A102, A103, A031

---

## Why this matters

Two forces undermine a governance design after it is written. First, the files and formats you chose behave differently across tools. Second, the product itself changed several times in two months. A durable design assumes both and builds in duplication of critical rules and a dated re-verification routine.

## Prior knowledge check

1. What does "format compatibility" mean for a Markdown file?
2. How often should security guidance be reviewed in a fast-moving product?

<details><summary>Answers</summary>

1. That tools can parse the file; it says nothing about how they act on it.
2. Regularly, on a schedule tied to the product's release cadence.

</details>

## Core idea

**Portability.** AGENTS.md complements README.md by holding build steps, tests and conventions that would clutter a README for human contributors (A098). Many tools listing support for AGENTS.md does not mean they all handle it identically; format compatibility is not behavioural compatibility (A097). Some custom agent profile properties might behave differently or be ignored in different environments (A099). Because Visual Studio ignores AGENTS.md, a team using several tools must duplicate critical rules into the repo-wide instruction file (A100). And a rule that must hold everywhere also needs enforcement, not only text (A031).

**Pace of change.** Copilot in the cloud launched with an update on 2026-10-28, and cloud sandbox billing started on 2026-11-23 (A101). A separate policy for Copilot in GitHub Mobile became generally available on December 18, 2026, after the October consolidation (A102). The practical conclusion: Copilot governance documentation is not stable for a year, as policies and billing changed several times in two months (A103).

Sources: [S023](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S023-agents-md.md), [S003](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S003-what-changed-cloud.md), [S025](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S025-changelog-index.md).

## Worked example

Design a re-verification routine.

1. Baseline: record each claim with the date you verified it, as this course does.
2. Duplicate: copy the three critical rules into `.github/copilot-instructions.md` because Visual Studio ignores AGENTS.md (A100).
3. Test per surface: confirm agent profile properties work in each environment (A099).
4. Schedule: monthly review against the changelog, because changes landed on 2026-10-28, 2026-11-23 and 2026-12-18 (A101, A102, A103).
5. Mark unverified items such as premium request mapping and revisit them (A073, from L11).

## Try it

a. A vendor page lists AGENTS.md support. Why is that not enough to rely on?
b. Name the file you must duplicate critical rules into for Visual Studio users.
c. Write one line of a monthly verification checklist.

<details><summary>Answers</summary>

a. Format compatibility is not behavioural compatibility (A097).
b. `.github/copilot-instructions.md` (A100).
c. Example: "Check the Copilot changelog for policy, billing and review-effort changes since the last dated baseline" (A103).

</details>

## Common mistakes

- **Assuming one file works for every agent** (A097, A100).
- **Assuming profile properties apply everywhere** (A099).
- **Writing governance docs without dates** (A103).
- **Treating unverified items as settled.**

## Retrieval practice

1. When did cloud sandbox billing start?
2. Why duplicate rules into the repo-wide file?
3. What did the changelog show about stability?

<details><summary>Answers</summary>

1. 2026-11-23 (A101).
2. Visual Studio ignores AGENTS.md (A100).
3. Policies and billing changed several times in two months (A103).

</details>

## Summary & links

- AGENTS.md compatibility is not identical behaviour (A097, A098).
- Duplicate critical rules, and enforce them (A100, A031).
- Date every claim and review monthly (A101–A103).

Atoms: A031, A097, A098, A099, A100, A101, A102, A103

Previous: [L12](L12-review-effort-automations.md) · Next: capstone
