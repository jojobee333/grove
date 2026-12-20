# Mid-level backend engineering — Full report

December 19, 2026 · 12 web sources · 0 papers · Medium confidence

## Executive summary

A working developer should be able to solve a bounded problem independently, explain a design decision and demonstrate how a change behaves under failure. Use timed Python exercises to assess coding and one evolving Java reservation service to assess engineering judgment. The hiring guides agree on the importance of coding and design. The particular sequence of service exercises is a curriculum recommendation with more limited evidence (C1, C6, S001, S012).

## Research question & scope

Which skills should a working developer demonstrate in a coding interview and in a small service? The learner has three hours a week for 24 weeks, familiarity with Java and SQL and a preference for Python in interviews. The practice target is a mid-level backend role.

## Background and context

A learner who recognizes the right multiple-choice answer may still struggle to implement the solution. This course separates recognition, independent implementation and explanation. One recurring business rule makes it possible to revisit the same decision as the system gains new failure modes.

## Findings

### M01 · Specify and test a reservation

A reviewer needs a test that distinguishes two plausible implementations. If the only assertion checks that a second sale fails, an implementation that blocks every later sale of that seat can pass. Book that seat at another performance and require success. This makes the identity of a reservation observable in the test (C2, S002, S005).

### M02 · Deliver an API and persist its data

A web test can show that an invalid label gets the expected response. Verifying a successful booking after restart requires a durable record. For an ordered history query, compare returned IDs before comparing plans. The correct output and the cost of retrieving it are separate observations (C2, C3, S005, S007).

### M03 · Handle contention and ambiguous outcomes

Let two independent sessions see the same available slot before writing. Record both outcomes and inspect the final committed row. Repeat with a rollback by the first writer. Then discard the response from a successful purchase and repeat the request with the same identifier. The first experiment tests competing operations. The second tests whether a caller can recover the result of one operation (C3, C4, S004, S006).

### M04 · Design for load and partial failure

After the service accepts a booking, a worker may deliver its confirmation twice if the first acknowledgment is lost. Give the notification a stable event identifier and count visible messages after recovery. Measure how much pending work accumulates when incoming traffic exceeds completions. A reliable booking path can coexist with a growing delivery backlog (C4, C5, S008, S009).

### M05 · Operate and change the service

Compare latency, traffic, errors and resource saturation over matched windows. Delay one test operation, repeat the workload and then remove the delay. A change in latency alongside a full pool suggests a follow-up measurement of waiting time. For a schema change, show the old reader working with new data and explain when rollback remains possible (C5, S003, S009, S010).

### M06 · Demonstrate independent ownership

Ask the learner to implement a changed problem, defend a design under a new constraint and describe a decision with verifiable evidence. A requirement to sell adjacent seats together exposes whether the design can avoid partial purchases. In a review, request the smallest test that would catch an incomplete implementation. Grade the reasoning and the evidence separately (C1, C6, S001, S002, S011, S012).

## Contradictions & limitations

### Contradictions and complications

The two [tensions](../02-analysis/contradictions.md) concern scope. Timed coding leaves little room for a multi-version rollout experiment, so evaluate them in different sessions. Request replay and downstream redelivery occur at separate boundaries, so one successful retry cannot establish both properties. No unresolved direct disagreement emerged (C1, C4, C5, S001, S004, S008, S010).

### What this research cannot answer

These sources cannot predict hiring outcomes or establish a universal score. Local measurements do not establish production capacity. The exercises exclude payments, authentication infrastructure, multi-region deployment and senior leadership. A peer review and a fresh problem can help assess transfer. Real operational experience requires evidence from work in a real environment.

## Conclusion

Demonstrate a correct implementation, an explicit tradeoff and a failure you can reproduce and explain. The employer evidence is strongest for coding and system design. Confidence in the particular teaching sequence is moderate because the sources do not compare alternative schedules (C1–C6).

## Recommendations

Keep an evidence log with the changed requirement, failing case, corrected result and remaining risk. Revisit the weakest area cold. Use measured project results only when describing the project and distinguish simulations from workplace experience.

## Methodology

The review compared public employer guidance, a university algorithm syllabus, first-party engineering guides and a practitioner description of staged change. It grouped evidence by the six [themes](../02-analysis/themes.md) and checked each [claim](../03-synthesis/claims.md) against the source register. The sample is purposive. It excludes leaked questions and anecdotal hiring thresholds. Original lab scenarios illustrate the findings.

## Sources

Publication dates were not recorded in the original register. Each row links to the underlying source.

| ID | Title | Author or organization | Date | Type |
|---|---|---|---|---|
| S001 | [SDE II interview preparation](https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep) | Amazon | Unrecorded | web |
| S002 | [Code review](https://google.github.io/eng-practices/review/reviewer/looking-for.html) | Google | Unrecorded | web |
| S003 | [Monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/) | Google SRE | Unrecorded | web |
| S004 | [Making retries safe](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) | AWS | Unrecorded | web |
| S005 | [Testing the web layer](https://spring.io/guides/gs/testing-web) | Spring | Unrecorded | web |
| S006 | [Transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html) | PostgreSQL | Unrecorded | web |
| S007 | [Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) | PostgreSQL | Unrecorded | web |
| S008 | [Transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) | AWS | Unrecorded | web |
| S009 | [Handling overload](https://sre.google/sre-book/handling-overload/) | Google SRE | Unrecorded | web |
| S010 | [Parallel change](https://martinfowler.com/bliki/ParallelChange.html) | Martin Fowler | Unrecorded | web |
| S011 | [Algorithm lectures](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/) | MIT 6.006 | Unrecorded | web |
| S012 | [Technical interviewing](https://careers.microsoft.com/v2/global/en/hiring-tips/technical-interviewing) | Microsoft | Unrecorded | web |
