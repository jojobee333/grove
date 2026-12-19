# What Architecture Is and Why It Pays

**Module**: M01 · Foundations of Architecture · **Type**: core · **Estimated time**: 25 min
**Outcomes**: O1 · **Atoms**: A001, A002, A003, A004, A005, A006, A007

## Why this matters
Every later lesson compares styles, and a comparison needs a shared idea of what is being compared. This lesson defines architecture in the way working developers use the word, and it removes the most expensive myth in the field: that good internal structure is a luxury you buy with delivery speed. That serves outcome O1.

## Prior knowledge check
1. Name one reason a codebase gets slower to change over time.
2. What does "high-level component" mean in a system you know?

<details><summary>Answers</summary>

1. Accumulated shortcuts, tangled dependencies or missing tests; any of these makes each change riskier.
2. A large part such as the web front end, the order logic or the database; learner answers will vary.
</details>

## Core idea
Architecture is commonly defined as the fundamental organization of a system, or the way its highest-level components are wired together (A001). The trouble is the word "fundamental". Ralph Johnson reframes architecture as the shared understanding that expert developers have of the system design, because nothing objective defines what counts as fundamental (A002). On that view, architecture is whatever your best people agree is hard to change and important to get right.

Thinking architecturally therefore means deciding what is important and spending energy keeping those elements in good condition (A003). It is a habit of attention, not a diagram. A team that has never drawn a box still has an architecture; it simply has not chosen it.

Why spend the energy? Poor architecture produces cruft, which makes software harder to modify, slows new features and adds defects (A004). The popular belief is that quality is a trade: you go slower now for a better design later. The evidence says otherwise. Experienced developers find that attention to internal quality pays off within weeks, not months (A005). Believing that higher internal quality always costs more is therefore wrong, because higher internal quality is cheaper over time (A006).

One more calibration point: size. Application size is best measured by the number of people involved, from a few developers to a few hundred (A007). Lines of code say little. People count tells you how much coordination the structure must support, and it returns in Lessons L06 to L08 when we choose between a monolith and services.

## Worked example
Two teams build the same invoicing feature; this scenario is illustrative.

**Team A** skips cleanup. In week one the feature ships a day early. By week four every change to tax rules touches five files, and a bug fix breaks a report. Cruft has arrived (A004).

**Team B** spends a few hours each week keeping the invoice rules in one place and tests close to them. Week one is slightly slower. By week four they add a new discount in an hour.

Step 1: identify the "important elements" (A003): the invoice rules and their data. Step 2: protect them with tests and a single home. Step 3: measure after weeks, not months (A005). The cheaper team over time is B (A006).

## Try it
1. In one sentence, give Johnson's view of architecture. ____
2. A manager says "we cannot afford clean code this quarter". Write a response that cites the time horizon in which quality pays back.
3. Your team has 4 developers; a neighbour has 300. Explain why "application size" differs between them even if the code is similar.

<details><summary>Solutions</summary>

1. Architecture is the shared understanding expert developers have of the system design (A002).
2. Internal quality pays off within weeks, not months, so skipping it slows the same quarter (A005, A006).
3. Size is best measured by people involved (A007); the 300-person system needs far more coordination structure.
</details>

## Common mistakes
- **"Architecture is the diagram."** It feels right because diagrams are visible. Architecture is the shared understanding of what is fundamental, and the diagram is only a record of it (A001, A002).
- **"Quality costs speed."** It feels right because cleanup takes time today. Internal quality pays back within weeks and is cheaper over time (A005, A006).
- **"Big systems mean lots of code."** Size is better judged by the number of people involved (A007).

## Retrieval practice
1. (Recall) How does Fowler's guide define architecture, and what is the alternative view from Ralph Johnson?
2. (Why) Why is it wrong to believe higher internal quality always costs more?
3. (Apply) A team of eight ships fast but every change causes new bugs. Which symptom from this lesson is it, and what do you do first?

<details><summary>Answers</summary>

1. The fundamental organization, or highest-level components wired together (A001); or the shared understanding experts have of the design (A002).
2. Because it is cheaper over time, with payback within weeks (A005, A006).
3. Cruft (A004). Identify the important elements and keep them in good condition (A003).
</details>

## Summary & links
- Architecture is the fundamental organization of a system, or the experts' shared understanding of it (A001, A002).
- Thinking architecturally is deciding what matters and keeping it in good condition (A003).
- Internal quality pays back within weeks (A005, A006).

**Atoms**: A001, A002, A003, A004, A005, A006, A007 · [Next](./L02-quality-attributes-and-tradeoff-analysis.md) →

Go deeper: [S015 Fowler on software architecture](../../research/architectural-styles-for-software-systems/01-sources/web/S015-fowler-architecture-guide.md)
