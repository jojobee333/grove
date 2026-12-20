# Backend Engineering Practicum · From Coding to System Design

**Self-paced course · 24 weeks · 3 hours each week · 72 hours total**

Target a mid-level backend role. Build a local Spring Boot booking service while practicing Python interviews. The [research report](../../research/software-engineering-practicum/04-output/report.md) explains why the plan includes implementation, operation, review and communication.

## Open in Grove

Download [bundle.json](bundle.json) using GitHub’s raw download button. Open [Grove](https://jojobee333.github.io/grove/app/) and choose **Load bundle.json**. Take the diagnostic, open M01 and start L01. Each 360-minute block includes six one-hour sessions over two weeks. The reading takes about 15 minutes.

Use **Code challenges** for Python. Use a local IDE for the Spring Boot project. Open **Reflections** for written prompts and scoring guidance. Take the midpoint after M03 and the final after M06 under **Assessments**. If your deployed version lists only module quizzes, run the branch locally from the repository root with `python -m http.server 8000 --bind 127.0.0.1` and open [the local app](http://127.0.0.1:8000/app/).

## Your first hour

Spend 15 minutes on the diagnostic and the first booking example. Spend 25 minutes solving Two Sum from scratch in Python with two loops. Use the last 20 minutes to try a dictionary and explain why checking for a partner before insertion matters. Test [3, 3] and [3] with target 6.

## Weekly rhythm

1. Spend one hour on Python. In the first week of a block solve the baseline. In the second week optimize it and test it cold.
2. Spend one hour implementing the weekly service change below.
3. Spend one hour verifying the change, revisiting a previous problem and explaining a decision aloud. If the lab overruns, carry it forward and move the dates. Keep the three-hour limit.

The project uses synthetic data. Start with a JDK, Git and a Maven project from [Spring Initializr](https://start.spring.io/). Add a disposable PostgreSQL instance in week 7. Each block has two weeks of work.

## Weeks 1–4 · Specify and test a reservation

A green test can hide a misunderstanding about which seats overlap.

**Checkpoint** — Contract tests and a reviewable Java change

### Define the contract before optimizing

**Python · Hash lookup** — `pair(data)` — Input is a tuple (nums, target). Return indices [i,j] with i < j whose integers sum to target. Prefer the smallest j, then smallest i. Return [] if absent.

- **Week 1** — Take the diagnostic. At [Spring Initializr](https://start.spring.io/) generate Maven, Java 17, Spring Boot, Spring Web. Unzip and run ./mvnw test (Windows PowerShell uses .\mvnw.cmd test). In the generated package, write a JUnit test calling reserve twice on equal but separately constructed slots. Start with a stub returning true. See the second assertion fail.
- **Week 2** — Implement Ledger. Add the other-show test, then change the key to seat alone and watch the test fail. Restore the pair. Record which test caught each mistake.
- **Evidence** — Show three results in sequence — true, false, true — and a passing Maven test run.

### Separate policy from time and storage

**Python · Two pointers** — `almost(s)` — Can this lowercase string become a palindrome by deleting at most one character? Return a boolean.

- **Week 3** — Sketch FREE → HELD → CONFIRMED and HELD → FREE. Write table tests for one nanosecond before, exactly at and after expiry. Test a different owner attempting to confirm.
- **Week 4** — Extract a BookingPolicy with explicit owner and time inputs. Keep holds as a separate domain exercise. The API in the next block sells directly. Review a diff that replaces isBefore with !isAfter and leave a comment with a failing input.
- **Evidence** — Run all cases without sleeping. Demonstrate that a confirmed seat stays occupied after the original hold expires.

Optional Grove review · [test-driven-development-in-python](../test-driven-development-in-python/course.json)

## Weeks 5–8 · Deliver an API and persist its data

HTTP responses and durable records must tell the same story.

**Checkpoint** — A running API, schema and measured query

### Trace a request through Spring MVC

**Python · Stack** — `balanced(s)` — Return whether a string of () and [] is properly nested. Empty is valid.

- **Week 5** — Create a @RestController with a @PostMapping and @RequestBody record. Reject missing or nonpositive show numbers and blank labels. Trim labels and keep case significant. Use the ledger behind a service. Run ./mvnw spring-boot:run locally.
- **Week 6** — Use MockMvc to send invalid JSON, whitespace, a valid request and its duplicate. Check the exact response status and verify invalid requests never reach the service. Trace one request from socket to response in a minute.
- **Evidence** — Save a repeatable 400, 201, 409 sequence for a fresh seat and a diagram showing the write boundary.

### Model durable data and inspect a query plan

**Python · Binary search** — `first_at_least(data)` — Input is a tuple (ids, key). Return the first index with value >= key in a sorted ascending list of integers. Return len(ids) if absent.

- **Week 7** — Add Spring JDBC and the PostgreSQL driver using the same Initializr version. Configure a disposable local database with environment variables. Use JdbcTemplate with placeholders and a fixed demo buyer. Replace the in-memory write. Map the slot conflict to 409. Restart and retry.
- **Week 8** — Seed 10,000 distinct slots across 100 buyers. Capture EXPLAIN (ANALYZE, BUFFERS) on the SELECT before and after adding buyer_recent. Compare returned IDs, rows visited and sort work. Explain whether to keep the index.
- **Evidence** — Show a duplicate rejected after restart and two measured plans with identical results.

Optional Grove review · [enterprise-application-architecture-patterns-under-pressure](../enterprise-application-architecture-patterns-under-pressure/course.json)

## Weeks 9–12 · Handle contention and ambiguous outcomes

Two clients can each see a free seat. A client can also miss the reply after winning it.

**Checkpoint** — A race test and a retry transcript

### Reproduce a race for the last seat

**Python · Sweep line** — `rooms(intervals)` — Return peak simultaneous bookings for unsorted integer intervals [start,end) with start < end. Touching endpoints do not overlap.

- **Week 9** — Use two SQL sessions on a fresh slot. Begin both transactions. Run both reads before writing. Insert in A, issue the insert in B, then commit A. Repeat with rollback on a different slot.
- **Week 10** — In a Java integration test launch two calls on separate connections with a shared start latch. Bound the wait, collect both results and query the committed state. Repeat with distinct seats as a control.
- **Evidence** — Demonstrate one success and one conflict for a shared slot, two successes for separate slots and no hung threads.

### Make a lost response safe to retry

**Python · Recent positions** — `repeat(data)` — Input is a tuple (keys, k). Return whether equal integer keys occur at distinct positions at most k indices apart. k is nonnegative.

- **Week 11** — Add an Idempotency-Key header and a request table keyed by demo buyer and key. Use a transactional service. Save status and booking ID. Simulate dropping the first response in a test by discarding it after commit.
- **Week 12** — Replay the same request twice concurrently, then reuse the key for a changed seat. Inject an exception before commit and verify a later retry succeeds. Explain your chosen retention window.
- **Evidence** — Produce one booking ID across matching attempts, a rejected mismatch and no orphan claim after rollback.

Optional Grove review · [comprehensive-low-level-system-design-patterns](../comprehensive-low-level-system-design-patterns/course.json)

## Weeks 13–16 · Design for load and partial failure

A sale can overload a small service even when average traffic looks safe.

**Checkpoint** — A capacity estimate and a recoverable event flow

### Estimate peak load and bound waiting

**Python · Sliding window** — `peak(data)` — Input is a tuple (times, width). For sorted integer arrival times and positive integer width, return the maximum number in any half-open window [t,t+width). Count duplicates.

- **Week 13** — Draw request threads, connection pool and database. Write down the units and expected bottleneck for a tenfold burst. Choose a queue bound and state what callers see when the bound is reached.
- **Week 14** — Run a local bounded test of 100 requests at concurrency 1, 4 and 8 with fresh seats. Log completions, errors, elapsed time and pool wait if available. Calculate throughput. Change one limit, repeat and compare against your prediction.
- **Evidence** — Record three measured rows, one prediction that could be wrong and a reason to reject or accept more traffic.

### Deliver notifications after commit

**Python · Breadth-first search** — `hops(data)` — Input is a tuple (graph, start, goal). Given directed adjacency lists indexed from zero and valid start and goal, return fewest edges or -1 if unreachable.

- **Week 15** — Create outbox(event_id, booking_id, sent_at) with an event primary key and a unique booking ID for one confirmation per booking. Insert on new success inside the existing transaction. Force rollback and count both tables.
- **Week 16** — Write a manually invoked single worker and a separate fake inbox table. Commit the inbox change independently. Stop after delivery, restart and drain twice. Sketch a bounded retry policy for a permanently failing message.
- **Evidence** — Show zero pending events on rollback, one inbox row after redelivery and a sent timestamp after recovery.

Optional Grove review · [architectural-styles-for-software-systems](../architectural-styles-for-software-systems/course.json)

## Weeks 17–20 · Operate and change the service

A release is only useful if you can tell when it hurts customers and recover.

**Checkpoint** — A measured fault drill and a tested rollout plan

### Diagnose a slow sale

**Python · Heap** — `kth(data)` — Input is a tuple (values, k). Return the kth largest integer including duplicates. Assume 1 <= k <= len(values).

- **Week 17** — Add local timing around the service and repository. Record request ID, status and elapsed time. Keep buyer information out of the log. Use the load driver from the previous module and save a healthy sample.
- **Week 18** — Add a test-only delay while holding a connection. Collect p50, p95, traffic, unexpected errors and pool pressure. Remove the delay and repeat. Write a five-line incident note with impact, timeline, hypothesis, disconfirming evidence and mitigation.
- **Evidence** — Present baseline, fault and recovery samples. Distinguish expected seat conflicts from unexpected failures.

### Ship a backward-compatible change

**Python · Topological order** — `possible(data)` — Input is a tuple (n, edges). Can all n migrations numbered 0 to n-1 run? Each distinct [a,b] requires a before b. Return a boolean.

- **Week 19** — Tag the old version locally. Add the migration and a JUnit integration test that runs the old INSERT with an explicit column list against the new schema. Read a legacy row with the new mapper.
- **Week 20** — Add a clean-build check using ./mvnw verify and a disposable test database. Introduce a failing compatibility test to demonstrate a red build. Restore it. Rehearse reverting just the application while keeping new rows.
- **Evidence** — Show old-write/new-read and new-write/old-read results, a green build and a rollback trigger based on observed failures.

Optional Grove review · [clean-code-mastery](../clean-code-mastery/course.json)

## Weeks 21–24 · Demonstrate independent ownership

An unfamiliar requirement tests whether you can transfer the reasoning to a different system.

**Checkpoint** — A design recording, coding run and evidence-based ownership story

### Defend a design under changing constraints

**Python · Tree traversal** — `depth(tree)` — Return the number of nodes on the longest root-to-leaf path. Empty is [] and a node is [value,left,right]. Depth is below 200.

- **Week 21** — Give a 35-minute design talk for the festival. Spend five minutes clarifying freshness and scale, five estimating, ten tracing reads and writes, ten on failure and five on tradeoffs. Draw one sequence including a cache miss.
- **Week 22** — Change the requirement to all-or-nothing adjacent pairs. Decide where atomicity lives. Acquire both seats in consistent order in one transaction and roll back on any miss. Write a design decision record comparing one database with sharding by seat.
- **Evidence** — Show a rejected partial purchase, a cache outage fallback with a load bound and one measurable trigger for revisiting the design.

### Run a mock loop and repair one weakness

**Python · Dynamic programming** — `ways(n)` — Count ordered sequences of steps of size 1 or 2 that sum to n (0 to 70). The empty sequence counts once.

- **Week 23** — Run a 45-minute Python mock without hints. Use the final drill, then change the allowed steps to 1 and 3. Spend 15 minutes scoring correctness and clarity. In the project hour, design a library lending service with unique copies, renewals and overdue reminders.
- **Week 24** — Record two short ownership stories from real work or clearly labeled practice. Include a disagreement and a mistake. Review the service as a teammate and write one blocking comment and one optional improvement. Repeat your weakest exercise cold with a new input.
- **Evidence** — Save a timed attempt, design sketch, two truthful stories, review comments and a before/after score for the retry.

Optional Grove review · [coding-algorithms-technical-interviews](../coding-algorithms-technical-interviews/course.json)

## Readiness review

Score each area separately. Give yourself 0 for missing evidence, 1 for completing it with help, or 2 for doing it independently and explaining it. Redo the lowest area with a new input after a week. This is a practice rubric, not an employer cutoff.

- Coding — solve a changed prompt, test edge cases and justify time and space.
- Correctness — reproduce a race, a lost response and duplicate delivery with assertions.
- Operations — compare a baseline, a fault and recovery using measured data.
- Design — defend the source of truth, estimate load and adapt to a new constraint.
- Communication — explain personal decisions, a rejected alternative and evidence without inventing results.

## Verify your implementations

After an independent attempt, compare [simple baselines](practice/baselines.py) with [optimized implementations](practice/solutions.py). The inputs for functions taking data are tuples, so use `pair(([3, 3], 6))`. In a checkout, run `python -B practice/check.py` from this course directory. The tests use only the Python standard library. The slow recursive baseline skips the largest example.

## Review log

Keep a row per attempt. Record an actual measurement or failing example. Use the final two columns to plan your next cold attempt.

| Date | Task | Baseline | Change | Evidence | Open question | Retry date |
|---|---|---|---|---|---|---|
| | | | | | | |
