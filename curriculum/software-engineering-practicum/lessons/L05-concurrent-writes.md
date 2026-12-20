# Reproduce a race for the last seat

M03 · Weeks 9–10 · 15 minutes of reading within six hours of practice · C3 and C1

## Why this matters

Two clients can each see a free seat. A client can also miss the reply after winning it. Demonstrate one success and one conflict for a shared slot, two successes for separate slots and no hung threads.

## Prior knowledge check

Before opening the prior solution, reconstruct first_at_least(data) on paper. Name the condition that made it correct. Revisit this check from the last block. Show a duplicate rejected after restart and two measured plans with identical results.

What arbitrates two simultaneous sales in this lab? Write your prediction and one example that would prove it wrong.

## Core idea

Two successful availability reads do not reserve anything. The database must arbitrate conflicting writes. Why can both availability reads succeed? Each query can run before either competing transaction commits. ([S006](https://www.postgresql.org/docs/current/transaction-iso.html))

## Worked example

Trace this schedule. A sees zero rows. B sees zero rows. A inserts B4. B tries the same key. With PostgreSQL and a committed A, the unique constraint prevents B from also inserting. If A rolls back, B may win. A Java synchronized method covers only threads using that lock in one process.

```sql
INSERT INTO booking(show_id,seat,buyer) VALUES (7,'B4','ada')
ON CONFLICT (show_id,seat) DO NOTHING RETURNING id;
```

An empty result means this statement did not create the booking. Count the committed rows from a separate connection.

### A second problem in Python

Open **CC05** under Code challenges. Implement **rooms(intervals)**. Return peak simultaneous bookings for unsorted integer intervals [start,end) with start < end. Touching endpoints do not overlap.

```python
def rooms(intervals):
    """Return peak simultaneous bookings for unsorted integer intervals [start,end) with start < end. Touching endpoints do not overlap."""
    pass

# Two examples to check in a local Python file
assert rooms([[1, 3], [3, 6]]) == 1
assert rooms([[1, 7], [2, 5], [4, 8]]) == 3
```

**First pass.** At every start, count intervals containing that instant. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** Draw [1, 5), [3, 6) and [5, 7). Active counts after each event are 1, 2, 1, 2, 1, 0. Counting the arrival first at time 5 would briefly report three occupied rooms, even though two suffice.

**Optimization.** Sort change events with departures before arrivals at a tie. A running sum counts active intervals. O(n log n) time and O(n) space. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 9 · Establish the baseline

1. **Python, 60 minutes.** Read the example, write a baseline and run the visible tests. Add a third case designed to catch your first mistake. Explain the result without looking at the editor.
2. **Java project, 60 minutes.** Use two SQL sessions on a fresh slot. Begin both transactions. Run both reads before writing. Insert in A, issue the insert in B, then commit A. Repeat with rollback on a different slot.
3. **Review, 60 minutes.** Why can both availability reads succeed? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 10 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. Switch to closed intervals and identify which event should win a tie. Recalculate peak occupancy.
2. **Project, 60 minutes.** In a Java integration test launch two calls on separate connections with a shared start latch. Bound the wait, collect both results and query the committed state. Repeat with distinct seats as a control.
3. **Evidence, 60 minutes.** Demonstrate one success and one conflict for a shared slot, two successes for separate slots and no hung threads. Save your results for the next lesson. Spend the remaining time on a cold retry or a brief review recording.

## Common mistakes

Waiting at a second barrier after insert can deadlock the test because one writer is blocked inside the database. In the Python exercise, check your reasoning against this question as well. At a shared time, which sweep event runs first for half-open intervals?

## Retrieval practice

Close the code and answer aloud. What failure can a test using one shared transaction miss? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** It misses independent commit visibility and contention between connections. Give each worker a real transaction.

## Summary & links

- **Service.** The database enforces a unique constraint on the performance and seat.
- **Algorithm.** Process departures before arrivals so a released room can be reused immediately.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S006](https://www.postgresql.org/docs/current/transaction-iso.html) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A009 and A010.
