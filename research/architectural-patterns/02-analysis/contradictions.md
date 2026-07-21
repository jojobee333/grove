# Contradictions — Architectural Patterns Research

Contradictions are meaningful disagreements between sources about the same topic that impact the research question.

## Contradiction 1: CQRS pattern urgency and risk assessment

**Source A**: S002 (Azure Cloud Design Patterns) presents CQRS as a standard pattern in the catalog alongside others, with neutral tone: "Separate operations that read data from those that update data by using distinct interfaces" — optimizes for Performance Efficiency pillar. Lists use cases without strong cautionary language.

**Source B**: S007 (Fowler CQRS) issues explicit warnings: "for most systems CQRS adds risky complexity" and "the majority of cases I've run into have not been so good, with CQRS seen as a significant force for getting a software system into serious difficulties." Emphasizes "very much the minority case" for suitability.

**Possible explanation**: 
- **Different contexts**: Azure documentation targets cloud architects already working at scale where CQRS pressures (high read/write disparity, distributed systems) are more common. Fowler's experience spans projects at all scales where CQRS is often prematurely applied.
- **Different roles**: Azure provides a pattern catalog for architects who already decided to use the pattern. Fowler advises when to choose it in the first place.
- **Time period**: Fowler's article (2011) reflects early CQRS adoption when misuse was rampant. Azure catalog (2026 update) may reflect matured understanding and tooling.

**Resolution**:
- [X] Resolved — Both sources agree CQRS has specific valid use cases (Fowler: "complex domains OR high read/write disparity"; Azure: "Performance Efficiency pillar"). The disagreement is about default posture: Azure assumes context justifies the pattern (catalog for implementers), Fowler assumes most projects don't have the pressure (advice for decision-makers). These are complementary perspectives, not contradictory claims.

**Impact on research**: Medium — Must present CQRS with both the use-case criteria AND the risk warnings. Grove course should teach: (1) what CQRS is, (2) when it's needed (specific pressures), (3) why it usually isn't (Fowler's failure cases), (4) how to implement if justified (Azure guidance).

---

## Contradiction 2: MVC interpretation and implementation variance

**Source A**: S001 (Fowler Software Architecture Guide) notes: "Model-View-Controller (MVC) is one of the most misunderstood architectural patterns around, and systems using that name display a range of important differences, sometimes described under names like Application Model, Model-View-Presenter, Presentation Model, MVVM"

**Source B**: S010 (ASP.NET Core MVC) presents a specific canonical interpretation: Model holds state and business logic, View presents UI, Controller handles user interaction and selects views, with strict dependency rule (View and Controller depend on Model, Model doesn't depend on them).

**Possible explanation**:
- **Pattern evolution**: MVC has spawned multiple variants (MVP, MVVM, Presentation Model) addressing different UI paradigms (web, desktop, mobile). "MVC" has become an umbrella term.
- **Framework specificity**: ASP.NET Core MVC is one specific implementation optimized for server-side web rendering. Other frameworks implement different MVC interpretations.
- **Documentation purpose**: Fowler's guide acknowledges the diversity in the field. ASP.NET documentation teaches one specific, internally consistent implementation.

**Resolution**:
- [X] Resolved — No factual contradiction. Fowler observes that "MVC" means different things in different contexts. ASP.NET provides one specific interpretation. Both are accurate. The lesson for practitioners: when discussing "MVC," clarify which variant and which dependency rules are meant.

**Impact on research**: Low — For Grove course, this becomes a learning opportunity: "MVC is a family of patterns, not a single pattern. Always check: which components depend on which? Where does business logic live? Different frameworks make different choices."

---

## Contradiction 3: Repository pattern scope and DDD dependency

**Source A**: S005 (Fowler Repository) presents Repository as a general enterprise pattern: "A system with a complex domain model often benefits from a layer... that isolates domain objects from details of the database access code." Mentions DDD but doesn't require it: "You can also find a good write-up of this pattern in Domain Driven Design"

**Source B**: S004 (Cockburn Hexagonal) and S007 (Fowler CQRS) heavily link Repository to DDD Bounded Contexts. CQRS article says it "naturally fits" with DDD. Hexagonal article shows Repository as a secondary port adapter, implying it's part of a larger DDD-inspired architecture.

**Possible explanation**:
- **Pattern evolution**: Repository originated in PoEAA (2003) as a standalone pattern. DDD (2004) popularized it within a broader context. Later sources increasingly see Repository as part of DDD toolkit rather than standalone.
- **Community shift**: Early 2000s enterprise patterns were often applied piecemeal. Modern practice (2020s) tends to apply them as coherent sets (DDD patterns together, not individually).
- **Problem scale**: Simple CRUD apps may use Repository alone. Complex domains use it as one piece of a DDD architecture.

**Resolution**:
- [X] Resolved — Repository can be applied standalone (Fowler PoEAA view) OR as part of DDD architecture (modern practice). Both are valid. The pattern doesn't *require* DDD, but it's *commonly used* in DDD systems because both address complex domain modeling. Not a contradiction, but a pattern that exists at two levels: standalone enterprise pattern and DDD building block.

**Impact on research**: Low — For Grove course: "Repository is useful anytime you have a complex domain model, whether or not you're doing full DDD. If you're doing DDD, Repository is a standard tool. If you're not, it still helps separate domain logic from data access."

---

## Contradiction 4: Pipes and Filters implementation context

**Source A**: S009 (Hohpe Pipes and Filters) presents the pattern in a messaging/integration context: "Each filter exposes a very simple interface: it receives messages on the inbound pipe, processes the message, and publishes the results to the outbound pipe." Examples involve message encryption, authentication, duplicate elimination in enterprise integration scenarios.

**Source B**: S002 (Azure catalog) presents Pipeline pattern in ETL/data processing contexts and cloud services. S001 (Fowler) implies Pipeline relates to domain processing layers. Different implementations have different "pipe" semantics: Unix pipes (text streams), messaging systems (messages), ETL tools (data batches), function composition (return values).

**Possible explanation**:
- **Implementation variance**: "Pipes and Filters" is an architectural style (like Layering or MVC) that manifests differently depending on technology substrate. Message queues, Unix pipes, ETL tools, and function composition all implement the pattern with different pipe semantics.
- **Scope difference**: Hohpe focuses on enterprise integration (system-to-system messaging). Other uses apply the pattern within a single application (data transformation pipelines, processing chains).

**Resolution**:
- [X] Resolved — This isn't a contradiction but a recognition that Pipes and Filters is a general architectural style with multiple manifestations. The core principle (decompose processing into independent stages connected by conduits) remains constant. The "pipe" implementation (message queue, stream, function call) varies by context. Teaching: "Pipes and Filters appears in many forms — Unix pipes, message queues, ETL pipelines, function composition. Look for: independent processing stages, uniform interfaces, sequential data flow."

**Impact on research**: Low — Strengthens understanding that architectural patterns are abstract principles, not concrete implementations. Grove course should show multiple Pipes and Filters manifestations.

---

**Analysis complete.** 4 contradictions identified, all resolved through context analysis. No unresolved contradictions that would require disclosure as research limitations. Key insight: Apparent contradictions mostly reflect different contexts, audiences, or pattern evolution over time, not factual disagreements.
