# Evidence for a backend engineering practicum

The [source register](../01-sources/index.md) identifies the evidence below. The [24 teaching examples](atoms.json) retain their lesson IDs and include original exercise constraints. The six conclusions below are the research findings.

## Claim 1 — Coding and system design appear in both employers’ interview guidance


**Confidence** — Strong

**Supported by** — S001 (Amazon SDE II coding and design), S012 (Microsoft algorithms and distributed systems), S011 (algorithm analysis methods).

**Contradicted by** — None identified.

**Caveats** — The two employers do not establish a common level or score. The language choices and schedule are learner preferences.

**Answers** — Q1

## Claim 2 — A reviewer can check a booking rule by testing both the rejected request and a similar valid one


**Confidence** — Moderate

**Supported by** — S002 (review of behavior and tests), S005 (repeatable web-layer tests).

**Contradicted by** — None identified.

**Caveats** — The seat example is an original application. A passing mock request leaves durability untested.

**Answers** — Q2, Q3

## Claim 3 — A local database can expose a race that sequential API tests miss


**Confidence** — Moderate

**Supported by** — S006 (concurrent transactions and conflicting inserts), S005 (scope of web tests), S007 (query-plan inspection).

**Contradicted by** — None identified.

**Caveats** — Use independent PostgreSQL sessions and record the isolation level. Query plans explain work, while committed rows establish the outcome.

**Answers** — Q2

## Claim 4 — Recovering a purchase after a lost response and suppressing duplicate notifications require separate checks


**Confidence** — Moderate

**Supported by** — S004 (caller intent and replay), S008 (outbox delivery can repeat).

**Contradicted by** — None identified. The sources cover different stages of the same operation.

**Caveats** — A fake inbox demonstrates local deduplication only. An external provider would need a separate delivery agreement.

**Answers** — Q2, Q3

## Claim 5 — A controlled fault and a recovery run can show how a service behaves under pressure


**Confidence** — Moderate

**Supported by** — S003 (latency, traffic, errors and saturation), S009 (overload behavior), S010 (staging compatible changes).

**Contradicted by** — None identified.

**Caveats** — A local workload cannot establish production capacity. Similar timing changes can have different causes.

**Answers** — Q2, Q3

## Claim 6 — A design defense and a reviewable change give complementary evidence of ownership


**Confidence** — Moderate

**Supported by** — S001 (specific examples of decisions and outcomes), S002 (design, tests and maintainability), S012 (technical reasoning).

**Contradicted by** — None identified.

**Caveats** — This assessment design is a recommendation. A rehearsal cannot establish experience operating a real service.

**Answers** — Q1, Q3

## Claims map

| Research question | Claims | Confidence |
|---|---|---|
| Q1 · Which capabilities overlap across employer guidance? | C1, C6 | Strong for coding and design, moderate for the assessment format |
| Q2 · Which failures can be reproduced cheaply? | C2, C3, C4, C5 | Moderate |
| Q3 · How should a learner demonstrate ownership? | C2, C4, C5, C6 | Moderate |
