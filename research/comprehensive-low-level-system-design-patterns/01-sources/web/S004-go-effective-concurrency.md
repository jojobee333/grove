## Citation block
- **ID**: S004
- **Title**: Effective Go - Concurrency Section
- **Author / org**: The Go Team / Google
- **URL**: https://go.dev/doc/effective_go#concurrency
- **Date published**: 2009 (continuously updated through 2026)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: High — Official Go language documentation from the Go team at Google
- **Publication credibility**: High — Authoritative source for Go language patterns and idioms
- **Methodology disclosed**: Yes — Provides idiomatic Go patterns with working examples
- **Conflicts of interest**: Low — Educational documentation for language usage
- **Overall credibility**: High

## Summary
Comprehensive coverage of Go's concurrency primitives and patterns, emphasizing "share memory by communicating" philosophy using goroutines and channels. Demonstrates practical concurrency patterns including producer-consumer, pipeline, semaphore-like throttling, and parallel computation. Shows how Go's type system and ownership model prevent many concurrency errors at compile time.

## Key points
- **Goroutines** — Lightweight concurrent execution: "costing little more than allocation of stack space," multiplexed onto OS threads
- **Channels** — First-class values for synchronization: unbuffered (synchronous) and buffered variants
- **"Do not communicate by sharing memory; instead, share memory by communicating"** — Core concurrency philosophy
- **Producer-Consumer pattern via channels** — `for req := range queue` idiom for consuming from channel
- **Thread Pool pattern** — Fixed number of worker goroutines reading from shared channel: "limits the number of simultaneous calls to process"
- **Semaphore pattern** — Buffered channel as semaphore: `sem := make(chan int, MaxOutstanding)` to throttle concurrency
- **Parallelization** — Breaking work across CPU cores using channels for coordination
- **Future/Promise-like pattern** — Channels carrying result values: `resultChan chan int`
- **Select statement** — Multiway communication multiplexer for non-blocking operations
- Type safety prevents data races: "Only one goroutine has access to the value at any given time. Data races cannot occur, by design."

## Data and statistics
| Pattern | Go Implementation | Pressure Relieved |
|---------|------------------|-------------------|
| Thread Pool | Fixed goroutines + shared channel | Resource exhaustion from unbounded goroutine creation |
| Producer-Consumer | `chan *Request` + `for range` | Decoupling producer and consumer speeds |
| Semaphore | Buffered channel as gate | Limiting concurrent operations / rate limiting |
| Future/Promise | Channel in result struct | Async result retrieval without blocking |
| Pipeline | Chained channels between stages | Streaming data transformation |

## Questions this source addresses
- Q4: Concurrency patterns — covers Thread Pool, Producer-Consumer, Future/Promise (channel-based), semaphore-like throttling
- Shows modern language primitives (channels, goroutines) that simplify concurrency
- Demonstrates how type safety + ownership prevent data races (pressure-first: what Go's model solves)

## Connections to other sources
- Complements Active Object pattern (Go's goroutines are similar in spirit to active objects)
- Contrasts with traditional shared-memory concurrency requiring explicit locks
- Provides language-native implementation of patterns that require libraries in other languages
