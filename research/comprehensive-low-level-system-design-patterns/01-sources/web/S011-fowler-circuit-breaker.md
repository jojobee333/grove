## Citation block
- **ID**: S011
- **Title**: CircuitBreaker
- **Author / org**: Martin Fowler (referencing Michael Nygard's Release It)
- **URL**: https://martinfowler.com/bliki/CircuitBreaker.html
- **Date published**: 2014-03-06
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Martin Fowler, renowned software architect and author
- **Publication credibility**: high — authoritative source on enterprise architecture patterns, references Michael Nygard's canonical Release It
- **Methodology disclosed**: yes — detailed implementation example with code
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
Detailed explanation of the Circuit Breaker pattern for preventing cascading failures in distributed systems. Presents pressure-first analysis: remote calls can fail/hang, exhausting resources and triggering cascades. Circuit Breaker wraps protected calls, trips after failure threshold, and prevents further calls until service recovers. Includes self-resetting variant with half-open state for automatic recovery testing. References Netflix Hystrix as production-grade implementation.

## Key points
- **Core pressure**: "Remote calls can fail, or hang without a response... many callers on an unresponsive supplier can run out of critical resources leading to cascading failures"
- **Three states**: Closed (normal operation), Open (failing fast without calling), Half-Open (trial call to test recovery)
- **Self-resetting behavior**: After timeout, circuit enters half-open state to try protected call; resets if successful, reopens if failed
- **Thread pool integration**: Drawing from thread pool allows breaking when pool exhausted (resource protection)
- **Monitoring integration**: "Circuit breakers are a valuable place for monitoring. Any change in breaker state should be logged... good source of warnings about deeper troubles"
- **Netflix Hystrix reference**: Production-grade open-source implementation combining circuit breaker with thread pool limits
- **Asynchronous variant**: Circuit breaks when queue fills up in async messaging scenarios
- **Client resilience**: "Clients using them need to react to breaker failures... credit card authorization could be put on queue, failure to get data may show stale data"

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| States | 3 | Closed, Open, Half-Open |
| Example threshold | 5 failures | For demonstration; production varies |
| Example reset timeout | 0.1 seconds | For demonstration; production varies |

## Questions this source addresses
- Q5: What are the critical distributed systems patterns and what failure modes do they mitigate?
- Meta: Pressure-first analysis — pattern addresses specific failure pressure (cascading failures from unresponsive services)

## Connections to other sources
- Extends: S003 (Azure Cloud Design Patterns) — detailed implementation and rationale
- Supports: Pressure-first lens — clearly documents the force (cascading failures) that justifies the pattern
- References: Michael Nygard's Release It (canonical distributed systems resilience text)
