# Microservices and Conway's Law

**Module**: M03 · From Monolith to Microservices · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O3 · **Atoms**: A071, A072, A073, A074, A075, A076, A021, A022, A023, A024, A025, A026, A027

## Why this matters
Microservices are as much an organisational choice as a technical one. Conway's Law explains why: the shape of your teams leaks into the shape of your software. Understanding both together lets you judge when services help and when they only add distance, which is outcome O3.

## Prior knowledge check
1. What does a modular monolith enforce?
2. Name one Shopify tripwire.

<details><summary>Answers</summary>

1. Component boundaries inside one codebase (A065).
2. Fragility, or heavy context for a new developer (A067, A068).
</details>

## Core idea
Microservices decompose an application into small autonomous services, each owning one business capability within a bounded context and its own data (A071). Each microservice is a firm module boundary, so services can use different languages and be run by different teams (A072). Fowler and Lewis list nine characteristics, including organization around business capabilities, decentralized data management, design for failure and evolutionary design (A073). Adrian Cockcroft at Netflix described the approach as fine grained SOA (A075), and the word itself was chosen as a name by a group of architects in May 2012 after a workshop near Venice in May 2011 (A076). The price is complexity in service discovery, data consistency and distributed system management (A074).

Conway's Law explains the organisational half. It comes from a 1968 Datamation article and was named by Fred Brooks in The Mythical Man-Month (A021). A compiler written by one team tends to be one-pass, while the same compiler split across two teams tends to be two-pass (A022). The practical consequences: small teams of a dozen or two will produce a monolith, and that is fine (A023).

You can respond three ways: ignore the law, accept it, or deliberately alter the organisation structure (A027). The Inverse Conway Maneuver does the last, restructuring teams into small long-lived business-capability teams to shape the software they produce (A024). Two bad structures to avoid: organising teams by technical layer produces presentation, domain and data layering, which hurts because features need close collaboration across layers (A025), and splitting teams by lifecycle activity creates many hand-offs between idea and production (A026).

## Worked example
Illustrative: a 40-person retail company.

Step 1: three teams exist: front end, back end, database. Every feature needs all three, so hand-offs dominate (A025).
Step 2: leadership applies the Inverse Conway Maneuver and forms three long-lived teams: Catalogue, Checkout and Fulfilment (A024).
Step 3: each team owns its code and its data, so services follow the team lines (A071).
Step 4: Checkout calls Fulfilment over a network, which adds discovery and consistency work the monolith never had (A074).
Step 5: a thirteen-person startup would skip all of this: a small team produces a monolith, and that is fine (A023).

## Try it
1. A team of ten asks to adopt microservices to "scale". Give the Conway-based first response.
2. Which of three responses to Conway's Law is the Inverse Conway Maneuver? ____
3. Name two costs of microservices in operations.

<details><summary>Solutions</summary>

1. Small teams produce a monolith and that is fine (A023).
2. Deliberately altering the organisation structure (A024, A027).
3. Service discovery, data consistency or distributed system management (A074).
</details>

## Common mistakes
- **"Microservices are just small services."** The definition also includes owning a business capability and its own data (A071, A073).
- **"Conway's Law is only a joke."** It has a 1968 source and a compiler example (A021, A022).
- **"Teams by layer is cleaner."** It forces cross-layer collaboration for each feature (A025).

## Retrieval practice
1. (Recall) What is the Inverse Conway Maneuver?
2. (Why) Why do microservices bring complexity?
3. (Apply) A single team splits a compiler across two teams. What does Conway predict?

<details><summary>Answers</summary>

1. Restructuring teams into small long-lived business-capability teams to shape the software they produce (A024).
2. Service discovery, data consistency and distributed system management (A074).
3. A two-pass design instead of one-pass (A022).
</details>

## Summary & links
- Microservices own a capability and its data (A071).
- Conway's Law links team structure to software structure (A021).
- Small teams yield monoliths, which is fine (A023).

**Atoms**: A071, A072, A073, A074, A075, A076, A021, A022, A023, A024, A025, A026, A027 · ← [Previous](./L06-monolith-and-modular-monolith.md) · [Next](./L08-choosing-monolith-or-microservices.md) →

Go deeper: [S001 Fowler on microservices](../../research/architectural-styles-for-software-systems/01-sources/web/S001-fowler-microservices.md) · [S021 Fowler on Conway's Law](../../research/architectural-styles-for-software-systems/01-sources/web/S021-fowler-conways-law.md)
