## Citation block
- **ID**: S006
- **Title**: Fearless Concurrency - The Rust Programming Language
- **Author / org**: The Rust Team
- **URL**: https://doc.rust-lang.org/book/ch16-00-concurrency.html
- **Date published**: Continuously updated (current edition)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: High — Official Rust language book from the Rust team
- **Publication credibility**: High — Authoritative documentation for Rust language
- **Methodology disclosed**: Yes — Chapter introduces Rust's concurrency model and ownership guarantees
- **Conflicts of interest**: None — Educational resource
- **Overall credibility**: High

## Summary
Rust's approach to concurrency leverages ownership and type systems to catch concurrency errors at compile time rather than runtime. "Fearless concurrency" means the compiler prevents data races and thread safety violations before code runs. Rust provides both message-passing (channels) and shared-state concurrency with strict safety guarantees through `Send` and `Sync` traits.

## Key points
- **Compile-time safety** — "Many concurrency errors are compile-time errors in Rust rather than runtime errors"
- **Ownership prevents data races** — Type system enforces that only one thread can mutate data at a time
- **Fearless concurrency** — "Write code that is free of subtle bugs and is easy to refactor without introducing new bugs"
- **Multiple concurrency models** — Message-passing via channels AND shared-state with locks, both safe
- **`Send` and `Sync` traits** — Extend concurrency guarantees to user-defined types
- **Language-level safety** — Not just library conventions, but compiler-enforced guarantees
- Lower-level control than higher-level languages but with safety guarantees

## Data and statistics
| Rust Concurrency Feature | Safety Mechanism | Pressure Relieved |
|--------------------------|------------------|-------------------|
| Ownership + borrowing | Compile-time data race prevention | Runtime concurrency bugs |
| Send trait | Marks types safe to transfer between threads | Accidental sharing of non-thread-safe data |
| Sync trait | Marks types safe to reference from multiple threads | Unsafe concurrent access |

## Questions this source addresses
- Q4: Concurrency patterns — demonstrates how modern language features (ownership, type system) prevent concurrency issues
- Q6: Modern language absorption — Rust's ownership model provides compile-time concurrency safety without explicit patterns
- Shows pressure-first: data races and thread safety bugs → ownership system that prevents them at compile time

## Connections to other sources
- Contrasts with Go's runtime approach (goroutines + channels)
- Complements traditional concurrency patterns by making them safe by construction
- Demonstrates when language features replace the need for certain patterns
