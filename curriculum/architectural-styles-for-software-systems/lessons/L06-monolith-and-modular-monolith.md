# Monolith and Modular Monolith

**Module**: M03 · From Monolith to Microservices · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O3 · **Atoms**: A062, A063, A064, A065, A066, A067, A068, A069, A070

## Why this matters
The monolith is the most misjudged style. It is neither a legacy smell nor a trap; many large companies run one on purpose. Learning what makes it fail, and what a modular version fixes, is the basis for the monolith-or-services decision in outcome O3.

## Prior knowledge check
1. Give one cost of a layered architecture at the top level.
2. What is the difference between a logical layer and a physical tier?

<details><summary>Answers</summary>

1. A feature change touches several layers (A035).
2. Layers are logical groupings; tiers are deployments (A029).
</details>

## Core idea
A monolith is a single logical executable that handles requests, runs domain logic, reads and writes the database and builds the views (A062). It can scale horizontally by running many instances behind a load balancer (A063). Its advantages are one repository, one pipeline, one infrastructure, a shared database and direct calls without API versioning or network lag (A066).

Its common frustrations are tied change cycles, eroding modular structure and scaling the whole application rather than the hot parts (A064). A modular monolith responds by being one codebase with enforced component boundaries (A065). The word "enforced" carries the weight, because in practice the module boundaries inside a monolith are easily breached, even though in theory they can be well defined (A070).

Shopify is the case study. It runs one of the largest Ruby on Rails codebases, worked on by more than a thousand developers for over a decade (A069). It hit two tripwires. First, fragility: a tax rate change could break shipping rate tests for no obvious reason (A067). Second, heavy context: a new shipping developer also had to understand orders and payments (A068). Both are symptoms of missing boundaries, which a modular monolith adds without adding a network.

## Worked example
Illustrative: an e-commerce monolith with Orders, Payments and Shipping.

Step 1: all three share a database and call each other directly (A066).
Step 2: a change to tax breaks shipping tests, matching Shopify's first tripwire (A067).
Step 3: the team declares components with public interfaces only and adds a build check that fails when Shipping reads Payments tables (A065, A070).
Step 4: new shipping developers now learn only the Shipping component and its interfaces (A068).
Step 5: scaling stays simple: more instances behind a load balancer (A063). No service discovery, no API versioning, no network lag.

## Try it
1. List three operational advantages of a single deployable.
2. What stops a module boundary from eroding?
3. Map Shopify's two tripwires to symptoms in a codebase you know.

<details><summary>Solutions</summary>

1. One repository, one pipeline and one infrastructure (A066).
2. Enforcement, such as checks that fail on breaches; otherwise boundaries are easily breached (A065, A070).
3. Fragility from unrelated changes breaking tests, and heavy context for newcomers (A067, A068).
</details>

## Common mistakes
- **"A monolith cannot scale."** It can run many instances behind a load balancer (A063).
- **"Modules defined on paper are enough."** Boundaries are easily breached in practice (A070).
- **"Large codebase means bad architecture."** Shopify runs a huge Rails codebase with over a thousand developers (A069).

## Retrieval practice
1. (Recall) What is a modular monolith?
2. (Why) Why do boundaries inside monoliths erode?
3. (Apply) Developers complain a change in tax breaks shipping tests. Which problem is that and what is the fix?

<details><summary>Answers</summary>

1. One codebase with enforced component boundaries (A065).
2. They are easily breached in practice even if well defined in theory (A070).
3. Fragility (A067); add enforced component boundaries (A065).
</details>

## Summary & links
- A monolith is one logical executable and scales by running many instances (A062, A063).
- Its frustrations are tied changes, eroding structure and coarse scaling (A064).
- A modular monolith enforces boundaries (A065).

**Atoms**: A062, A063, A064, A065, A066, A067, A068, A069, A070 · ← [Previous](./L05-pipes-and-filters-and-client-server.md) · [Next](./L07-microservices-and-conways-law.md) →

Go deeper: [S001 Fowler on microservices](../../research/architectural-styles-for-software-systems/01-sources/web/S001-fowler-microservices.md) · [S025 Shopify modular monolith](../../research/architectural-styles-for-software-systems/01-sources/web/S025-shopify-modular-monolith.md) · [S019 Microservice premium](../../research/architectural-styles-for-software-systems/01-sources/web/S019-fowler-microservice-premium.md)
