# Specify and test a reservation

Answer from memory. Give each answer 0 for missing, 1 for identifying the issue, or 2 for the reasoning and a concrete example.

1. Two theaters share local show numbers. Which part of the design changes?

2. How would you test an extension granted exactly at expiry?

## Compare after writing

1. Include theater in the key or give each performance a globally unique ID. Add a test that reuses both local fields.

2. Fix the clock at the deadline and reject the extension under the active-only rule. Verify the old deadline stays unchanged.
