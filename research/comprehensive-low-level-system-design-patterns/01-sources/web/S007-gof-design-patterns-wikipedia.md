## Citation block
- **ID**: S007
- **Title**: Design Patterns: Elements of Reusable Object-Oriented Software
- **Author / org**: Wikipedia (citing Gamma, Helm, Johnson, Vlissides)
- **URL**: https://en.wikipedia.org/wiki/Design_Patterns
- **Date published**: 1994 (book), article updated 2026-06-03
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Wikipedia article on the canonical GoF book by the original authors (Gamma, Helm, Johnson, Vlissides)
- **Publication credibility**: high — well-maintained Wikipedia article with citations to primary source
- **Methodology disclosed**: yes — article documents the book structure and pattern catalog
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
Comprehensive reference to the Gang of Four (GoF) book that defined 23 classic design patterns organized into Creational, Structural, and Behavioral categories. Documents foundational principles ("program to an interface, not an implementation"; composition over inheritance) and includes critical reception noting that 16 of 23 patterns can be simplified or eliminated in languages with more powerful abstractions (Norvig's critique). The authors themselves acknowledged in 2009 that they would refactor the book and potentially remove Singleton.

## Key points
- **23 GoF patterns organized into 3 categories**: 5 Creational (Abstract Factory, Builder, Factory Method, Prototype, Singleton), 7 Structural (Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy), 11 Behavioral (Chain of Responsibility, Command, Interpreter, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method, Visitor)
- **Composition over inheritance**: "Favor 'object composition' over 'class inheritance'" — inheritance breaks encapsulation, composition provides black-box reuse
- **Delegation as pattern replacement**: Authors describe delegation as "an extreme form of object composition that can always be used to replace inheritance"
- **Critical pressure-first insight (Paul Graham)**: "When I see patterns in my programs, I consider it a sign of trouble. The shape of a program should reflect only the problem it needs to solve."
- **Peter Norvig critique**: 16 of 23 GoF patterns are "simplified or eliminated by language features in Lisp or Dylan" — patterns often compensate for missing language features
- **Authors' 2009 retrospective**: Would recategorize some patterns, add dependency injection, type object, null object; Gamma wanted to remove Singleton but no consensus
- **Inheritance warning**: "Because inheritance exposes a subclass to details of its parent's implementation, it's often said that 'inheritance breaks encapsulation'"
- **Dynamic software complexity**: "Dynamic, highly parameterized software is harder to understand and build than more static software"

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Total patterns in GoF | 23 | 5 Creational, 7 Structural, 11 Behavioral |
| Patterns simplified/eliminated in Lisp/Dylan | 16 of 23 | Peter Norvig analysis (1998) |
| Copies sold | >500,000 | In English + 13 other languages |
| Publication year | 1994 | Original GoF book |

## Questions this source addresses
- Q1: What are the key structural design patterns and what pressures do they relieve?
- Q2: What are the key behavioral design patterns and how do they manage interaction complexity?
- Q3: What are the key creational design patterns and how do they address construction complexity?
- Q6: How have modern languages absorbed, replaced, or automated certain classical design patterns?

## Connections to other sources
- Extends: S001 (Refactoring.Guru catalog) — provides historical context and criticism
- Contradicts: None yet — but presents critical perspective that many patterns are language workarounds
- Foundation for: Understanding when patterns are pressure-driven vs. language-gap workarounds
