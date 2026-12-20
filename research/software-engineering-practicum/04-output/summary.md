# Mid-level backend engineering — Summary

**Research question** — Which skills should a working developer demonstrate in a coding interview and in a small service?

**Completed** — December 19, 2026

**Confidence** — Medium

## Bottom line

Practice solving an unfamiliar problem in Python and defending a Java service change with evidence. A candidate can demonstrate both skills by explaining the first correct solution, identifying a constraint it fails to meet and showing how the revised version behaves when something goes wrong.

## Key findings

- Both employer guides include coding and system design. Practice choosing a representation, testing a boundary and explaining the cost of the solution. Then change one requirement and decide whether the original design still works (C1, C6).
- A single negative test can reward an implementation that rejects every request. Pair a rejected resale with a valid booking of the same seat at another show. Move the test to two database sessions when the risk is concurrent buyers (C2, C3).
- A lost reply and a duplicated notification have different causes. Repeat a request after a successful purchase and check the returned booking ID. Then interrupt the notification worker after delivery and check the number of visible messages after restart (C4).
- A credible incident explanation connects user impact to a measured change. Compare a healthy run, one injected delay and a recovery run under similar traffic. Explain what else might account for the result and what would trigger a rollback (C5, C6).

## What we don't know

The evidence supports the topics more strongly than the schedule. No source establishes a universal interview cutoff, a required number of exercises or a hiring probability. A local service cannot demonstrate production scale, team leadership or operational experience. The examples use synthetic records and omit payments, authentication infrastructure and multi-region deployment.

## Recommended next steps

Use three one-hour sessions per week. Solve the Python problem first, implement the service change second and use the final hour to test it and explain the decision. Save a failing case and a corrected run. After a week, change the input or failure point and try again without hints. Invite a peer to challenge one design decision before treating the skill as independent.

[Full report](report.md) · [Source register](../01-sources/index.md) · [Claims](../03-synthesis/claims.md)
