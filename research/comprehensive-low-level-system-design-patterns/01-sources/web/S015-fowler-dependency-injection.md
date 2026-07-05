## Citation block
- **ID**: S015
- **Title**: Inversion of Control Containers and the Dependency Injection pattern
- **Author / org**: Martin Fowler
- **URL**: https://martinfowler.com/articles/injection.html
- **Date published**: 2004-01-23
- **Date accessed**: 2026-06-22
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Martin Fowler, renowned software architect and author
- **Publication credibility**: high — seminal article that coined "Dependency Injection" term
- **Methodology disclosed**: yes — detailed comparison with code examples
- **Conflicts of interest**: none
- **Overall credibility**: high

## Summary
Seminal article that established "Dependency Injection" as the preferred term over "Inversion of Control" for service assembly. Compares three injection styles (constructor, setter, interface) with Service Locator pattern. Argues for separating configuration from use as fundamental design principle. Discusses tradeoffs: Service Locator creates dependency on locator itself, Dependency Injection removes this but uses inversion which can be harder to understand/debug. Recommends starting with constructor injection, switching to setter when constructor becomes unwieldy.

## Key points
- **Terminology shift**: "Inversion of Control is too generic a term... we settled on the name Dependency Injection"
- **Core pattern problem**: "How do we assemble plugins into an application?" — separating interface from implementation at deployment time
- **Three injection types**: Constructor (type 3 IoC), Setter (type 2 IoC), Interface (type 1 IoC)
- **Service Locator alternative**: Component asks for service explicitly vs. service "appears" via injection
- **Constructor vs. Setter tradeoff**: "My preference is to start with constructor injection, but be ready to switch to setter injection as soon as problems start"
- **Constructor advantages**: Immutability, clear statement of required dependencies, valid object at construction
- **Setter advantages**: Handles many parameters, named setters clarify string parameters, avoids constructor explosion with inheritance
- **Service Locator advantages**: More straightforward, easier to understand than inversion, suitable for application code
- **Dependency Injection advantages**: Better for components used in multiple applications, no dependency on locator interface, explicit dependencies
- **Fundamental principle**: "The important issue is to ensure that configuration of services is separated from their use"
- **Testing**: "Both are very amenable to stubbing — I suspect this observation comes from projects where people don't make effort to ensure their service locator can be easily substituted"

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Injection styles | 3 | Constructor, Setter, Interface |
| Pattern comparison | 2 | Dependency Injection vs. Service Locator |
| Frameworks discussed | 4 | PicoContainer, Spring, Avalon, (general lightweight containers) |

## Questions this source addresses
- Q3: What are creational patterns (Factory, Abstract Factory) and how do frameworks automate them?
- Q6: How have modern languages and frameworks absorbed design patterns (DI containers replacing manual Factory implementations)?

## Connections to other sources
- Foundation for: Understanding how frameworks internalize Factory and Builder patterns
- Supports: S009 (pattern evolution) — frameworks absorbing creational pattern responsibility
- Complements: Modern framework architecture (Spring, .NET Core DI, etc.)
