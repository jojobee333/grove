# Defend a design under changing constraints

M06 · Weeks 21–22 · 15 minutes of reading within six hours of practice · C6 and C1

## Why this matters

An unfamiliar requirement tests whether you can transfer the reasoning to a different system. Show a rejected partial purchase, a cache outage fallback with a load bound and one measurable trigger for revisiting the design.

## Prior knowledge check

Before opening the prior solution, reconstruct possible(data) on paper. Name the condition that made it correct. Revisit this check from the last block. Show old-write/new-read and new-write/old-read results, a green build and a rollback trigger based on observed failures.

Which system has authority to award a seat? Write your prediction and one example that would prove it wrong.

## Core idea

State the consistency requirement per operation. A stale browsing result can be acceptable while a second successful sale is forbidden. What happens to origin reads when the cache fails completely? Every admitted read must reach another source or receive a degraded response. ([S009](https://sre.google/sre-book/handling-overload/), [S012](https://careers.microsoft.com/v2/global/en/hiring-tips/technical-interviewing))

## Worked example

A festival serves 20,000 seat-map reads and 200 purchase attempts per second. A 95% read hit rate leaves 1,000 reads per second at the origin plus purchase traffic. Cache the map by show. Route every purchase to the authoritative writer. A cached free seat is a hint. A conditional write decides the winner.

Now one show attracts half of all reads. Partitioning by show still concentrates those reads. Compare a short-lived cached snapshot with splitting that show into sections. Count the extra calls required for a full map before choosing.

### A second problem in Python

Open **CC11** under Code challenges. Implement **depth(tree)**. Return the number of nodes on the longest root-to-leaf path. Empty is [] and a node is [value,left,right]. Depth is below 200.

```python
def depth(tree):
    """Return the number of nodes on the longest root-to-leaf path. Empty is [] and a node is [value,left,right]. Depth is below 200."""
    pass

# Two examples to check in a local Python file
assert depth([1, [], []]) == 1
assert depth([]) == 0
```

**First pass.** List every root-to-leaf path, then measure the longest. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** Draw a root with a left leaf and a right child that has one leaf of its own. The child depths are one and two. Add one to the larger depth for a total of three. Adding both depths instead counts nodes across different branches.

**Optimization.** Return zero for empty and one plus the greater child depth otherwise. O(n) time, O(height) stack space. Consider an explicit stack for deep inputs. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 21 · Establish the baseline

1. **Python, 60 minutes.** Read the example, write a baseline and run the visible tests. Add a third case designed to catch your first mistake. Explain the result without looking at the editor.
2. **Java project, 60 minutes.** Give a 35-minute design talk for the festival. Spend five minutes clarifying freshness and scale, five estimating, ten tracing reads and writes, ten on failure and five on tradeoffs. Draw one sequence including a cache miss.
3. **Review, 60 minutes.** What happens to origin reads when the cache fails completely? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 22 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. Return depth measured in edges for nonempty trees. Decide how to represent an empty tree.
2. **Project, 60 minutes.** Change the requirement to all-or-nothing adjacent pairs. Decide where atomicity lives. Acquire both seats in consistent order in one transaction and roll back on any miss. Write a design decision record comparing one database with sharding by seat.
3. **Evidence, 60 minutes.** Show a rejected partial purchase, a cache outage fallback with a load bound and one measurable trigger for revisiting the design. Save your results for the next lesson. Spend the remaining time on a cold retry or a brief review recording.

## Common mistakes

A cache eviction does not serialize two simultaneous buyers. In the Python exercise, check your reasoning against this question as well. What is the depth of a leaf when measuring nodes?

## Retrieval practice

Close the code and answer aloud. What changes when two adjacent seats are on different shards? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** A local transaction no longer covers the pair. Reconsider placement or specify a coordination protocol and its failure behavior.

## Summary & links

- **Service.** The writer that enforces uniqueness decides the sale.
- **Algorithm.** One. Both empty children contribute zero to the recurrence.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S009](https://sre.google/sre-book/handling-overload/), [S012](https://careers.microsoft.com/v2/global/en/hiring-tips/technical-interviewing) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A021 and A022.
