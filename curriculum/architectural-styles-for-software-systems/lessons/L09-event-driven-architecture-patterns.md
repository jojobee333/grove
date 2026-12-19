# Event-Driven Architecture Patterns

**Module**: M04 · Event and Data Styles · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O4 · **Atoms**: A077, A078, A079, A080, A081, A082, A083, A084

## Why this matters
"Event-driven" is used for several different designs with different costs. Separating them stops teams from adopting a heavy pattern when a light one would do. This is outcome O4.

## Prior knowledge check
1. What is eventual consistency?
2. Name one cost of services across a network.

<details><summary>Answers</summary>

1. Replicas converge over time instead of being identical at once.
2. Failures, latency, consistency (A074).
</details>

## Core idea
Event notification sends events about changes without much caring about the response, expecting no answer or an indirect one (A077). Its weakness is visibility: the overall business flow is not explicit in any program text and is often discoverable only by monitoring a live system (A078). If the sender expects the receiver to act, the event is really a passive-aggressive command and should be sent as a command message (A082).

Event-carried state transfer puts the changed data in the event so receivers keep their own copy and never call the origin system (A079). It brings resilience when the origin is down, lower latency and no query load on it (A080). It costs lots of data and copies, plus extra complexity on receivers that must maintain state (A081).

The broader style, event-driven architecture, uses publish-subscribe: producers emit event streams that consumers handle in near real time through a decoupling broker (A083). Systems built this way must handle guaranteed delivery, event ordering and eventual consistency (A084).

## Worked example
Illustrative: an order system.

Step 1: Orders publishes `OrderPlaced` (id only). Billing and Email react; Orders does not wait (A077).
Step 2: Billing needs the customer address. It either calls Customers each time, or Customers publishes `AddressChanged` carrying the new address so Billing keeps a copy (A079).
Step 3: when Customers is down, Billing still works (A080), but now stores addresses and must keep them up to date (A081).
Step 4: a developer wants to know what happens after `OrderPlaced`; there is no single place to read, so they trace live traffic (A078).
Step 5: `ChargeCard` is sent as an event but expects action; rename it as a command (A082). The broker must now guarantee delivery and ordering (A084).

## Try it
1. Classify: an event includes the full updated address. ____
2. Give one benefit and one cost of state transfer.
3. How do you discover the flow of an event-notification system?

<details><summary>Solutions</summary>

1. Event-carried state transfer (A079).
2. Resilience when the origin is down; more data, copies and receiver complexity (A080, A081).
3. By monitoring a live system; it is not explicit in code (A078).
</details>

## Common mistakes
- **"All events are the same."** Notification and state transfer differ in data and cost (A077, A079).
- **"Events that demand action are fine."** They are passive-aggressive commands; use a command message (A082).
- **"Pub-sub removes ordering worries."** Guaranteed delivery, ordering and eventual consistency must be handled (A084).

## Retrieval practice
1. (Recall) What does event-carried state transfer put in the event?
2. (Why) Why is event notification hard to understand as a flow?
3. (Apply) A sender emits an event and waits for the receiver to act. What should it be?

<details><summary>Answers</summary>

1. The changed data, so receivers keep their own copy (A079).
2. The business flow is not explicit in program text (A078).
3. A command message (A082).
</details>

## Summary & links
- Notification, state transfer and pub-sub differ (A077, A079, A083).
- State transfer buys resilience at a data cost (A080, A081).
- Delivery, ordering and consistency come with the style (A084).

**Atoms**: A077, A078, A079, A080, A081, A082, A083, A084 · ← [Previous](./L08-choosing-monolith-or-microservices.md) · [Next](./L10-cqrs-and-event-sourcing.md) →

Go deeper: [S003 Fowler on event-driven](../../research/architectural-styles-for-software-systems/01-sources/web/S003-fowler-event-driven.md) · [S006 Azure architecture styles](../../research/architectural-styles-for-software-systems/01-sources/web/S006-azure-architecture-styles.md)
