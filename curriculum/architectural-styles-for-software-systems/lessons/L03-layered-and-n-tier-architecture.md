# Layered and N-Tier Architecture

**Module**: M02 · Structural Styles · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O2 · **Atoms**: A028, A029, A030, A031, A032, A033, A034, A035

## Why this matters
Layering is the default structure of most business software and the one every other style is compared with. Knowing what it buys, and where horizontal slicing hurts, lets you read legacy systems and avoid the layer-per-team trap. This is outcome O2.

## Prior knowledge check
1. What is a port or interface in your own words?
2. Name a quality that conflicts with agility (from L02).

<details><summary>Answers</summary>

1. A defined boundary through which one part of a system talks to another.
2. Stability and resiliency (A013).
</details>

## Core idea
A classic layered application has three layers: presentation, domain logic and data access (A028). Layers are logical groupings, not physical tiers, so all three can run on one laptop or be split across machines (A029). The rule that makes it a layering is the dependency direction: presentation depends on domain logic and domain logic depends on data access (A030).

Two benefits follow. Several presentations such as web, mobile, API and CLI can share one domain logic without duplication (A031). And layer boundaries create seams for testing, so the domain logic can be tested apart from the UI and the database using test doubles (A032).

The cost appears with growth and with organisation. Splitting development teams by layer is an anti-pattern because layers interact richly (A033). As an application grows, top-level modules should become domain-oriented and be layered internally (A034). The Azure guide puts the same tradeoff another way: n-tier suits migrating existing layered applications with little change, but horizontal layers make a single feature change touch several layers (A035).

Read together: layering is a good internal discipline and a poor top-level slicing rule for big systems.

## Worked example
Illustrative: a library app has Web, Domain and Data layers.

Step 1: a "renew loan" request arrives at the Web layer, which calls `LoanService.renew(id)` in the domain (A030).
Step 2: `LoanService` applies the rules (maximum renewals) and calls `LoanRepository`.
Step 3: a test replaces `LoanRepository` with an in-memory double and checks the rule without a database (A032).
Step 4: a mobile app is added; it calls the same `LoanService` with no duplicated rule (A031).
Step 5: the library adds fines. A developer must change the Web, Domain and Data layers for one feature (A035). As the code grows, the team groups modules by domain: loans, fines, members, each layered inside (A034).

## Try it
1. Draw the dependency arrows for a three-layer app. Which direction do they run? ____
2. A manager proposes one team per layer. Give the objection in one sentence.
3. Your app has 40 modules in three layers. Propose a regrouping.

<details><summary>Solutions</summary>

1. Presentation to domain to data access, top to bottom (A030).
2. Layers interact richly, so a feature needs all three teams; splitting by layer is an anti-pattern (A033).
3. Group top-level modules by domain and keep layers inside each (A034).
</details>

## Common mistakes
- **"Layers are machines."** It feels right because tiers are physical. Layers are logical groupings; tiers are deployments (A029).
- **"Layers are always enough at the top level."** It feels simple, but a single feature then touches several layers (A035).
- **"Domain logic needs the UI to test."** Layer seams allow tests with doubles (A032).

## Retrieval practice
1. (Recall) What are the three layers of a classic layered application?
2. (Why) Why does n-tier suit migration but hurt feature change?
3. (Apply) You must add a CLI to a web app. What does layering give you?

<details><summary>Answers</summary>

1. Presentation, domain logic and data access (A028).
2. Existing layers move with little change, but horizontal layers force a feature to touch several of them (A035).
3. A shared domain logic used by both presentations without duplication (A031).
</details>

## Summary & links
- Layers are logical; tiers are physical (A029).
- Dependencies run top to bottom (A030) and seams help tests (A032).
- Prefer domain-oriented modules with internal layers as systems grow (A034).

**Atoms**: A028, A029, A030, A031, A032, A033, A034, A035 · ← [Previous](./L02-quality-attributes-and-tradeoff-analysis.md) · [Next](./L04-hexagonal-and-clean-architecture.md) →

Go deeper: [S016 Fowler on presentation, domain, data layering](../../research/architectural-styles-for-software-systems/01-sources/web/S016-fowler-layering.md) · [S006 Azure architecture styles](../../research/architectural-styles-for-software-systems/01-sources/web/S006-azure-architecture-styles.md)
