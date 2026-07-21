## Citation block
- **ID**: S010
- **Title**: Overview of ASP.NET Core MVC
- **Author / org**: Steve Smith / Microsoft ASP.NET Core team
- **URL**: https://learn.microsoft.com/en-us/aspnet/core/mvc/overview
- **Date published**: Updated 2026-04-29
- **Date accessed**: 2026-07-09
- **Status**: active

## Credibility assessment
- **Author expertise**: high — Microsoft official documentation by ASP.NET Core architects
- **Publication credibility**: high — Microsoft Learn official documentation, regularly maintained
- **Methodology disclosed**: yes — based on ASP.NET Core framework design and implementation
- **Conflicts of interest**: possible — Microsoft-specific implementation, but pattern is technology-agnostic
- **Overall credibility**: high

## Summary
Comprehensive overview of MVC pattern as implemented in ASP.NET Core framework. Defines the three components (Model, View, Controller) with clear separation of concerns and dependency rules. Emphasizes testability benefits, explains why the pattern helps "scale the application in terms of complexity because it's easier to code, debug, and test something (model, view, or controller) that has a single job." Includes practical implementation details for routing, model binding, validation, and integration with modern web standards.

## Key points
- **Core pattern definition**: "The Model-View-Controller (MVC) architectural pattern separates an application into three main groups of components: Models, Views, and Controllers. This pattern helps to achieve separation of concerns"
- **Dependency rule (critical)**: "Both the view and the controller depend on the model. However, the model doesn't depend on the view or the controller. This is one of the key benefits of the separation. This separation allows the model to be built and tested independent of the visual presentation"
- **Model responsibilities**: "The Model in an MVC application represents the state of the application and any business logic or operations that should be performed by it. Business logic should be encapsulated in the model, along with any implementation logic for persisting the state of the application"
- **View responsibilities**: "Views are responsible for presenting content through the user interface... There should be minimal logic within views, and any logic in them should relate to presenting content"
- **Controller responsibilities**: "Controllers are the components that handle user interaction, work with the model, and ultimately select a view to render... the controller is the initial entry point, and is responsible for selecting which model types to work with and which view to render"
- **Controller anti-pattern warning**: "Controllers shouldn't be overly complicated by too many responsibilities. To keep controller logic from becoming overly complex, push business logic out of the controller and into the domain model"
- **Testability**: "The framework's use of interfaces and dependency injection make it well-suited to unit testing... make integration tests quick and easy"
- **Key benefit for change**: "If presentation code and business logic are combined in a single object, an object containing business logic must be modified every time the user interface is changed. This often introduces errors and requires the retesting of business logic after every minimal user interface change"

## Data and statistics
| Claim | Value | Context |
|-------|-------|---------|
| Framework type | Open source, testable | ASP.NET Core MVC characteristics |

## Questions this source addresses
- Q1: Pattern Structure & Intent (MVC — three components, interaction diagram, dependency rules)
- Q2: Implementation Guidance (routing, model binding, validation, dependency injection, filters in ASP.NET Core context)
- Q3: Application Criteria (web applications needing separation of UI and business logic, testable systems)
- Q4: Tradeoffs & Costs (framework overhead vs flexibility gain, learning curve)
- Q6: Anti-pattern Recognition (overly complicated controllers, business logic in views, tight coupling between layers)
- Q7: Practical Examples (ASP.NET Core implementation with routing patterns, attribute routing, model binding examples)

## Connections to other sources
- Extends: S001 (Fowler) MVC discussion with concrete implementation guidance
- Complements: S004 (Hexagonal) — Controllers can be primary adapters in hexagonal architecture
- Relates to: S002 (Azure) Web API patterns — MVC controllers can serve both web pages and API endpoints
