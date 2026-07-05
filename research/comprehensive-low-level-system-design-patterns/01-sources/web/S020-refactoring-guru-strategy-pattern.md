## Citation block
- **ID**: S020
- **Title**: Strategy Design Pattern
- **Author / org**: Refactoring.Guru (Alexander Shvets)
- **URL**: https://refactoring.guru/design-patterns/strategy
- **Date published**: Ongoing (updated 2026)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Alexander Shvets, design patterns educator
- **Publication credibility**: high — Widely-used patterns reference
- **Methodology disclosed**: yes — problem/solution structure, pros/cons explicit
- **Conflicts of interest**: none (educational site)
- **Overall credibility**: high

## Summary
Strategy pattern addresses pressure of multiple algorithm variants within single class causing bloat, merge conflicts, and tight coupling. Extract algorithms into separate strategy classes with common interface, context delegates to strategy object. Detailed pressure-first analysis: massive conditional statements, frequent algorithm changes, class explosion from subclassing variants. **Critical con**: "If you only have a couple of algorithms and they rarely change, there's no real reason to overcomplicate the program" — explicit threshold for when pattern adds unnecessary complexity. Modern functional languages absorb this via higher-order functions and anonymous functions.

## Key points
- **Core pressure**: "Each time you added a new routing algorithm, the main class doubled in size... beast became too hard to maintain"
- **Team friction**: "Teammates... spend too much time resolving merge conflicts... implementing new feature requires changing same huge class"
- **Pattern mechanics**: Context has field for strategy reference, delegates work instead of executing itself
- **Runtime switching**: "You can swap algorithms used inside an object at runtime"
- **Open/Closed Principle**: "You can introduce new strategies without having to change the context"
- **Composition over inheritance**: "You can replace inheritance with composition"
- **Overuse warning**: "If you only have a couple of algorithms and they rarely change, there's no real reason to overcomplicate the program with new classes and interfaces"
- **Modern alternative**: "A lot of modern programming languages have functional type support... you could use these functions exactly as you'd have used strategy objects, but without bloating your code with extra classes"
- **Client burden**: "Clients must be aware of differences between strategies to be able to select a proper one"
- **Applicability threshold**: Use when you have "massive conditional statement that switches between different variants of the same algorithm"

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Pattern type | Behavioral | GoF classification |
| Related patterns | 6 | Bridge, State, Command, Decorator, Template Method, State |

## Questions this source addresses
- Q2: What are behavioral patterns and what design pressures justify their cost (algorithm selection, runtime flexibility)?
- Meta: Pressure-first analysis — explicit thresholds for when pattern justified vs. overengineered
- Q6: How have languages absorbed patterns (functional programming + lambdas eliminate need for Strategy classes)?

## Connections to other sources
- Extends: S007 (GoF) — detailed pressure analysis for one of 11 behavioral patterns
- Supports: Norvig critique (S007) — "modern languages have functional type support" that makes Strategy pattern unnecessary
- Complements: S016 (async/await) — another example of pattern absorbed by language features
- References: Template Method, State, Command, Bridge, Decorator patterns
