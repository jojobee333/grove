## Citation block
- **ID**: S017
- **Title**: What Is Ownership? (The Rust Programming Language Book)
- **Author / org**: Rust Team
- **URL**: https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html
- **Date published**: Ongoing (official documentation)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Official Rust documentation team
- **Publication credibility**: high — Canonical Rust book
- **Methodology disclosed**: yes — detailed examples with diagrams
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
Rust's ownership system is a language-level pattern for memory safety without garbage collection. Three ownership rules enforced at compile time: each value has one owner, only one owner at a time, value dropped when owner goes out of scope. Move semantics by default (shallow copy + invalidate source), explicit clone() for deep copy, Copy trait for stack-only types. Demonstrates how modern language design can internalize complex resource management patterns (RAII from C++) at the type system level, preventing entire classes of bugs (double-free, use-after-free, dangling pointers) at compile time rather than runtime.

## Key points
- **Three ownership rules**: 1) Each value has an owner, 2) Only one owner at a time, 3) Value dropped when owner goes out of scope
- **Move semantics default**: Assignment transfers ownership and invalidates source (not shallow copy — source becomes invalid)
- **Pattern internalization**: "In C++, this pattern of deallocating resources at the end of an item's lifetime is sometimes called RAII. The drop function in Rust will be familiar to you if you've used RAII patterns"
- **Compile-time enforcement**: "If any of the rules are violated, the program won't compile. None of the features of ownership will slow down your program while it's running"
- **Explicit deep copy**: clone() method signals expensive heap data duplication
- **Copy trait**: Types with known size at compile time (stack-only) can auto-copy without moving
- **Function semantics**: Passing to function moves or copies (same as assignment)
- **Return value transfer**: Returning from function transfers ownership to caller
- **Memory management pressure**: "Main purpose of ownership is to manage heap data... keeping track of what parts of code are using what data on the heap, minimizing duplicate data, cleaning up unused data"

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Ownership rules | 3 | Each value one owner, one owner at time, dropped when out of scope |
| Memory safety guarantees | Compile-time | No runtime overhead |
| Copy trait types | 5 categories | Integers, bool, floats, char, tuples of Copy types |

## Questions this source addresses
- Q4: What are concurrency patterns and how do languages internalize them (ownership prevents data races)?
- Q6: How have modern languages absorbed design patterns (RAII from C++ → ownership system)?
- Meta: Type-system level pattern enforcement — moving from runtime convention to compile-time guarantee

## Connections to other sources
- Extends: RAII pattern (C++) — language-level enforcement of resource management
- Supports: S009 (pattern evolution) — patterns becoming type system features
- Supports: Peter Norvig critique (S007) — languages absorbing pattern complexity
- Complements: S016 (async/await) — both are examples of pattern internalization at language level
