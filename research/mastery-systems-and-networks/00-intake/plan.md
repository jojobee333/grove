# Research questions

- Q1 · Which interleavings lose a shared update, and what must the lock cover?
- Q2 · What survives a process failure versus a host failure, and what do stack frames and aliases explain?
- Q3 · How can a client classify a timeout when the server may already have committed?
- Q4 · Which queue measurements distinguish saturation from slow connection establishment?

## Search strategy

OSTEP chapters, Linux manual pages, Python threading reference and IETF HTTP semantics. Search for both supported behavior and failure cases. Start with 8–12 distinct documents. Require support for every question and corroboration across at least two sources per theme. Prefer maintained specifications for current API behavior and date any historical material. Record version boundaries, conflicting evidence, unavailable sources and the smallest reproduction that would resolve a disagreement.

## Output checks

For each proposed module identify the prerequisite, a worked problem, a plausible mistake, a test and a new transfer case. Preserve claims and research IDs when importing existing material. Review overlap with the three pilot investigations before any new source collection.
