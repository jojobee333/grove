# Operate and change the service

Answer from memory. Give each answer 0 for missing, 1 for identifying the issue, or 2 for the reasoning and a concrete example.

1. What extra measurement distinguishes a slow query from waiting to start one?

2. When is it safe to require channel without a default?

## Compare after writing

1. Measure checkout delay and SQL execution separately and correlate them by request ID.

2. After all supported writers supply it, backfill is complete, no nulls remain and the rollback version is compatible.
