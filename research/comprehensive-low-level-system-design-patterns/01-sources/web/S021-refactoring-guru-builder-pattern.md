## Citation block
- **ID**: S021
- **Title**: Builder Design Pattern
- **Author / org**: Refactoring.Guru (Alexander Shvets)
- **URL**: https://refactoring.guru/design-patterns/builder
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
Builder pattern addresses "telescoping constructor" pressure — complex objects with many optional parameters lead to either subclass explosion OR monstrous constructor with unused parameters. Extract object construction into separate builder classes with step-by-step methods. Detailed pressure-first analysis: telescoping constructor anti-pattern ("constructor with ten optional parameters... very inconvenient"), subclass combinatorial explosion ("considerable number of subclasses... any new parameter requires growing hierarchy even more"). Director optional for reusing construction sequences. **Critical insight**: Modern builder implementations often use method chaining (fluent interface) which isn't in original GoF but has become standard practice.

## Key points
- **Core pressure**: "Monstrous constructor with lots of parameters" OR "considerable number of subclasses for every possible configuration"
- **Telescoping constructor smell**: "Constructor with ten optional parameters... calling such a beast is very inconvenient... cram dozens of parameters"
- **Parameter sparsity**: "Not all parameters are needed at all times... majority of cases most parameters will be unused"
- **Step-by-step construction**: "You don't need to call all of the steps. You can call only those steps that are necessary"
- **Multiple representations**: "Several different builder classes... implement same set of building steps, but in different manner"
- **Director role**: "Director class defines order to execute building steps... good place to put various construction routines to reuse across program"
- **Director optional**: "Having director class in your program isn't strictly necessary"
- **Fetching result**: "Method for fetching result can't be declared inside builder interface... various builders may construct products that don't have common interface"
- **Tradeoff**: Complexity increased — "pattern requires creating multiple new classes"
- **Applicability threshold**: "Use Builder to get rid of 'telescoping constructor'" OR "when you want code to create different representations" OR "to construct Composite trees"

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Pattern type | Creational | GoF classification |
| Related patterns | 6 | Factory Method, Abstract Factory, Prototype, Composite, Bridge, Singleton |

## Questions this source addresses
- Q3: What are creational patterns and when do construction complexities justify pattern overhead (optional parameters, multiple representations)?
- Meta: Pressure-first analysis — explicit anti-pattern (telescoping constructor) that Builder solves
- Meta: Pattern evolution — modern fluent interface variant not in original GoF

## Connections to other sources
- Extends: S007 (GoF) — detailed pressure analysis for one of 5 creational patterns
- Supports: Pressure-first lens — clear problem statement (telescoping constructor) and applicability threshold
- Evolution: Modern practice adds fluent interface (method chaining) not in original GoF
- Complements: S015 (Dependency Injection) — DI frameworks often use Builder pattern internally
- References: Composite, Factory Method, Abstract Factory patterns
