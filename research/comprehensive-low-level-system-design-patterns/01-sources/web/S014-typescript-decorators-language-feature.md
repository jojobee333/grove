## Citation block
- **ID**: S014
- **Title**: Decorators (TypeScript Handbook)
- **Author / org**: TypeScript Team / Microsoft
- **URL**: https://www.typescriptlang.org/docs/handbook/decorators.html
- **Date published**: Ongoing (updated 2026-06-22)
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — TypeScript core team documentation
- **Publication credibility**: high — official language documentation
- **Methodology disclosed**: yes — detailed examples with code and evaluation order
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
TypeScript's decorator feature provides meta-programming syntax for class declarations and members at the language level, reducing need for manual Decorator pattern implementation. Supports decorators for classes, methods, accessors, properties, and parameters. Demonstrates how modern languages absorb classical patterns as first-class features through standardization and compiler support. Stage 3 decorator support available since TypeScript 5.0 (note: document describes stage 2 experimental decorators).

## Key points
- **Language-level pattern absorption**: Decorators as language feature eliminate need for manual Decorator pattern boilerplate
- **Five decorator types**: Class, Method, Accessor, Property, Parameter decorators
- **Composition and evaluation order**: Multiple decorators compose like function composition — evaluate top-to-bottom, call bottom-to-top
- **Metadata support**: Experimental emitDecoratorMetadata provides design-time type information at runtime (via reflect-metadata library)
- **Factory pattern**: Decorator factories provide parameterized decorator creation
- **Stage evolution**: NOTE in document: "This document refers to an experimental stage 2 decorators implementation. Stage 3 decorator support is available since Typescript 5.0"
- **Pattern examples**: @sealed (prevents modification), @enumerable (property configuration), @validate (runtime validation), @required (parameter checking)

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Decorator types | 5 | Class, Method, Accessor, Property, Parameter |
| Evaluation order | Bottom-to-top | After top-to-bottom expression evaluation |
| Standardization status | Stage 3 (TS 5.0+) | Experimental stage 2 in earlier versions |

## Questions this source addresses
- Q6: How have modern languages absorbed, replaced, or automated certain classical design patterns?
- Q2: What are behavioral patterns (Decorator) and how do languages internalize them?

## Connections to other sources
- Extends: S007 (GoF Decorator pattern) — language-level implementation
- Supports: S009 (pattern evolution) — example of pattern absorption into language
- Supports: Peter Norvig critique (S007) — another instance of language features reducing pattern need
