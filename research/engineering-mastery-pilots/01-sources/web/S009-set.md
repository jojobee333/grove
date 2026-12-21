# S009 · Set (Java SE 17 & JDK 17)

## Citation block

- ID · S009
- Author or organization · Oracle
- URL · <https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Set.html>
- Publication date · Unknown
- Accessed · 2026-12-21
- Status · Active

## Credibility assessment

Official language and library documentation. High subject expertise and publication credibility within the stated scope. Methodology is not applicable to an API or guide. No comparative product performance claim is used. Overall confidence is high for the cited description.

## Summary

The add method associates its boolean result with whether the set changed. Element equality determines duplicate membership.

## Key points

Use an initially empty mutable implementation and verify each result in order.

## Data and statistics

No measurements imported. Pilot timings and cases require separate validation.

## Questions this source addresses

- Q4 · What makes two reservation attempts equivalent and which mutation exposes the wrong key?
- Q5 · Which evidence belongs to a Java domain test versus a Spring integration test?

## Connections to other sources

Read alongside S008, S010. Compare the cited contract to the pilot fixture before generalizing.
