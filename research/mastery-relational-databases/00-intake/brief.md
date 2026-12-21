# Relational databases

How should a reservation database enforce business invariants while supporting accurate reports and safe changes?

## Learner and deliverable

Prepare a research report for C07 in the [Grove redesign](../../../docs/engineering-mastery/Grove-Redesign.md). The learner is practicing independent mid-level backend work. Budget 36 hours across three 60-minute sessions each week, including setup, feedback and retries. Use synthetic examples, Python interviews and the Java/Spring reservation service. Keep employer materials out of the course.

## Scope and existing material

Build native lessons for weeks 48–50 using Practicum L04–L05 as later cases and Enterprise L13–L15 as integration references. Supply a disposable local PostgreSQL database, deterministic seed, two-session scripts and reset instructions.

Use the [module brief](../../../docs/engineering-mastery/authoring/C07.json) to check coverage. Trace each teachable claim to evidence and label unverified project choices. Avoid generalizing a single case or vendor guarantee.

## Performance target

Deliver an atomic seat swap with a forced failure between writes. Show database state before and after, explain lock ordering and identify a retryable failure.
