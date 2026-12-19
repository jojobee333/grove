# AI Credits and Budgets: Designing Spend Control

**M05 · Enterprise Policy and Cost** · **applied** · **30 minutes**
**Outcomes**: O5 · **Atoms**: A064, A065, A066, A067, A068, A069, A070, A071, A072, A073

---

## Why this matters

Agents consume resources continuously, and costs that nobody budgets surprise finance. Copilot spend is measured in AI credits, with pooled included usage and budgets at several levels. Understanding the arithmetic and the precedence rules lets you set caps that protect the pool without blocking productive users.

## Prior knowledge check

1. What is the difference between a pooled allowance and a per-user allowance?
2. Why might you want a budget of zero for one person?

<details><summary>Answers</summary>

1. A pooled allowance is shared across users; a per-user allowance is fixed to each.
2. To block spend by one person without removing their license.

</details>

## Core idea

**Unit.** One AI credit equals one cent, so 100 credits equal one US dollar (A064). Each Copilot Business seat contributes 1,900 credits per month to the pool and each Enterprise seat contributes 3,900 (A065). Included credits are pooled at the billing entity level, do not carry over, and reset on the first of each month (A066). Inline code completions and next edit suggestions are not billed and remain unlimited, while chat, the CLI and the cloud agent consume credits (A067).

**Cap arithmetic.** The included usage cap is the sum of licensed credits, so ten Business and five Enterprise seats give 38,500 credits (A070): 10 × 1,900 + 5 × 3,900.

**Budgets.** Spend can be capped at four levels: user-level, cost center, organization and enterprise spending limits (A068). The most specific user-level budget wins, and a cost center budget does not override a user-level budget (A069). A user-level budget of zero dollars blocks credit-consuming features for that user, so it can block one person without removing their license (A071).

**Sandbox compute.** Cloud sandbox compute is billed separately from model usage, with billing starting on November 23, 2026, and separate budgets limit each (A072).

**Unverified.** The relation between the earlier premium requests unit and AI credits is not documented in the billing page, so premium request accounting is unverified as of 2026-12-19 (A073).

Sources: [S009](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S009-ai-credits-billing.md), [S010](../../research/github-copilot-agentic-workflows-governance/01-sources/web/S010-budgets.md).

## Worked example

A company has 40 Business seats and 10 Enterprise seats.

1. Pool: 40 × 1,900 = 76,000; 10 × 3,900 = 39,000; total 115,000 credits, or $1,150 (A064, A065, A070).
2. Reset: unused credits vanish on the first of the month (A066).
3. Control: a cost center budget for the contractors team, and a user-level budget of $0 for one account under investigation (A068, A071).
4. Precedence: a user-level budget wins over the cost center budget (A069).
5. Sandbox compute: add a separate budget, because it is billed separately (A072).

## Try it

a. How many credits do 20 Business seats contribute?
b. Convert 2,500 credits to dollars.
c. A user has a cost center budget of $50 and a user-level budget of $5. What applies?

<details><summary>Answers</summary>

a. 38,000 (A065).
b. $25 (A064).
c. The user-level budget of $5 (A069).

</details>

## Common mistakes

- **Expecting carry-over** (A066).
- **Assuming completions use credits** (A067).
- **Forgetting sandbox compute is separate** (A072).
- **Stating premium request equivalence as fact** (A073).

## Retrieval practice

1. What does one AI credit equal?
2. Which budget wins between cost center and user-level?
3. What happens to unused pooled credits at month end?

<details><summary>Answers</summary>

1. One cent (A064).
2. User-level (A069).
3. They do not carry over and reset on the first (A066).

</details>

## Summary & links

- 1 credit = 1 cent; seats add pooled monthly credits (A064–A066).
- Four budget levels; the user-level one wins (A068, A069).
- Sandbox compute is billed and budgeted separately (A072).
- Premium requests mapping is unverified (A073).

Atoms: A064, A065, A066, A067, A068, A069, A070, A071, A072, A073

Previous: [L10](L10-enterprise-policy-mcp.md) · Next: [L12 Review effort and automations](L12-review-effort-automations.md)
