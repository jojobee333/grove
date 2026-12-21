# Research questions

- Q1 · How can a schema enforce one active claim per venue, show and seat while retaining cancellations?
- Q2 · When do joins multiply counts and window frames treat ties differently?
- Q3 · How can the same result set be compared under alternative indexes and representative data?
- Q4 · Which schedules violate intended isolation and which failures permit a safe retry?
- Q5 · What sequence keeps old and new readers working during a backfill?

## Search strategy

PostgreSQL manuals on constraints, window functions, execution plans, isolation and ALTER TABLE plus reproducible two-session fixtures. Search for both supported behavior and failure cases. Start with 8–12 distinct documents. Require support for every question and corroboration across at least two sources per theme. Prefer maintained specifications for current API behavior and date any historical material. Record version boundaries, conflicting evidence, unavailable sources and the smallest reproduction that would resolve a disagreement.

## Output checks

For each proposed module identify the prerequisite, a worked problem, a plausible mistake, a test and a new transfer case. Preserve claims and research IDs when importing existing material. Review overlap with the three pilot investigations before any new source collection.
