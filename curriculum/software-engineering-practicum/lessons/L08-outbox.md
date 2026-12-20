# Deliver notifications after commit

M04 · Weeks 15–16 · 15 minutes of reading within six hours of practice · C4 and C1

## Why this matters

A sale can overload a small service even when average traffic looks safe. Show zero pending events on rollback, one inbox row after redelivery and a sent timestamp after recovery.

## Prior knowledge check

Before opening the prior solution, reconstruct peak(data) on paper. Name the condition that made it correct. Revisit this check from the last block. Record three measured rows, one prediction that could be wrong and a reason to reject or accept more traffic.

Which two records must commit together for a new sale? Write your prediction and one example that would prove it wrong.

## Core idea

A booking and its pending notification can commit together. Delivery to a separate process can still happen more than once. Why can a worker deliver a committed event twice? It may stop after delivery but before saving the acknowledgment. ([S008](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html), [S004](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/))

## Worked example

Suppose you email before commit and the database rolls back. The buyer receives a phantom ticket. Send only after commit and a crash can lose the email. Instead insert an outbox row with the booking in the same transaction. A worker reads pending rows and calls a fake inbox.

```text
booking 42 commits with event E9
worker sends E9 to inbox
inbox stores E9 and acknowledges
worker crashes before marking E9 sent
replacement worker sends E9 again
```

For this exercise the inbox stores its visible message under a unique event ID. A duplicate insert does nothing. An external email provider would need its own deduplication contract.

### A second problem in Python

Open **CC08** under Code challenges. Implement **hops(data)**. Input is a tuple (graph, start, goal). Given directed adjacency lists indexed from zero and valid start and goal, return fewest edges or -1 if unreachable.

```python
def hops(data):
    """Input is a tuple (graph, start, goal). Given directed adjacency lists indexed from zero and valid start and goal, return fewest edges or -1 if unreachable."""
    pass

# Two examples to check in a local Python file
assert hops(([[1, 2], [2], []], 0, 2)) == 1
assert hops(([[1], [0], []], 0, 2)) == -1
```

**First pass.** Enumerate simple paths and take the shortest length. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** Let A lead to B and C. B leads to D. C leads to A and D. After A, queue B and C at distance one. B adds D at distance two. C adds nothing because both neighbors have been seen. The return edge to A cannot restart the search.

**Optimization.** Breadth-first search visits vertices in distance order. Mark each vertex when queued so cycles terminate. O(V+E) time and O(V) extra space. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 15 · Establish the baseline

1. **Python, 60 minutes.** Read the example, write a baseline and run the visible tests. Add a third case designed to catch your first mistake. Explain the result without looking at the editor.
2. **Java project, 60 minutes.** Create outbox(event_id, booking_id, sent_at) with an event primary key and a unique booking ID for one confirmation per booking. Insert on new success inside the existing transaction. Force rollback and count both tables. Create an outbox row only when a new purchase wins. Preserve the original request result on replay.
3. **Review, 60 minutes.** Why can a worker deliver a committed event twice? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 16 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. Give the direct edge a cost of ten and a two-edge alternative cost one per edge. Check whether the fewest hops still wins.
2. **Project, 60 minutes.** Write a manually invoked single worker and a separate fake inbox table. Commit the inbox change independently. Stop after delivery, restart and drain twice. Sketch a bounded retry policy for a permanently failing message.
3. **Evidence, 60 minutes.** Show zero pending events on rollback, one inbox row after redelivery and a sent timestamp after recovery. Take M04 and answer the written prompts in Reflections. Spend the remaining time on a cold retry or a brief review recording.

## Common mistakes

Generating a new event ID on each delivery defeats the inbox key. In the Python exercise, check your reasoning against this question as well. When should breadth-first search mark a vertex seen?

## Retrieval practice

Close the code and answer aloud. Which identifier distinguishes a later cancellation from an earlier confirmation? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** Give each distinct event its own stable ID. Replace uniqueness on booking alone with an appropriate event identity.

## Summary & links

- **Service.** The booking and the pending notification event.
- **Algorithm.** Mark it when enqueuing so multiple parents cannot queue the same vertex.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S008](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html), [S004](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A015 and A016.
