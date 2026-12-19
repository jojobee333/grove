# CQRS and Event Sourcing

**Module**: M04 · Event and Data Styles · **Type**: core · **Estimated time**: 35 min
**Outcomes**: O4 · **Atoms**: A085, A086, A087, A088, A089, A090, A091, A092, A093, A094, A095, A096, A097

## Why this matters
CQRS and event sourcing are often sold together and adopted together, yet they are independent and expensive. Separating them, and knowing when each is justified, is outcome O4.

## Prior knowledge check
1. What are the three event-driven patterns in L09?
2. What does CRUD store?

<details><summary>Answers</summary>

1. Event notification, event-carried state transfer, publish-subscribe (A077, A079, A083).
2. Only the latest state (A095).
</details>

## Core idea
CQRS splits the conceptual model into a command model for updates and a query model for display (A085). It does not require events: it only means separate data structures for reading and writing (A086). The price is consistency: separate read and write models raise consistency questions and make eventual consistency more likely (A087). Fowler advises applying it only to specific portions of a system within a bounded context, not the whole system (A088), and reports that most CQRS cases he has met went badly (A089).

Event sourcing records every state change as an event so state can be rebuilt by replaying the events (A090). The event store is the system of record, the authoritative source of current state (A091). Rehydration derives current state by replaying an entity's event stream (A092). Because replay is costly, systems keep materialized views, read-only projections optimised for querying (A093), and snapshots that store state at a point in the log (A094).

The benefit over CRUD is history. CRUD stores only the latest state, so history is lost unless an audit mechanism is added, which event sourcing provides naturally (A095). The problems are replay depending on outside systems, changing event schemas and perceived added complexity (A096). Adopt event sourcing only when auditability and historical reconstruction justify its complexity (A097).

## Worked example
Illustrative bank-account service.

Step 1: the command side records `Deposited(50)` and `Withdrew(20)` in an event store, the system of record (A090, A091).
Step 2: to show a balance, the service replays events for that account, which is rehydration (A092).
Step 3: replay is slow for old accounts, so snapshots store the balance every 100 events (A094).
Step 4: a read model, a materialized view, holds balances for the dashboard (A093); it lags slightly, so eventual consistency appears (A087).
Step 5: auditors can ask what the balance was on any date, which CRUD cannot answer without extra tooling (A095). The team applies CQRS only to accounts, not to the whole system (A088).

## Try it
1. Is a system with separate read and write tables CQRS even if it has no events? ____
2. What problem do snapshots solve?
3. List two event-sourcing problems.

<details><summary>Solutions</summary>

1. Yes; CQRS means separate structures for reading and writing and does not require events (A086).
2. They avoid replaying every event by storing state at a point in the log (A094).
3. Replay depending on outside systems, changing event schemas, perceived complexity (A096).
</details>

## Common mistakes
- **"CQRS needs event sourcing."** It only needs separate read and write structures (A086).
- **"Apply CQRS everywhere."** Use it only in specific portions within a bounded context (A088).
- **"Event sourcing is a default."** Adopt only when auditability and history justify the complexity (A097).

## Retrieval practice
1. (Recall) What is the event store in event sourcing?
2. (Why) Why does CQRS raise consistency questions?
3. (Apply) A product needs full audit history of every change. Which pattern fits, and what is the cost?

<details><summary>Answers</summary>

1. The system of record and authoritative source of current state (A091).
2. Separate read and write models make eventual consistency more likely (A087).
3. Event sourcing, with cost in complexity, schema change and replay (A095, A096, A097).
</details>

## Summary & links
- CQRS and event sourcing are separate (A086, A090).
- CQRS suits narrow portions only (A088, A089).
- Event sourcing buys history for complexity (A095, A097).

**Atoms**: A085, A086, A087, A088, A089, A090, A091, A092, A093, A094, A095, A096, A097 · ← [Previous](./L09-event-driven-architecture-patterns.md) · [Next](./L11-serverless-and-space-based-architecture.md) →

Go deeper: [S004 Fowler on CQRS](../../research/architectural-styles-for-software-systems/01-sources/web/S004-fowler-cqrs.md) · [S029 Azure event sourcing](../../research/architectural-styles-for-software-systems/01-sources/web/S029-azure-event-sourcing.md)
