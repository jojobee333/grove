# Estimate peak load and bound waiting

M04 · Weeks 13–14 · 15 minutes of reading within six hours of practice · C5 and C1

## Why this matters

A sale can overload a small service even when average traffic looks safe. Record three measured rows, one prediction that could be wrong and a reason to reject or accept more traffic.

## Prior knowledge check

Before opening the prior solution, reconstruct repeat(data) on paper. Name the condition that made it correct. Revisit this check from the last block. Produce one booking ID across matching attempts, a rejected mismatch and no orphan claim after rollback.

What units enter the average concurrency estimate? Write your prediction and one example that would prove it wrong.

## Core idea

Throughput measures completed work per unit time. In a stable system, average work in flight equals throughput times mean time in the system. Why can the required pool size differ from average concurrent requests? A request may hold a connection for only part of its lifetime. ([S009](https://sre.google/sre-book/handling-overload/))

## Worked example

A sale admits 120 requests per second. Each spends a mean of 250 ms in the service, including 50 ms holding a database connection. Expect 120 × 0.25 = 30 requests in flight and 120 × 0.05 = 6 busy connections on average. Six connections leave no margin for bursts. A pool of 12 has a theoretical ceiling of 240 requests per second at that hold time if each request checks out once. CPU or locks may limit throughput sooner.

If 300 arrive each second and 240 finish, a queue grows by 60 per second. After ten seconds 600 requests are waiting unless something limits admission.

### A second problem in Python

Open **CC07** under Code challenges. Implement **peak(data)**. Input is a tuple (times, width). For sorted integer arrival times and positive integer width, return the maximum number in any half-open window [t,t+width). Count duplicates.

```python
def peak(data):
    """Input is a tuple (times, width). For sorted integer arrival times and positive integer width, return the maximum number in any half-open window [t,t+width). Count duplicates."""
    pass

# Two examples to check in a local Python file
assert peak(([1, 2, 4], 3)) == 2
assert peak(([5, 5, 5], 1)) == 3
```

**First pass.** Try a window at each arrival and scan all timestamps. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** Use [1, 2, 4, 4] and width 3. On seeing the first 4, remove 1 because the difference equals the width. Keep 2. The next 4 increases the live count to three. Equal timestamps represent distinct arrivals and must remain in the count.

**Optimization.** As the right edge grows, discard arrivals at least width behind it. Each index leaves at most once. O(n) time and O(1) extra space. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 13 · Establish the baseline

1. **Python, 60 minutes.** Read the example, write a baseline and run the visible tests. Add a third case designed to catch your first mistake. Explain the result without looking at the editor.
2. **Java project, 60 minutes.** Draw request threads, connection pool and database. Write down the units and expected bottleneck for a tenfold burst. Choose a queue bound and state what callers see when the bound is reached.
3. **Review, 60 minutes.** Why can the required pool size differ from average concurrent requests? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 14 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. Compute the earliest timestamp of a busiest window anchored at an arrival. State how you handle ties.
2. **Project, 60 minutes.** Run a local bounded test of 100 requests at concurrency 1, 4 and 8 with fresh seats. Log completions, errors, elapsed time and pool wait if available. Calculate throughput. Change one limit, repeat and compare against your prediction. Give every call its own key. Use a fixed-size Java executor with one blocking HTTP call per task and a deadline on each call.
3. **Evidence, 60 minutes.** Record three measured rows, one prediction that could be wrong and a reason to reject or accept more traffic. Save your results for the next lesson. Spend the remaining time on a cold retry or a brief review recording.

## Common mistakes

Using a percentile in place of the mean breaks the average concurrency calculation. In the Python exercise, check your reasoning against this question as well. When does an arrival leave a half-open window of width w?

## Retrieval practice

Close the code and answer aloud. If each request holds a connection twice for 25 ms each, what changes? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** Total connection demand is still 50 ms per request. Checkout frequency doubles and waiting may change.

## Summary & links

- **Service.** Multiply completions per second by average seconds spent in the system under stable conditions.
- **Algorithm.** Remove it when its distance from the newest arrival reaches or exceeds w.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S009](https://sre.google/sre-book/handling-overload/) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A013 and A014.
