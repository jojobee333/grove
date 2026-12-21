# Distributed systems

What guarantees can a reservation service make when deliveries, clients and workers fail independently?

## Learner and deliverable

Prepare a research report for C09 in the [Grove redesign](../../../docs/engineering-mastery/Grove-Redesign.md). The learner is practicing independent mid-level backend work. Budget 30 hours across three 60-minute sessions each week, including setup, feedback and retries. Use synthetic examples, Python interviews and the Java/Spring reservation service. Keep employer materials out of the course.

## Scope and existing material

Build from Practicum L08, Styles L09, L12–L13 and L16. Add executable failure schedules using local workers. Introduce a separate process only where the experiment requires it.

Use the [module brief](../../../docs/engineering-mastery/authoring/C09.json) to check coverage. Trace each teachable claim to evidence and label unverified project choices. Avoid generalizing a single case or vendor guarantee.

## Performance target

Handle a cancellation that arrives before a sale notification. Demonstrate a defined final state and document remaining limits for external side effects.
