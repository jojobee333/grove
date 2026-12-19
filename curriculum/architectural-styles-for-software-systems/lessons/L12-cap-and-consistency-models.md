# CAP and Consistency Models

**Module**: M05 · Distributed Data and Consistency · **Type**: core · **Estimated time**: 35 min
**Outcomes**: O5 · **Atoms**: A106, A107, A108, A109, A110, A111, A112, A113, A114, A115, A116, A117, A118

## Why this matters
Once data lives in more than one place, consistency becomes a choice. CAP is the most quoted and most misused summary of that choice. This lesson gives its narrow, precise meaning, which supports outcome O5.

## Prior knowledge check
1. What is eventual consistency?
2. Why does CQRS raise consistency questions?

<details><summary>Answers</summary>

1. Replicas converge over time (L09).
2. Separate models make eventual consistency more likely (A087).
</details>

## Core idea
CAP states that a networked shared-data system can have at most two of consistency, availability and partition tolerance (A106). Brewer later called the "pick two" framing misleading: partitions are rare, the choice varies by subsystem, operation, data or user, and the properties are continuous (A107). During a partition, letting either side update state forfeits consistency, while preserving consistency makes one side unavailable (A108).

Kleppmann tightens the terms. The C in CAP means linearizability and has nothing to do with the C in ACID (A109), where ACID consistency means a finished transaction leaves the database consistent, for example total money unchanged in a transfer (A118). CAP availability requires every request to any non-failing node to get a non-error response, which many highly available systems do not meet (A110). Partition tolerance is not a choice because networks like the internet and datacentres can delay or drop messages (A111). CAP considers only network partitions and ignores node crashes, disk exhaustion and software bugs (A112), and says nothing about latency, which users usually care about more than formal availability (A113).

Vogels frames the practical side: a system that emphasises consistency forces developers to handle writes that fail due to unavailability (A115), while one that emphasises availability may return a read that does not reflect a recently completed write (A116). BASE stands for Basically Available, Soft state, Eventually consistent (A114).

## Worked example
Illustrative linearizability violation (A117).

Step 1: Alice checks a score on one replica and sees the match is over.
Step 2: she tells Bob, who reloads on a lagging replica and still sees the match ongoing.
Step 3: the system returned an older value after a newer one was seen, so it is not linearizable (A117).
Step 4: a CP design would refuse Bob's read during the partition (A108, A115). An AP design returns the stale value (A116).
Step 5: ask the real question: what latency and failure modes matter to users? CAP is silent on latency (A113).

## Try it
1. In one line, what does C mean in CAP? ____
2. Why is "pick two" misleading?
3. A node runs out of disk. Does CAP cover this?

<details><summary>Solutions</summary>

1. Linearizability, not ACID consistency (A109).
2. Partitions are rare, the choice varies, and properties are continuous (A107).
3. No; CAP considers only network partitions (A112).
</details>

## Common mistakes
- **"CAP consistency equals ACID consistency."** They are different notions (A109, A118).
- **"We can choose to drop partition tolerance."** Networks can delay or drop messages, so it is not a choice (A111).
- **"CAP tells us about latency."** It says nothing about latency (A113).

## Retrieval practice
1. (Recall) What does BASE stand for?
2. (Why) Why must consistency-first systems handle failed writes?
3. (Apply) A read returns a value older than one already seen. Which property is violated?

<details><summary>Answers</summary>

1. Basically Available, Soft state, Eventually consistent (A114).
2. During unavailability writes fail and developers must cope (A115).
3. Linearizability (A117).
</details>

## Summary & links
- CAP is narrow: C is linearizability (A109).
- Partition tolerance is forced (A111).
- CAP ignores latency and non-partition faults (A112, A113).

**Atoms**: A106, A107, A108, A109, A110, A111, A112, A113, A114, A115, A116, A117, A118 · ← [Previous](./L11-serverless-and-space-based-architecture.md) · [Next](./L13-data-ownership-and-sagas.md) →

Go deeper: [S012 Brewer on CAP](../../research/architectural-styles-for-software-systems/01-sources/papers/S012-brewer-cap-twelve-years.md) · [S014 Kleppmann on CAP](../../research/architectural-styles-for-software-systems/01-sources/web/S014-kleppmann-cap.md) · [S013 Vogels on eventual consistency](../../research/architectural-styles-for-software-systems/01-sources/web/S013-vogels-eventually-consistent.md)
