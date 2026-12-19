# Code Review Effort and Automations: Cost That Scales with Triggers

**M06 · Operating Agents Over Time** · **applied** · **30 minutes**
**Outcomes**: O6 · **Atoms**: A087, A088, A089, A090, A091, A092, A093, A094, A095, A096

---

## Why this matters

Cost does not scale with headcount; it scales with triggers. A review that fires on every push and an automation that fires on every issue can consume a pool quickly. The December 2026 code review changes put effort levels and dollar estimates in your hands, and a scheduled change on January 14, 2027 will alter the default.

## Prior knowledge check

1. What is the arithmetic for monthly cost if each of 400 events costs $1.50?
2. Why might a trigger fire many times for one pull request?

<details><summary>Answers</summary>

1. 400 × $1.50 = $600.
2. Each push to the pull request can trigger an automatic review.

</details>

## Core idea

**Review effort.** Copilot code review averages an estimated $0.25 in AI credits at Lite, $1.50 at Balanced and $10 at Max per review (A087). Adaptive review effort never selects a level above the maximum review effort set for the enterprise, organization or repository (A088). On January 14, 2027 GitHub's built-in default review effort changes from Balanced to Adaptive, applying only when no other setting sets the level (A089). Each additional review, including automatic reviews of new pushes, uses credits again, so cost scales with pushes rather than pull requests (A090). Review settings saved during preview now apply even in organizations that had preview features turned off, so those reviews might use more AI credits (A104). Secret Protection AI Scan in code review is off by default, is enabled under Copilot, Code review settings, and uses Secret Protection AI credits (A096).

**Automations.** Copilot automations can trigger on a schedule, an issue being created, a pull request being opened, a pull request being synchronized or an issue status change (A092). They are available only in private or internal repositories, and any user with write access can create one (A093). An optional AI-credit limit can be set per automation, which stops a frequently firing trigger from draining the pool (A091). Personal automations use the creator's identity and billing, while shared automations use Copilot's identity, are billed to the organization and need an extra review (A094).

**Worked cost.** 400 monthly pull requests at Balanced cost about $600, but if Adaptive escalated 10 percent to Max those 40 reviews alone cost about $400 (A095).

Sources: [S020](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S020-code-review-changelog.md), [S017](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S017-automations.md).

## Worked example

Estimate and cap a team's review spend.

1. Baseline: 400 pull requests × $1.50 = $600 (A087).
2. Push multiplier: if each pull request averages 2.5 pushes and all are reviewed, count reviews, not pull requests (A090): 1,000 reviews × $1.50 = $1,500.
3. Risk: Adaptive could escalate (A095); set a maximum review effort of Balanced so Adaptive cannot exceed it (A088).
4. Date: note that the default changes on January 14, 2027 (A089); set effort explicitly before then.
5. Automations: give a new-issue triage automation an AI-credit cap (A091).

## Try it

a. What does a maximum review effort of Balanced do to Adaptive?
b. Which automations may a user with write access create, and where?
c. Who is billed for a shared automation?

<details><summary>Answers</summary>

a. Adaptive never selects a level above Balanced (A088).
b. Any user with write access may create one, in private or internal repositories (A093).
c. The organization (A094).

</details>

## Common mistakes

- **Counting pull requests instead of reviews** (A090).
- **Leaving effort on the default** just before it changes (A089).
- **Skipping per-automation caps** (A091).
- **Forgetting preview settings now apply** (A104).

## Retrieval practice

1. What is the estimated average cost of a Max review?
2. When does the default effort change and to what?
3. Which repositories support automations?

<details><summary>Answers</summary>

1. About $10 (A087).
2. January 14, 2027, from Balanced to Adaptive (A089).
3. Private or internal repositories only (A093).

</details>

## Summary & links

- Effort estimates: $0.25 Lite, $1.50 Balanced, $10 Max (A087).
- Cost scales with pushes (A090); Adaptive is capped by maximum effort (A088).
- Per-automation credit caps protect the pool (A091).
- Default changes on 2027-01-14 (A089).

Atoms: A087, A088, A089, A090, A091, A092, A093, A094, A095, A096, A104

Previous: [L11](L11-ai-credits-budgets.md) · Next: [L13 Portability and pace of change](L13-portability-pace-of-change.md)
