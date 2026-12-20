# Make a lost response safe to retry

M03 · Weeks 11–12 · 15 minutes of reading within six hours of practice · C4 and C1

## Why this matters

Two clients can each see a free seat. A client can also miss the reply after winning it. Produce one booking ID across matching attempts, a rejected mismatch and no orphan claim after rollback.

## Prior knowledge check

Before opening the prior solution, reconstruct rooms(intervals) on paper. Name the condition that made it correct. Revisit this check from the last block. Demonstrate one success and one conflict for a shared slot, two successes for separate slots and no hung threads.

What identifies an operation across network retries? Write your prediction and one example that would prove it wrong.

## Core idea

A logical operation keeps one key across attempts. Bind that key to the caller and the original request. Why save the normalized request alongside its key? A repeat with different fields must be distinguished from a replay. ([S004](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/), [S006](https://www.postgresql.org/docs/current/transaction-iso.html))

## Worked example

Ada submits key K for B4. The database commits booking 42, then the reply is dropped. A fresh purchase sees a conflict. A replay of K should recover booking 42. If K now asks for B5, reject the changed payload.

```text
begin transaction
claim (buyer, key) with normalized request fields
if already claimed, compare fields and replay stored result or reject
otherwise write booking and store the result
commit before replying
```

For the lab, use (buyer, request_key) as the primary key. Save show_id, seat, response_status and booking_id alongside it. Claim with INSERT ON CONFLICT DO NOTHING RETURNING request_key. If no key comes back, read the saved fields with a new SELECT in the transaction. Use a unique claim and a subsequent read under PostgreSQL READ COMMITTED. Keep the claim and outcome in the same transaction. Decide how long records must survive.

### A second problem in Python

Open **CC06** under Code challenges. Implement **repeat(data)**. Input is a tuple (keys, k). Return whether equal integer keys occur at distinct positions at most k indices apart. k is nonnegative.

```python
def repeat(data):
    """Input is a tuple (keys, k). Return whether equal integer keys occur at distinct positions at most k indices apart. k is nonnegative."""
    pass

# Two examples to check in a local Python file
assert repeat(([1, 2, 1], 2)) == True
assert repeat(([1, 2, 1], 1)) == False
```

**First pass.** Check each pair in the last k positions. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** Trace keys [7, 2, 7, 7] with k equal to 1. At position 2 the distance from 0 is too large. Update the stored position anyway. At position 3 the distance from 2 qualifies. Remembering only the earliest position misses the match.

**Optimization.** Remember the latest position per key. If the nearest previous match is too far away then older ones cannot qualify. Expected O(n) time and O(n) space. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 11 · Establish the baseline

1. **Python, 60 minutes.** Read the example, write a baseline and run the visible tests. Add a third case designed to catch your first mistake. Explain the result without looking at the editor.
2. **Java project, 60 minutes.** Add an Idempotency-Key header and a request table keyed by demo buyer and key. Use a transactional service. Save status and booking ID. Simulate dropping the first response in a test by discarding it after commit. Update earlier client tests to send distinct keys for independent purchases. Keep the buyer fixed for local practice.
3. **Review, 60 minutes.** Why save the normalized request alongside its key? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 12 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. Replace the index limit with a time limit on sorted timestamps. Which value should the dictionary store?
2. **Project, 60 minutes.** Replay the same request twice concurrently, then reuse the key for a changed seat. Inject an exception before commit and verify a later retry succeeds. Explain your chosen retention window.
3. **Evidence, 60 minutes.** Produce one booking ID across matching attempts, a rejected mismatch and no orphan claim after rollback. Take M03 and the midpoint quiz before moving on. Spend the remaining time on a cold retry or a brief review recording.

## Common mistakes

Using a new random key on every network attempt turns one operation into multiple purchases. In the Python exercise, check your reasoning against this question as well. Which position matters for finding an equal key within k steps?

## Retrieval practice

Close the code and answer aloud. When can an expired key allow a second effect? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** After its record is removed, a late retry looks new. Bound the replay window and retain independent business constraints.

## Summary & links

- **Service.** The caller and a stable request key identify the logical operation.
- **Algorithm.** The most recent earlier match gives the shortest distance to the current key.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S004](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/), [S006](https://www.postgresql.org/docs/current/transaction-iso.html) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A011 and A012.
