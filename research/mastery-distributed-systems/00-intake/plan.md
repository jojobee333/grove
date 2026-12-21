# Research questions

- Q1 · What durable state lets a client safely retry after a lost reply?
- Q2 · At which failure points can events be lost or repeated across a transaction boundary?
- Q3 · How can consumers handle duplicate and out-of-order messages without silently skipping work?
- Q4 · When do replicas expose stale state and which decisions need authoritative reads?
- Q5 · What evidence distinguishes successful compensation from an unresolved partial outcome?

## Search strategy

Original distributed systems papers, broker documentation, database transaction contracts and public engineering incident reports. Search for both supported behavior and failure cases. Start with 8–12 distinct documents. Require support for every question and corroboration across at least two sources per theme. Prefer maintained specifications for current API behavior and date any historical material. Record version boundaries, conflicting evidence, unavailable sources and the smallest reproduction that would resolve a disagreement.

## Output checks

For each proposed module identify the prerequisite, a worked problem, a plausible mistake, a test and a new transfer case. Preserve claims and research IDs when importing existing material. Review overlap with the three pilot investigations before any new source collection.
