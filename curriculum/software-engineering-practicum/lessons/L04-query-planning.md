# Model durable data and inspect a query plan

M02 · Weeks 7–8 · 15 minutes of reading within six hours of practice · C3 and C1

## Why this matters

HTTP responses and durable records must tell the same story. Show a duplicate rejected after restart and two measured plans with identical results.

## Prior knowledge check

Before opening the prior solution, reconstruct balanced(s) on paper. Name the condition that made it correct. Revisit this check from the last block. Save a repeatable 400, 201, 409 sequence for a fresh seat and a diagram showing the write boundary.

What survives a service restart in this lab? Write your prediction and one example that would prove it wrong.

## Core idea

A unique key protects a business rule. An index for a different read pattern must earn its write cost. Why index buyer before descending ID for recent purchases? One buyer selects a continuous index range already ordered by descending ID. ([S006](https://www.postgresql.org/docs/current/transaction-iso.html), [S007](https://www.postgresql.org/docs/current/using-explain.html))

## Worked example

Use a local PostgreSQL database with synthetic data. A unique pair prevents double sale even when requests use different booking IDs. The history screen needs a different order.

```sql
CREATE TABLE booking (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, show_id bigint NOT NULL, seat text NOT NULL, buyer text NOT NULL, UNIQUE(show_id,seat));
-- Seed once in a disposable training database before the baseline query.
INSERT INTO booking(show_id, seat, buyer)
SELECT 10000+i, 'B4', CASE WHEN i%100=0 THEN 'ada' ELSE 'buyer'||(i%100) END
FROM generate_series(1,10000) AS g(i);
ANALYZE booking;
EXPLAIN (ANALYZE, BUFFERS)
SELECT id,seat FROM booking WHERE buyer = 'ada' ORDER BY id DESC LIMIT 10;
-- Repeat the same query after this change.
CREATE INDEX buyer_recent ON booking(buyer,id DESC);
```

Filtering by buyer fixes the leading column. Within that group the newest IDs come first. Ten rows in a tiny table may still be cheaper to scan.

### A second problem in Python

Open **CC04** under Code challenges. Implement **first_at_least(data)**. Input is a tuple (ids, key). Return the first index with value >= key in a sorted ascending list of integers. Return len(ids) if absent.

```python
def first_at_least(data):
    """Input is a tuple (ids, key). Return the first index with value >= key in a sorted ascending list of integers. Return len(ids) if absent."""
    pass

# Two examples to check in a local Python file
assert first_at_least(([1, 4, 4, 9], 4)) == 1
assert first_at_least(([2], 3)) == 1
```

**First pass.** Scan from the beginning until the condition holds. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** For [1, 4, 4, 9] and key 4, start with low 0 and high 4. Midpoint 2 qualifies. Move high to 2, then 1. Index 0 fails, moving low to 1. Compare that answer with a search that returns immediately on equality.

**Optimization.** Maintain a half-open range. Keep equality on the high side so duplicates lead to the first qualifying position. O(log n) time and O(1) space. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 7 · Establish the baseline

1. **Python, 60 minutes.** Read the example, write a baseline and run the visible tests. Add a third case designed to catch your first mistake. Explain the result without looking at the editor.
2. **Java project, 60 minutes.** Add Spring JDBC and the PostgreSQL driver using the same Initializr version. Configure a disposable local database with environment variables. Use JdbcTemplate with placeholders and a fixed demo buyer. Replace the in-memory write. Map the slot conflict to 409. Restart and retry. Use a separate SQL session to seed more buyers for the history experiment.
3. **Review, 60 minutes.** Why index buyer before descending ID for recent purchases? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 8 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. Change the search to find the first strictly greater ID. Trace the same duplicates.
2. **Project, 60 minutes.** Seed 10,000 distinct slots across 100 buyers. Capture EXPLAIN (ANALYZE, BUFFERS) on the SELECT before and after adding buyer_recent. Compare returned IDs, rows visited and sort work. Explain whether to keep the index.
3. **Evidence, 60 minutes.** Show a duplicate rejected after restart and two measured plans with identical results. Take M02 and answer the written prompts in Reflections. Spend the remaining time on a cold retry or a brief review recording.

## Common mistakes

A faster second run may reflect a warm cache. Alternate runs and inspect work as well as duration. In the Python exercise, check your reasoning against this question as well. Which boundary moves on equality in a lower-bound search?

## Retrieval practice

Close the code and answer aloud. What happens to the history query when almost all rows belong to one buyer? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** Buyer filtering loses selectivity. Ordering and the limit may still help. Measure the actual plan with that distribution.

## Summary & links

- **Service.** Committed PostgreSQL rows survive the application process.
- **Algorithm.** Move high to the middle index so earlier equal values stay eligible.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S006](https://www.postgresql.org/docs/current/transaction-iso.html), [S007](https://www.postgresql.org/docs/current/using-explain.html) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A007 and A008.
