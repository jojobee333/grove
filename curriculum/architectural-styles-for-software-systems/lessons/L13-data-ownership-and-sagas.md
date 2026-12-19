# Data Ownership and Sagas

**Module**: M05 · Distributed Data and Consistency · **Type**: applied · **Estimated time**: 30 min
**Outcomes**: O5 · **Atoms**: A119, A120, A121, A122, A123, A124, A125, A126, A127

## Why this matters
When each service owns its data, a business operation can no longer be one database transaction. Sagas are the standard answer and they bring their own problems. Knowing both is outcome O5.

## Prior knowledge check
1. What does ACID consistency mean?
2. Why is a network partition unavoidable?

<details><summary>Answers</summary>

1. A finished transaction leaves the database consistent (A118).
2. Networks can delay or drop messages (A111).
</details>

## Core idea
Database per service means a business transaction spanning services cannot use a local ACID transaction (A119). Two-phase commit is ruled out in saga contexts because it is not an option (A120). A saga is a sequence of local transactions, with completed steps undone by compensating transactions if a later step fails a business rule (A121).

Sagas coordinate in two ways. In choreography services react to each other's events, while in orchestration a central orchestrator tells participants which local transactions to run (A122). In a choreographed order saga, Order Service creates a PENDING order and emits an event, Customer Service reserves credit, and Order Service approves or rejects (A123).

Sagas have costs. Concurrent sagas can cause data anomalies, so developers must add countermeasures that provide isolation (A124). A service must atomically update its database and publish a message, using event sourcing or a transactional outbox (A125). A client that starts a saga needs a way to learn the outcome: respond on completion, return an id to poll, or push an event later (A126). Across partitions serializable isolation fails, but weaker correctness can be restored by compensation after the partition heals (A127).

## Worked example
Illustrative order saga (A123).

Step 1: Order Service creates a PENDING order and emits `OrderCreated` in the same atomic action as its database write, using an outbox (A125).
Step 2: Customer Service reserves credit and emits `CreditReserved`.
Step 3: Order Service approves the order. If credit were insufficient, the order is rejected and any completed steps are compensated (A121).
Step 4: the client received an order id and polls for the final state (A126).
Step 5: if two sagas touch the same credit, a countermeasure such as a semantic lock keeps the result correct (A124).

## Try it
1. Why can a checkout across Orders and Payments not use a local ACID transaction?
2. Name the two coordination styles.
3. List two ways a client learns a saga's outcome.

<details><summary>Solutions</summary>

1. Each service owns its database (A119).
2. Choreography and orchestration (A122).
3. Response on completion, polling with an id, or a pushed event (A126).
</details>

## Common mistakes
- **"Use two-phase commit across services."** It is not an option in saga contexts (A120).
- **"Sagas are isolated like transactions."** Concurrent sagas can cause anomalies and need countermeasures (A124).
- **"Update the database then publish."** The two must happen atomically, via outbox or event sourcing (A125).

## Retrieval practice
1. (Recall) What is a saga?
2. (Why) Why must a service update its database and publish atomically?
3. (Apply) Choose between choreography and orchestration for a flow with a central coordinator. Which fits?

<details><summary>Answers</summary>

1. A sequence of local transactions with compensating transactions for completed steps on failure (A121).
2. Otherwise an event or state change can be lost (A125).
3. Orchestration, where an orchestrator tells participants what to run (A122).
</details>

## Summary & links
- Database per service removes local ACID across services (A119).
- Sagas use compensation (A121).
- Atomic publish and isolation countermeasures are required (A124, A125).

**Atoms**: A119, A120, A121, A122, A123, A124, A125, A126, A127 · ← [Previous](./L12-cap-and-consistency-models.md) · [Next](./L14-decision-records-and-fitness-functions.md) →

Go deeper: [S023 Richardson on sagas](../../research/architectural-styles-for-software-systems/01-sources/web/S023-richardson-saga.md) · [S012 Brewer on CAP](../../research/architectural-styles-for-software-systems/01-sources/papers/S012-brewer-cap-twelve-years.md)
