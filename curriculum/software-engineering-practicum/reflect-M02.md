# Deliver an API and persist its data

Answer from memory. Give each answer 0 for missing, 1 for identifying the issue, or 2 for the reasoning and a concrete example.

1. A client times out after sending the body. What does it know about the write?

2. What happens to the history query when almost all rows belong to one buyer?

## Compare after writing

1. It knows no timely reply arrived. The server could have committed, rolled back or never received the request.

2. Buyer filtering loses selectivity. Ordering and the limit may still help. Measure the actual plan with that distribution.
