# Software Engineering Mastery • redesign workspace

1. Read [the plan](Grove-Redesign.md) or download [the standalone HTML edition](Grove-Redesign.html).
2. Filter [the work queue](Grove-Backlog.csv) by requirement and dependency.
3. Inspect the [course briefs](authoring/), [exercise register](authoring/problem-register.json) and [learner settings](authoring/learner.json).
4. Review the [three-pilot evidence register](../../research/engineering-mastery-pilots/01-sources/index.md) and [research state](../../research/engineering-mastery-pilots/state.json).
5. Compare [synthetic progress](fixtures/migration-preview.json) before and after a proposed edition change. This example specifies what to preserve. It does not run a migration.

## What is ready

The 13 authoring briefs document 55 proposed modules and 396 study hours. Each listed source activity includes its legacy week and a proposed check. The problem register retains all 100 problem IDs, including six reserve problems. Hashes identify the inspected source version and help detect content drift. The activity inventory does not convert prior checkboxes into demonstrated skill.

The briefs are authoring inputs. They are deliberately outside the published catalog until research, course mapping, assessment review and learner walkthroughs are complete.

| Pilot | Source and prerequisites | Evidence available | Remaining acceptance work |
|---|---|---|---|
| [C03](authoring/C03.json) · Two Sum | Foundations L23, loops, indexing and dictionary lookup. S001–S004. | Baseline and optimized functions compared over lengths 0–6, values −2 to 2 and targets −5 to 5. | Time the three sessions and observe a fresh tie-rule change. |
| [C04](authoring/C04.json) · Threads | Legacy 24 uses an external guide. Requires mutable state, interval boundaries and tracing. S005–S007. | Boundary cases plus paired write-only and whole-operation locks. | Teach the trace internally. Check independent transfer to a last-ticket example. |
| [C08](authoring/C08.json) · Reservations | Practicum L01, Java records, sets and test basics. S008–S011. | One-process Java fixture checks duplicate values, a wrong-key control and a changed scope. | Pin and test a Java 17 Spring starter and JUnit mutation. Count setup inside the second session. |

## Reproduce the author checks

Run from the repository root without Python optimization. The fixtures use only standard libraries. Keep them outside the learner-facing quiz.

```sh
python -B curriculum/engineering-mastery/reference.py
python -B docs/engineering-mastery/fixtures/verify.py
java docs/engineering-mastery/fixtures/PilotChecks.java
```

On 2026-12-21 the original 300 examples matched. The inventory check and 214,841 pair comparisons passed. Each of 20 paired trials produced 1 for the intentional lost update and 2 for the protected update. The Java fixture passed on OpenJDK 21. The available installation could not target release 17. No Maven build, browser workflow, actual migration or independent learner trial has run. A passing fixture verifies these inputs only.

The reviewed plan records the previous design phase. Follow Git history and research state for subsequent work. Production publishing and any change to stored learner progress remain separate.
