## Citation block
- **ID**: S019
- **Title**: Go Channels (A Tour of Go)
- **Author / org**: Go Team
- **URL**: https://go.dev/tour/concurrency/2
- **Date published**: Ongoing (official documentation)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Official Go documentation team
- **Publication credibility**: high — Canonical Go tour
- **Methodology disclosed**: yes — working code examples
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
Go channels are language-level constructs for communicating sequential processes (CSP) concurrency. Typed conduit for sending/receiving values with channel operator `<-`. Channels block by default until other side is ready, providing synchronization without explicit locks or condition variables. Demonstrates how modern language design can internalize complex concurrency patterns at the syntax level, making concurrent programming safer and more ergonomic by eliminating manual lock management and providing structured communication primitives.

## Key points
- **CSP model**: Channels implement Tony Hoare's Communicating Sequential Processes pattern at language level
- **Blocking semantics**: "By default, sends and receives block until the other side is ready" — automatic synchronization
- **No manual locks**: "Allows goroutines to synchronize without explicit locks or condition variables"
- **Typed conduit**: Channels are strongly typed: `chan int`, `chan string`, etc.
- **Channel operator**: `<-` shows data flow direction: `ch <- v` (send), `v := <-ch` (receive)
- **Creation pattern**: `ch := make(chan int)` — channels must be created before use (like maps/slices)
- **Work distribution**: Example shows distributing sum computation across two goroutines with channel for result aggregation
- **Pattern internalization**: Language feature replacing need for manual synchronization primitives

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Concurrency model | CSP | Tony Hoare's Communicating Sequential Processes |
| Blocking behavior | Default | Sends/receives block until other side ready |

## Questions this source addresses
- Q4: What are concurrency patterns and when do they address scale vs. complexity pressures (CSP model vs. shared-memory threading)?
- Q6: How have modern languages absorbed design patterns (manual synchronization → language-level channels)?

## Connections to other sources
- Extends: CSP pattern (Tony Hoare 1978) — language-level implementation
- Supports: S009, S016, S017 (pattern evolution) — languages absorbing concurrency patterns
- Complements: S008 (Java Concurrency) — contrast shared-memory model vs. message-passing model
- Alternative to: Manual lock/condition variable patterns
