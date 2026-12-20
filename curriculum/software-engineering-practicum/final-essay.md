# Final · Defend a service change

Answer from memory. Score each answer 0 for missing, 1 for identifying the issue, or 2 for the reasoning and a concrete example.

1. The same SQL returns faster on its second run. How would you investigate an index claim?

2. Show a recovery test for an interrupted notification.

3. How would you sell a pair when one seat is unavailable?

## Compare after writing

1. Compare output IDs and actual plans, control cache effects and repeat with the same data.

2. Stop after inbox commit but before marking sent. Restart with the same event ID and assert one visible message.

3. Use one transaction and roll back the first insert if the second cannot be obtained.

# Design review for a sold-out show

Defend your approach to selling two adjacent seats when the cache is stale, the client loses its reply and a worker restarts. Trace one success and one rollback. Use evidence from your project and identify one alternative you rejected. Finish with the measurement that would make you revisit that decision.

## Review criteria

- Coding — solve a changed prompt, test edge cases and justify time and space.
- Correctness — reproduce a race, a lost response and duplicate delivery with assertions.
- Operations — compare a baseline, a fault and recovery using measured data.
- Design — defend the source of truth, estimate load and adapt to a new constraint.
- Communication — explain personal decisions, a rejected alternative and evidence without inventing results.
