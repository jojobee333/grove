## Citation block
- **ID**: S005
- **Title**: Active Object Design Pattern
- **Author / org**: Wikipedia / POSA-2 (Schmidt et al.)
- **URL**: https://en.wikipedia.org/wiki/Active_object
- **Date published**: Continuously updated (last edit 2026-02-26)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: Medium-High — Wikipedia article citing Pattern-Oriented Software Architecture Vol 2 (authoritative)
- **Publication credibility**: Medium — Wikipedia with strong academic citations (POSA-2, Douglas C. Schmidt)
- **Methodology disclosed**: Yes — Pattern structure and Java code examples provided
- **Conflicts of interest**: None
- **Overall credibility**: High (primary source is POSA-2)

## Summary
Active Object pattern decouples method execution from invocation by placing each object in its own thread of control. Uses asynchronous method invocation with a request queue and scheduler to handle concurrent access. Pattern consists of: proxy (public interface), method request interface, pending request list, scheduler, method implementation, and callback/result mechanism.

## Key points
- **Pattern structure** — Six elements: proxy, method interface, request queue, scheduler, implementation, callback
- **Concurrency pressure** — Prevents race conditions without explicit synchronization in client code
- **Java implementation** — Uses `BlockingQueue<Runnable>` for request queue, dedicated dispatcher thread
- **Asynchronous execution** — Client submits work and continues; result retrieved later via callback
- **Alternative to locks** — "Once the class becomes realistically complex, synchronization can become very difficult"
- Modern Java 8 variant uses `ForkJoinPool` with FIFO task queue
- **Thread safety by design** — "only single thread may modify internal state"

## Data and statistics
| Concept | Implementation Detail | Purpose |
|---------|----------------------|---------|
| Dispatcher thread | Dedicated thread running `dispatchQueue.take().run()` loop | Serializes all method executions |
| Request queue | `BlockingQueue<Runnable>` | Decouples invocation from execution |
| Asynchronous methods | Methods add Runnable to queue instead of executing directly | Non-blocking client calls |

## Questions this source addresses
- Q4: Concurrency patterns — covers Active Object pattern directly
- Shows pressure: race conditions in shared mutable state → active object with serialized execution
- Demonstrates tradeoff: simplicity of single-threaded reasoning vs. overhead of queue + dispatcher

## Connections to other sources
- Related to Monitor Object pattern (both serialize access)
- Similar philosophy to Go's goroutines + channels (message passing vs. shared memory)
- Foundation for actor model implementations
