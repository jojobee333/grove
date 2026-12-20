# Design for load and partial failure

Answer from memory. Give each answer 0 for missing, 1 for identifying the issue, or 2 for the reasoning and a concrete example.

1. If each request holds a connection twice for 25 ms each, what changes?

2. Which identifier distinguishes a later cancellation from an earlier confirmation?

## Compare after writing

1. Total connection demand is still 50 ms per request. Checkout frequency doubles and waiting may change.

2. Give each distinct event its own stable ID. Replace uniqueness on booking alone with an appropriate event identity.
