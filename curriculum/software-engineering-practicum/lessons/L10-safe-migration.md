# Ship a backward-compatible change

M05 · Weeks 19–20 · 15 minutes of reading within six hours of practice · C5 and C1

## Why this matters

A release is only useful if you can tell when it hurts customers and recover. Show old-write/new-read and new-write/old-read results, a green build and a rollback trigger based on observed failures.

## Prior knowledge check

Before opening the prior solution, reconstruct kth(data) on paper. Name the condition that made it correct. Revisit this check from the last block. Present baseline, fault and recovery samples. Distinguish expected seat conflicts from unexpected failures.

How does a parallel change begin? Write your prediction and one example that would prove it wrong.

## Core idea

An older binary may still serve requests during rollout or after rollback. Test it against the expanded schema. What risk remains after one successful backfill? An old writer can still create another row with a missing value. ([S010](https://martinfowler.com/bliki/ParallelChange.html), [S002](https://google.github.io/eng-practices/review/reviewer/looking-for.html))

## Worked example

The product wants a channel on each booking. A required column with no default breaks old writers that omit it. First add a nullable column, deploy readers that understand missing values, then start writing WEB. Backfill historical rows as UNKNOWN. Verify old writers have retired before tightening the rule.

```sql
ALTER TABLE booking ADD COLUMN channel text;
UPDATE booking SET channel = 'UNKNOWN' WHERE channel IS NULL;
```

Backfill can race an older writer. Run the null check again after retiring it. For this tiny local table a single update suffices. A large production table needs a lock and batch plan.

### A second problem in Python

Open **CC10** under Code challenges. Implement **possible(data)**. Input is a tuple (n, edges). Can all n migrations numbered 0 to n-1 run? Each distinct [a,b] requires a before b. Return a boolean.

```python
def possible(data):
    """Input is a tuple (n, edges). Can all n migrations numbered 0 to n-1 run? Each distinct [a,b] requires a before b. Return a boolean."""
    pass

# Two examples to check in a local Python file
assert possible((3, [[0, 1], [1, 2]])) == True
assert possible((2, [[0, 1], [1, 0]])) == False
```

**First pass.** Try each ordering and check every edge. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** With A and B required before C, the incoming counts start at zero, zero and two. Processing A alone leaves C blocked. Processing B unlocks C. Add a reverse edge from C to A. B runs but the other two stay blocked because each depends on the other.

**Optimization.** Count incoming edges. Remove ready nodes and decrement their successors. Fewer than n processed means a cycle. O(n+E) time and space. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 19 · Establish the baseline

1. **Python, 60 minutes.** Read the example, write a baseline and run the visible tests. Add a third case designed to catch your first mistake. Explain the result without looking at the editor.
2. **Java project, 60 minutes.** Tag the old version locally. Add the migration and a JUnit integration test that runs the old INSERT with an explicit column list against the new schema. Read a legacy row with the new mapper.
3. **Review, 60 minutes.** What risk remains after one successful backfill? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 20 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. Return one valid migration order. Describe how you would test correctness when several answers work.
2. **Project, 60 minutes.** Add a clean-build check using ./mvnw verify and a disposable test database. Introduce a failing compatibility test to demonstrate a red build. Restore it. Rehearse reverting just the application while keeping new rows.
3. **Evidence, 60 minutes.** Show old-write/new-read and new-write/old-read results, a green build and a rollback trigger based on observed failures. Take M05 and answer the written prompts in Reflections. Spend the remaining time on a cold retry or a brief review recording.

## Common mistakes

Dropping the column during an application rollback can erase data written by the new version. In the Python exercise, check your reasoning against this question as well. What signals a cycle when scheduling dependencies?

## Retrieval practice

Close the code and answer aloud. When is it safe to require channel without a default? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** After all supported writers supply it, backfill is complete, no nulls remain and the rollback version is compatible.

## Summary & links

- **Service.** Expand the interface so the old and new versions can both function.
- **Algorithm.** The ready list empties while unprocessed vertices remain.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S010](https://martinfowler.com/bliki/ParallelChange.html), [S002](https://google.github.io/eng-practices/review/reviewer/looking-for.html) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A019 and A020.
