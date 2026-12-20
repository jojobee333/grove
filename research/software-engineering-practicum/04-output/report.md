# From a coding exercise to ownership

A candidate needs to make reasoning visible. Amazon describes a mix of coding, design and behavioral evaluation. Microsoft also emphasizes technical problem solving and design (S001, S012). A short algorithm drill can expose how someone chooses a representation and tests it (S011). The same question reappears when the developer must choose a durable identity for a seat. A test that checks a resale but misses the next show can pass for the wrong reason (S002, S005).

Move that decision across a process boundary. A database can reject a second booking even if both clients observed a free seat. A lost reply opens a different question about whether the original request succeeded. Record the operation identity and outcome together. Use the query plan to understand read cost separately from write correctness (S004, S006, S007).

A notification adds another boundary. The outbox preserves pending work, while a duplicate consumer call still needs a safe outcome (S008). Load can make delays and retries amplify one another. Measure what the user experiences, locate the saturated resource and repeat the experiment with one change (S003, S009).

Finally, review the feature from the perspective of an older client and a teammate responsible for rollback (S002, S010). Defend the design under a changed requirement and describe one result with real evidence. A strong quiz result alone leaves these abilities unmeasured.

## M01 · Specify and test a reservation

A green test can hide a misunderstanding about which seats overlap. Collect evidence through the following deliverable — Contract tests and a reviewable Java change. (S002, S005, S011)

## M02 · Deliver an API and persist its data

HTTP responses and durable records must tell the same story. Collect evidence through the following deliverable — A running API, schema and measured query. (S005, S006, S007, S011)

## M03 · Handle contention and ambiguous outcomes

Two clients can each see a free seat. A client can also miss the reply after winning it. Collect evidence through the following deliverable — A race test and a retry transcript. (S004, S006, S011)

## M04 · Design for load and partial failure

A sale can overload a small service even when average traffic looks safe. Collect evidence through the following deliverable — A capacity estimate and a recoverable event flow. (S004, S008, S009, S011)

## M05 · Operate and change the service

A release is only useful if you can tell when it hurts customers and recover. Collect evidence through the following deliverable — A measured fault drill and a tested rollout plan. (S002, S003, S009, S010, S011)

## M06 · Demonstrate independent ownership

An unfamiliar requirement tests whether you can transfer the reasoning to a different system. Collect evidence through the following deliverable — A design recording, coding run and evidence-based ownership story. (S001, S002, S009, S011, S012)

[Evidence register](../01-sources/index.md) · [Limitations](../02-analysis/gaps.md)
