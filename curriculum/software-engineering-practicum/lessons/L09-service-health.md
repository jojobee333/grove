# Diagnose a slow sale

M05 · Weeks 17–18 · 15 minutes of reading within six hours of practice · C5 and C1

## Why this matters

A release is only useful if you can tell when it hurts customers and recover. Present baseline, fault and recovery samples. Distinguish expected seat conflicts from unexpected failures.

## Prior knowledge check

Before opening the prior solution, reconstruct hops(data) on paper. Name the condition that made it correct. Revisit this check from the last block. Show zero pending events on rollback, one inbox row after redelivery and a sent timestamp after recovery.

Which four signals describe a service under load? Write your prediction and one example that would prove it wrong.

## Core idea

Measure user-visible delay, volume, errors and resource pressure over the same time window before assigning a cause. Which comparison helps isolate time spent waiting for a connection? Compare pool checkout duration with SQL execution duration under the same workload. ([S003](https://sre.google/sre-book/monitoring-distributed-systems/), [S009](https://sre.google/sre-book/handling-overload/))

## Worked example

A sample of 100 completed requests has 94 at 40 ms, five at 800 ms and one at 2000 ms. The nearest-rank p95 is observation 95, or 800 ms. The median is 40 ms. At the same time, connections in use rise from 2 of 8 to 8 of 8. That suggests waiting for connections. It cannot tell you whether a slow query or a long transaction held them.

Instrument queue wait separately from query execution. Introduce a known delay inside a test transaction, then move it outside the transaction. Compare wait times with the same offered load.

### A second problem in Python

Open **CC09** under Code challenges. Implement **kth(data)**. Input is a tuple (values, k). Return the kth largest integer including duplicates. Assume 1 <= k <= len(values).

```python
def kth(data):
    """Input is a tuple (values, k). Return the kth largest integer including duplicates. Assume 1 <= k <= len(values)."""
    pass

# Two examples to check in a local Python file
assert kth(([9, 4, 8], 2)) == 8
assert kth(([3, 3, 1], 2)) == 3
```

**First pass.** Sort a copy descending and index it. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** Take the second largest of [9, 4, 8, 8]. Keep 4 and 9, then evict 4 when 8 arrives. The last 8 can replace the other 8 without changing the result. The retained root is 8. Verify with a descending sort and count duplicates.

**Optimization.** Keep the largest k values in a min-heap. Its root is the smallest retained value. O(n log(k+1)) time, O(k) space. Useful when k is small. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 17 · Establish the baseline

1. **Python, 60 minutes.** Read the example, write a baseline and run the visible tests. Add a third case designed to catch your first mistake. Explain the result without looking at the editor.
2. **Java project, 60 minutes.** Add local timing around the service and repository. Record request ID, status and elapsed time. Keep buyer information out of the log. Use the load driver from the previous module and save a healthy sample.
3. **Review, 60 minutes.** Which comparison helps isolate time spent waiting for a connection? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 18 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. Change the requirement to kth distinct largest and construct a case where duplicates change the result.
2. **Project, 60 minutes.** Add a test-only delay while holding a connection. Collect p50, p95, traffic, unexpected errors and pool pressure. Remove the delay and repeat. Write a five-line incident note with impact, timeline, hypothesis, disconfirming evidence and mitigation.
3. **Evidence, 60 minutes.** Present baseline, fault and recovery samples. Distinguish expected seat conflicts from unexpected failures. Save your results for the next lesson. Spend the remaining time on a cold retry or a brief review recording.

## Common mistakes

A dashboard of successful calls alone can look faster when the slowest calls time out. In the Python exercise, check your reasoning against this question as well. Why keep a min-heap for the k largest measurements?

## Retrieval practice

Close the code and answer aloud. What extra measurement distinguishes a slow query from waiting to start one? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** Measure checkout delay and SQL execution separately and correlate them by request ID.

## Summary & links

- **Service.** Latency, traffic, errors and saturation.
- **Algorithm.** The root is the smallest retained value and the next candidate for eviction.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S003](https://sre.google/sre-book/monitoring-distributed-systems/), [S009](https://sre.google/sre-book/handling-overload/) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A017 and A018.
