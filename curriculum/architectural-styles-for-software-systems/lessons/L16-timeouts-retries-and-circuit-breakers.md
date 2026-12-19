# Timeouts, Retries and Circuit Breakers

**Module**: M07 · Failure and Observability · **Type**: applied · **Estimated time**: 35 min
**Outcomes**: O7 · **Atoms**: A157, A158, A159, A160, A161, A162, A163, A164, A165, A166, A167, A168, A169, A170, A171, A172

## Why this matters
Distributed styles fail in new ways, and the usual defences can themselves cause outages. Timeouts, retries and circuit breakers are the core toolkit for outcome O7.

## Prior knowledge check
1. What does "design for failure" mean in microservices?
2. What is a cascading failure?

<details><summary>Answers</summary>

1. Expect dependencies to fail and handle it (A073).
2. One failing service exhausting its callers' resources (A166).
</details>

## Core idea
A timeout is the maximum time a client waits, and without one slow calls hold memory, threads, connections and ports (A157). Partial failure means some percentage of requests succeed, while transient failure lasts a short period (A158). Retries let clients survive these failures but add load to a system that may already be overloaded (A159). Capped exponential backoff increases the delay between retries up to a maximum (A161), and jitter is a random delay that spreads bursts of retries so clients do not retry in lockstep (A160).

Retries multiply. A five-deep call stack with three tries at each layer multiplies load 243 times at the database (A162), so for low-cost operations, retry at a single point in the stack (A163). Choose a timeout by picking an acceptable false-timeout rate such as 0.1 percent and using the matching downstream latency percentile, p99.9 (A164). Timeouts that include connection setup can fire after deployments when new TLS connections take longer than a 20 ms timeout (A165).

A circuit breaker handles the other side. Many callers on an unresponsive supplier can exhaust critical resources and cause cascading failures (A166). A breaker wraps a protected call, monitors failures, and moves between closed, open and half-open states (A167). In a simple example it uses a 0.01 second invocation timeout and trips at a failure threshold of 5 (A168). After the reset timeout an open breaker allows one trial call, the half-open state (A169). It reduces resources tied up in likely-to-fail operations and avoids loading a struggling server (A172). A monitor should alert when a breaker trips (A170). The drawback is modal behaviour that is hard to test and can lengthen recovery, so a local token bucket limiting retries is an alternative (A171).

## Worked example
Illustrative: service A calls B, which calls C, which calls a database.

Step 1: each layer retries three times. A single user request becomes 3 x 3 x 3 x 3 x 3 = 243 calls at the database (A162).
Step 2: the team keeps retries only at the outermost layer (A163).
Step 3: they set the timeout at p99.9 downstream latency for a 0.1 percent false-timeout rate (A164).
Step 4: retries use capped exponential backoff with jitter to avoid lockstep (A160, A161).
Step 5: a breaker on the call to C trips after 5 failures; after the reset timeout it lets one trial call through (A168, A169), and an alert fires when it trips (A170).

## Try it
1. Compute load multiplication for a four-deep stack with two tries per layer. ____
2. Why add jitter to backoff?
3. Describe the three breaker states.

<details><summary>Solutions</summary>

1. 2 x 2 x 2 x 2 = 16 times at the bottom; the same logic as the 243 example (A162).
2. It spreads bursts so clients do not retry in lockstep (A160).
3. Closed (calls flow), open (calls blocked), half-open (one trial call) (A167, A169).
</details>

## Common mistakes
- **"Retries are always safe."** They add load to an already overloaded system (A159).
- **"Retry at every layer for resilience."** Retries multiply (243x); retry at one point (A162, A163).
- **"Breakers need no monitoring."** A monitor should alert when one trips (A170).

## Retrieval practice
1. (Recall) What does the half-open state allow?
2. (Why) Why can a timeout including connection setup fail after a deployment?
3. (Apply) Pick a timeout for a 0.1 percent false-timeout rate. Which percentile?

<details><summary>Answers</summary>

1. One trial call after the reset timeout (A169).
2. New TLS connections can take longer than a short timeout (A165).
3. p99.9 of downstream latency (A164).
</details>

## Summary & links
- Timeouts stop slow calls from holding resources (A157).
- Retries multiply load and need jitter and backoff (A160-A162).
- Breakers stop cascades and need alerting (A166, A170).

**Atoms**: A157, A158, A159, A160, A161, A162, A163, A164, A165, A166, A167, A168, A169, A170, A171, A172 · ← [Previous](./L15-strangler-fig-and-migration.md) · [Next](./L17-monitoring-and-observability.md) →

Go deeper: [S017 AWS timeouts, retries and jitter](../../research/architectural-styles-for-software-systems/01-sources/web/S017-aws-timeouts-retries-jitter.md) · [S024 Fowler on circuit breakers](../../research/architectural-styles-for-software-systems/01-sources/web/S024-fowler-circuit-breaker.md)
