## Citation block
- **ID**: S016
- **Title**: async function (JavaScript Reference)
- **Author / org**: MDN Web Docs / Mozilla
- **URL**: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function
- **Date published**: Ongoing (updated 2026-07-08)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — MDN Web Docs, authoritative JavaScript documentation
- **Publication credibility**: high — industry-standard reference  
- **Methodology disclosed**: yes — detailed examples with execution order demonstrations
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
JavaScript async/await language feature that eliminates need for explicit Promise chaining and callback patterns. Demonstrates how modern language features internalize asynchronous programming patterns at the syntax level. Async functions always return Promise, await suspends execution until Promise resolves. Replaces callback-based Strategy pattern and observer patterns with cleaner syntax while preserving the same semantics. Shows language evolution absorbing complexity that previously required manual pattern implementation.

## Key points
- **Pattern replacement**: "The purpose of async/await is to simplify the syntax necessary to consume promise-based APIs"
- **Automatic wrapping**: Async functions always return Promise (implicitly wrapped if not already a Promise)
- **Execution model**: Code after await exists in .then callback semantically — promise chain built progressively
- **Synchronous parts**: Code before first await runs synchronously; only becomes async when await encountered
- **Concurrency control**: Must use Promise.all() for concurrent operations, sequential awaits run serially  
- **Error handling**: try/catch blocks work with async code (replaces .catch() chaining)
- **Comparison to generators**: "Behavior of async/await is similar to combining generators and promises"
- **Hoisting**: async function declarations hoisted like regular functions
- **ECMAScript standard**: Part of ECMAScript 2027 Language Specification

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Browser support | Baseline widely available | Chrome 55, Firefox 52, Safari 10.1, Edge 15 (2016-2017) |
| Standard | ECMAScript 2027 | Official language specification |

## Questions this source addresses
- Q2: What are behavioral patterns (Strategy via callbacks, Observer) and how do languages internalize them?
- Q6: How have modern languages absorbed, replaced, or automated classical design patterns?
- Q4: How do concurrency patterns evolve with language features (async/await vs. callback-based concurrency)?

## Connections to other sources
- Extends: GoF Strategy pattern (S007) — async/await replaces callback-based strategy for asynchronous flow
- Supports: S009 (pattern evolution) — language features absorbing pattern complexity
- Supports: Peter Norvig critique (S007) — another instance of patterns simplified by language primitives
- Complements: Promise/Future pattern (concurrency primitive becoming language-level)
