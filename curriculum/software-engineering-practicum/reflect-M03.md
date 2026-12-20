# Handle contention and ambiguous outcomes

Answer from memory. Give each answer 0 for missing, 1 for identifying the issue, or 2 for the reasoning and a concrete example.

1. What failure can a test using one shared transaction miss?

2. When can an expired key allow a second effect?

## Compare after writing

1. It misses independent commit visibility and contention between connections. Give each worker a real transaction.

2. After its record is removed, a late retry looks new. Bound the replay window and retain independent business constraints.
