# Grove · Software Engineering Mastery

Product and curriculum redesign · Planning edition

# 01 · What to build first

**Decision draft · 19 December 2026 · No production changes.** Target an independent mid-level backend engineer who can solve unfamiliar Python problems, ship and operate a Java/Spring Boot service, and explain design tradeoffs. Use evidence from this work to prepare for selective software engineering interviews and build toward architecture responsibilities. A study record alone cannot certify seniority or hiring readiness.

**Start with one learner journey.** Open Grove from a saved practicum link. Find the full program. Select Two Sum. Learn why lookup must precede insertion, write a solution from memory, see a counterexample, then return seven days later for a different problem. Pick up the correct week without searching or repeating completed work. Make this journey work before commissioning the whole catalog.

| Proposed scope | Decision |
|---|---|
| Learning path | 13 curriculum units. Adapt six from existing courses or selected modules. Commission seven dedicated courses. Keep standalone courses accessible. |
| Time | 132 study weeks × 3 hours = 396 hours, about 30 months before breaks. The previous plan allowed 282 hours. The extra 114 hours are a planning allowance for instruction, practice and review. Validate with timed pilots. |
| Delivery | Preserve the current 94-week edition and all 100 Python exercises. Release the new edition in independently usable batches. No automatic move between editions. |
| First checkpoint | Compare two navigation prototypes with realistic lesson content. Walk through one coding problem, one systems lesson and one Java lab before approving production work. |
| Constraints | Static GitHub Pages, local learning history, synthetic project data, no required cloud spending. No paid backend, account system or remote Java executor in the initial release. |

## First iteration — design and evidence only

1. **Reproduce the missing link** on an old controlled browser profile and a clean profile. Record the returned shell version for the catalog, practicum and program. Preserve local state.
2. **Make a content map** for the three pilots. Identify prerequisites, claims, lesson text, exercise, grading method, remediation and a delayed problem. Mark unsupported claims for research.
3. **Compare two clickable drafts** using the same material. A has a prominent Programs link and the current sidebar. B has a resume screen and program context above every assigned lesson. Test both on desktop and mobile.
4. **Walk through the drafts with the learner.** Ask the learner to find the program from the practicum, explain what to do next, open a lesson and return to the original week. Record wrong turns and time. Stop and revise any path requiring a direct URL or verbal directions.
5. **Decide whether to build.** Bring the walkthrough, timed workload, prototype choice and migration sample to the learner. Authorize only the first working slice. Backlog items N1, I1, M1, P1 and P2 describe this sequence.

## Why this plan changes the current experience

| Evidence | Implication |
|---|---|
| The program references 73 different lessons across 11 courses in 83 weeks. Eleven weeks use external guides. The reference is usually collapsed below the coding task. | Put the teaching and a worked example before independent work. Give each external week an in-app lesson and keep the source for deeper study. |
| The practicum contains 12 lessons, 60 cards, six module quizzes, one cumulative quiz and a final. All 48 questions across those eight quizzes are multiple choice. Written prompts are separate. | Preserve the useful material. Require code and explanations in the same assessment journey, with independent scores for each. |
| The original Week 51 assigns practicum L04 before L01 at Week 55. An entire practicum lesson carries 360 minutes of activities. | Teach SQL with a provided dataset before Spring. Map selected tasks and minutes explicitly. Never assign six hours on top of a three-hour week. |
| Of 451 lesson entries across the 22 indexed bundles, 19 have empty bodies, all in low-level design L39–L57. Only L01–L38 have source lessons in that folder. | Mark missing entries unavailable, audit the original outline, and repair them before claiming the full design course is complete. None of the 83 existing internal assignments references an empty body. |
| [PR #8](https://github.com/jojobee333/grove/pull/8) shipped a sidebar. The practicum displayed it, while the previously visited program page twice showed only the bundle prompt in the navigation area. | Test cached upgrades separately from placement. A persistent manual-import prompt on the program route is also a rendering issue. The exact cause in the learner's browser is unknown. |

# 02 · Product design

## Four destinations, one next action

| Screen | What appears first | Primary action | Secondary and recovery paths |
|---|---|---|---|
| Home | Current program, next activity, minutes, due review and last saved state | Continue the exact activity | First visit shows Start or placement. A missed week resumes without accumulating extra assignments. |
| Programs | Software Engineering Mastery, edition, current course, evidence and next milestone | Open roadmap | Preview all 13 units, see prerequisite reasons, switch to legacy edition. |
| Courses | Search, filters, course cards, relationship to program | Open standalone course | Link assigned lessons back to their program. Show incomplete availability honestly. |
| Practice | Due retries, coding, cards, written checks and mock history | Start the most relevant review | Filter by skill and status. Empty queue offers an unseen optional challenge. |
| Week | Outcome, prerequisites and three time-boxed sessions. Current task expanded. | Start or resume session | View phase map or return to course. Show existing notes and time left. |
| Lesson | Breadcrumb, objective, short prediction, concrete example, explanation, guided exercise | Try independently | Reveal graduated hints on request. Offer a precise retry and retain work on errors. |
| Evidence | Test output, artifact link or text, rubric, assistance used and review date | Save evidence | Local-only status, export, retry, restore. Explain storage failures before leaving. |

**Desktop.** Reserve the top bar for Home, Programs, Courses and Practice. Show the current course or phase in the left rail and keep the wide reading area for the task. Move infrequent import and export controls into Tools. Preserve keyboard and theme controls. On a standalone course, display “Used in Software Engineering Mastery” only when the mapping is real.

**Mobile.** Keep a labelled Programs shortcut visible outside the drawer. Use the drawer for the full course outline, with Escape, focus return and a visible close control. Stack instructions, editor and tests. Let code scroll horizontally inside its panel. The page itself must fit at 320 px. Test keyboard navigation, 200% zoom, visible focus, touch targets and status announcements.

**Avoid duplicate navigation.** Reuse the existing program entry above the course grid. Keep the current course filters scoped to courses. Pin a clear return action to the exact originating week on related content, including links opened in a new tab. A standalone visit offers “View program” and does not invent a prior week.

## Example screen copy for the draft

> **Software Engineering Mastery / Algorithm optimization / Two Sum**
>
> **Find two purchases that reach a target** · Session 1 of 3 · 60 min
>
> Return two different original positions. When several answers work, choose the earliest second position, then the earliest first one.
>
> **Predict** · What should happen with a single 3 and a target of 6?
>
> **Next action** · Trace the exhaustive search
>
> Later this week · Build the one-pass version · Solve a changed requirement
>
> Evidence · No independent attempt yet

The response is hidden until the learner commits a prediction or explicitly asks to see it. A learner who needs a hint can still finish practice. A separate fresh attempt earns independent evidence. Keep the example, code, test failure and retry close together.

## Progress with a clear meaning

Track four separate facts. **Activity** records what was opened or finished. **Demonstration** records work against a rubric. **Retention** records later independent success. **Readiness** summarizes performance across unfamiliar interviews. Never average them into a single percentage.

| Event | State change | Evidence required |
|---|---|---|
| Open, save, resume | New → in progress | Activity ID and draft saved locally. No completion from reading alone. |
| Ask for help | In progress → guided | Record highest hint or solution seen. Keep earlier independent attempts unchanged. |
| Submit | Attempt → needs work, guided pass or independent pass | Reproducible output, explanation and changed case. Tag automated, self-reported or peer-reviewed evidence separately. |
| Revisit | Pass → due after 7 days → retained or retry | Fresh variant, no revealed answer. A miss assigns a targeted example and another attempt. Sample again after 30 days. |
| Finish unit | Ready to advance or review recommended | Pass the unit transfer task and explain a limitation. Allow preview ahead and record overrides separately. |
| Interview rehearsal | Practice → two distinct scored loops | Use the rubric below. Keep incomplete dimensions visible and keep a history of previous attempts. |

**Weekly rhythm.** Three 60-minute blocks cover teaching, implementation and independent review. Count setup, tests, reading, cards and feedback in the 180 minutes. During weeks 35–124, use 30 minutes of the third block every other week for a fresh Python task, including a test and explanation. This gives 45 maintenance slots inside the budget. Move the slot within that fortnight if a pilot or transfer demonstration needs the full block. A lab with a fresh independent Python task may fulfill the slot. Put due work first. When a session overruns, carry work forward and drop optional enrichment. Never compress two weeks into the next one. A diagnostic can shorten a unit only when an unseen practical task and explanation both succeed.

## Interview and on-the-job evidence

Use 0 for absent or incorrect evidence, 1 for supported or incomplete work and 2 for an independent result that survives a follow-up. Record the prompt, time, help, output and one improvement. An independent mock requires fresh material. A self-score is provisional.

| Dimension | What earns 2 | If it falls short |
|---|---|---|
| Coding | In 40 minutes, clarify input, produce correct Python, test edge cases and explain both baseline and improved cost. | Return to the failed invariant in C02–03. |
| Testing | Demonstrate a red test, minimal fix, passing control and a changed requirement. | Rebuild one C05 regression and rerun it on a new defect. |
| Design | In 45 minutes, estimate demand with units, name the authority for data, trace failure and compare alternatives. | Redesign a C09–10 service under a different constraint. |
| Operations | Use measurements to distinguish two hypotheses, recover safely and verify the result. | Run a C11 incident drill with a different stimulus. |
| Communication | State an actual contribution, result and uncertainty. Defend the decision under questioning. | Rehearse C12 with a peer and revise the decision record. |

Aim for two consecutive distinct loops scoring 2 in every dimension. Split each loop across three sessions and include feedback in the same budget. Seek external feedback before treating self-scores as reliable. Use genuine experience stories and label simulations. Keep employer code and confidential data out of the project.

# 03 · Course construction briefs

The proposed path takes **132 study weeks or 396 hours**. Each module below includes teaching, practice and review. Use the final session of each course for an unfamiliar problem and the first review slot next course for a delayed retry. Leave the final retention check pending until at least seven days after the last mock. Use a subsequent maintenance session outside the 396-hour course estimate. If a learner needs more time, move the finish date. Keep the weekly ceiling at three hours.

Six adaptations reuse selected lessons and exercises. Seven new dedicated courses require their own research, teaching sequence and assessments even when a related lesson exists. The schedule counts the selected work once. It does not require completing all the original bundles alongside the new path.

| ID | Course | Scope | Study weeks | Hours | Prerequisites |
|---|---|---|---:|---:|---|
| C01 | Python fundamentals | Adapt | 6 | 18 | None |
| C02 | Data structures and algorithms | Adapt | 12 | 36 | C01 |
| C03 | Algorithm optimization | Adapt | 16 | 48 | C02 |
| C04 | Operating systems and networks | New | 10 | 30 | C01 |
| C05 | Clean code and testing | Adapt | 8 | 24 | C02 |
| C06 | Low-level design | Adapt | 8 | 24 | C05 |
| C07 | Relational databases | New | 12 | 36 | C04, C06 |
| C08 | Java and Spring Boot backend | Adapt | 14 | 42 | C06, C07 |
| C09 | Distributed systems | New | 10 | 30 | C08 |
| C10 | System design | New | 10 | 30 | C09 |
| C11 | Operations, cloud and security | New | 12 | 36 | C08, C10 |
| C12 | Engineering ownership | New | 6 | 18 | C11 |
| C13 | Interview practicum | New | 8 | 24 | C03, C12 |

**Sources.** Lesson IDs belong to the named source course. Python refers to Python Scripting Best Practices, Foundations to Algorithms and Data Structures Foundations, Interviews to Coding Algorithms Technical Interviews, and Practicum to the original Backend Engineering Practicum. Patterns means Comprehensive Low-Level System Design Patterns, Enterprise means Enterprise Application Architecture Patterns Under Pressure, and Styles means Architectural Styles for Software Systems. Validate content, links and examples again before import. In the inspected Patterns bundle L39–L57 have empty lesson bodies. Exclude them from required reading until restored and verified.

**Project continuity.** Use synthetic shows, seats and reservations throughout. Keep the Python work as small independent exercises and executable examples. Start the persistent Java project in C05, add persistence in C07, connect the HTTP API in C08, then operate it in C09–C12. Ship a working starter checkpoint with each project module so a missed week cannot block the next lab. Require the learner to explain any borrowed checkpoint before receiving credit.

## C01 · Python fundamentals

Adapt Python L01, L02, L03, L05 and L09. Add a beginner route through values, loops, tracing and tests before packaging. Let an experienced learner attempt the exit exercise first.

1. **Read a running program · 2 weeks.** Trace variables through a first-match scan. Return the first matching index or None. Compare predictions for index zero, duplicates and empty input with actual results.
2. **Functions and ownership · 2 weeks.** Parse a row of seat identifiers. Demonstrate an aliasing bug by mutating a shared list and write a test showing that the repaired function leaves its input unchanged.
3. **Reproducible tools · 2 weeks.** Convert the parser into an importable module with a command-line entry point. Provide a clean setup transcript, a failing-input example and a repeatable test command.

**Transfer check.** Change the scan to find the last available seat. Explain why a truthiness check loses index zero. Reproduce the result from a clean terminal.

## C02 · Data structures and algorithms

Adapt Foundations L01, L03–L10 and L18–L23. Add visual traces and operation counts before introducing library shortcuts. Start every puzzle with the simplest correct procedure.

1. **Sequences and strings · 2 weeks.** Compare palindrome reversal with inward pointers. Draw pointer positions for odd and even lengths and account for copied data.
2. **Links and work queues · 2 weeks.** Reverse a linked list, match brackets with a stack and serve a waitlist with a deque. Trace a broken link and an underflow.
3. **Hashing and identity · 3 weeks.** Detect duplicates, find the first unique symbol and solve Two Sum. Compare nested loops and a complement map on a single valid pair. Preserve original positions. Reserve multiple-pair tie rules and indexed sorting for C03.
4. **Ordered retrieval · 2 weeks.** Trace insertion into a skewed tree and use a heap for a priority waitlist. Compare worst-case search paths and specify a tie rule.
5. **Reachability · 3 weeks.** Represent venue rooms as a graph. Trace breadth-first and depth-first exploration with cycles and unreachable rooms. Recover one shortest unweighted route.

**Transfer check.** Given a stream of seat requests, report the earliest repeated request within the previous k events. Demonstrate eviction and explain how memory depends on k.

## C03 · Algorithm optimization

Adapt Interviews L07–L17, L24–L28 and L31, plus Foundations L15–L16. Add counterexamples, small exhaustive oracles and comparisons without pattern labels. Revisit C02 solutions under changed constraints.

1. **Repeated range work · 3 weeks.** Begin with the C03 Two Sum pilot on repeated complement searches. Optimize repeated totals with prefix sums. Find a counterexample to a shrinking-window rule when negative values enter the input.
2. **Ordering and search · 3 weeks.** Merge overlapping intervals, locate the first feasible capacity by binary search and retain the busiest k shows with a heap. State the invariant before coding.
3. **Traversal choices · 3 weeks.** Schedule dependent jobs, detect cycles and compare hop counts with weighted travel times. Trace a case where breadth-first order gives the wrong cost.
4. **Search and pruning · 3 weeks.** Enumerate seat groups, eliminate equivalent candidates and prove that a proposed pruning rule preserves the answer on small instances.
5. **Dynamic programming · 4 weeks.** Solve a selection problem with recursion, memoization and tabulation. Record states touched, peak storage and a reconstruction of the chosen items.

**Transfer check.** Solve an unlabeled optimization problem against a brute-force oracle. Explain one discarded optimization, its counterexample and the input size at which extra storage becomes a constraint.

## C04 · Operating systems and networks

Build an internal sequence for legacy weeks 24–26 and 29. Use Security Foundations L07 and Styles L05 for context. Add Linux process, memory, file and HTTP labs with provided traces and a local simulator.

1. **Processes and scheduling · 3 weeks.** Interleave two simulated seat claims by hand. Reproduce a lost update with a controlled schedule, protect the operation and explain what remains unsafe across processes.
2. **Memory and persistence · 2 weeks.** Draw stack frames and shared heap objects. Follow a buffered write through a simulated crash and identify what was actually durable.
3. **Request travel · 3 weeks.** Annotate a supplied DNS, connection and HTTP timeline. Separate setup time, server processing and client waiting. Predict what the caller knows when a reply disappears.
4. **Resource limits · 2 weeks.** Run a bounded local queue with a slow worker. Compare queue depth, throughput and tail latency before and after a worker-count change.

**Transfer check.** Use an unfamiliar timeline and queue sample to distinguish resource starvation from slow network setup. Name the next observation that could disprove the diagnosis.

## C05 · Clean code and testing

Adapt Test-Driven Development in Python L01, L03, L07, L09 and L11, plus Clean Code Mastery L03 and L12. Author a Python-to-Java bridge with Java records, equality, collections, package layout, Maven wrapper and JUnit.

1. **Test a contract · 2 weeks.** Convert the seat rule into examples in Python. Make each new assertion fail for the intended reason before changing behavior.
2. **Port the rule · 2 weeks.** Build a plain Java ledger using a show-and-seat key. Run the same examples in JUnit, including distinct objects with equal values.
3. **Change safely · 2 weeks.** Characterize a legacy price calculation, isolate the clock and extract one policy. Compare the diff against the original behavior.
4. **Test the tests · 2 weeks.** Remove the show ID, reverse an expiry boundary and observe which tests fail. Replace one brittle mock with a contract-tested fake.

**Transfer check.** Refactor an unfamiliar cancellation function while keeping behavior fixed. Then implement one new cancellation rule as a separate change with a failing regression test.

## C06 · Low-level design

Adapt Patterns L12, L24, L25 and L33–L35 with Enterprise L04 and L22. Add design exercises where the best answer can be a small function. Carry forward the Java ledger.

1. **States and invariants · 2 weeks.** Model available, held, confirmed and expired seats. Submit a transition table with rejected transitions and boundary tests.
2. **Policy under change · 2 weeks.** Add different hold durations for two venues. Compare a conditional and an injected policy against a third venue requirement.
3. **Boundaries · 2 weeks.** Define repository and clock interfaces. Run one contract suite against two in-memory implementations and expose a disagreement.
4. **Design review · 2 weeks.** Trace a group reservation through the application service. Identify where all-or-nothing behavior belongs and remove an abstraction without a client.

**Transfer check.** Add venue-specific cancellation deadlines without changing unrelated storage code. Defend one design choice and show a test that would fail if the boundary leaked.

## C07 · Relational databases

Build native lessons for weeks 48–50 using Practicum L04–L05 as later cases and Enterprise L13–L15 as integration references. Supply a disposable local PostgreSQL database, deterministic seed, two-session scripts and reset instructions.

1. **Model integrity · 2 weeks.** Translate the Java key into relational constraints. Test two shows with the same seat label and reject duplicate active claims.
2. **Query correctly · 3 weeks.** Join shows and bookings, preserve empty shows, aggregate occupancy and rank sales with windows. Verify row counts against hand-calculated fixtures.
3. **Choose an index · 2 weeks.** Compare plans for sales history before and after an index on a representative dataset. Check result equivalence and discuss write cost.
4. **Transactions and isolation · 3 weeks.** Race two sessions for the last seat. Force a failure during a two-seat purchase and prove both claims roll back.
5. **Schema evolution · 2 weeks.** Add a nullable venue field, backfill in batches and validate counts. Demonstrate old and new readers against the same fixture.

**Transfer check.** Deliver an atomic seat swap with a forced failure between writes. Show database state before and after, explain lock ordering and identify a retryable failure.

## C08 · Java and Spring Boot backend

Adapt Practicum L01–L06 and L10. Convert the old multiweek lessons into short linked labs. Reuse C05–C07 artifacts rather than repeating setup. Add request validation, error translation and integration fixtures.

1. **Request to domain · 3 weeks.** Connect a Spring MVC controller to the reservation service. Test valid, malformed and conflicting requests with observable HTTP responses.
2. **Durable writes · 3 weeks.** Implement the repository against PostgreSQL. Run the C06 contract suite, restart the service and prove a booking survives.
3. **Concurrent holds · 3 weeks.** Exercise two competing clients and a controlled expiry clock. Assert exactly one winner under a forced interleaving.
4. **Safe retries · 3 weeks.** Drop a response after commit. Replay the same request key, then change the payload under that key. Demonstrate a stable result and a rejected mismatch.
5. **Release candidate · 2 weeks.** Document the API, automate a clean build and run old-client compatibility checks after a schema change.

**Transfer check.** Add a group reservation endpoint. Prove an unavailable seat cannot leave a partial purchase and a replay cannot create a second group. Explain the Java transaction boundary.

## C09 · Distributed systems

Build from Practicum L08, Styles L09, L12–L13 and L16. Add executable failure schedules using local workers. Introduce a separate process only where the experiment requires it.

1. **Partial failure · 2 weeks.** Classify requests as known success, known failure or unknown outcome from client and server traces. Set bounded retries within a deadline.
2. **Durable events · 3 weeks.** Store notification intent with the sale. Stop the publisher before and after delivery. Replay without duplicating the consumer's recorded effect.
3. **Staleness and ordering · 3 weeks.** Deliver updates out of order to a seat projection. Show where stale reads are tolerable and keep purchase decisions on the authoritative write path.
4. **Recovery · 2 weeks.** Reconcile missing notifications and isolate a repeatedly failing event. Compare counts before and after a replay.

**Transfer check.** Handle a cancellation that arrives before a sale notification. Demonstrate a defined final state and document remaining limits for external side effects.

## C10 · System design

Build an interview and architecture studio from Styles L02, L06–L08, L14–L15 and Practicum L07, L11. Require measurable constraints, an alternative and a revision after feedback.

1. **Size the workload · 2 weeks.** Estimate ticket-release traffic, storage and peak concurrency. Provide units, a sensitivity table and a stated uncertainty.
2. **Design the baseline · 3 weeks.** Draw read and write paths for a modular service. Identify data ownership, bottlenecks and the condition for splitting a component.
3. **Handle a hot event · 3 weeks.** Compare queueing, admission limits and cache placement. Explain how overselling is prevented when the display is stale.
4. **Plan a migration · 2 weeks.** Write a decision record with rollout, observability and rollback criteria. Revise it when demand or cost assumptions change.

**Transfer check.** Design an unfamiliar appointment service aloud. Adapt to a new availability requirement mid-session and quantify the impact of the revision.

## C11 · Operations, cloud and security

Build native material for weeks 75–76 and 78–79 with Practicum L09–L10 and Styles L17. Provide local containers, mock cloud inventories and synthetic logs. A paid cloud account is unnecessary.

1. **Package and release · 2 weeks.** Build a repeatable service image. Run a health check and roll back a broken configuration against a local fixture.
2. **Map infrastructure · 2 weeks.** Place compute, network, database, secrets and logs on a deployment diagram. Identify one cost driver and one failure boundary.
3. **Enforce ownership · 3 weeks.** Implement access checks with two synthetic customer identities. Test cross-account denial, unchanged stored data and logs without sensitive payloads.
4. **Operate against objectives · 3 weeks.** Specify a success indicator and time window. Calculate a remaining error budget, investigate slow requests and verify recovery with measurements.
5. **Restore service · 2 weeks.** Restore a synthetic backup into an isolated database. Compare booking counts and invariants, record elapsed time and identify lost writes.

**Transfer check.** Given partial telemetry after a release, choose rollback or investigation. Demonstrate recovery and identify the evidence required before reopening writes.

## C12 · Engineering ownership

Build a delivery course from Styles L14, Clean Code Mastery L14 and Practicum L11–L12. Add realistic review packets, changing stakeholder requests and incident communication.

1. **Scope a change · 2 weeks.** Turn a vague request for accessible seating into clarifying questions, user-visible criteria, dependencies and a reversible first release.
2. **Review and negotiate · 2 weeks.** Review a supplied diff with one correctness issue and one style disagreement. Prioritize feedback, provide a reproducer and revise after a counterargument.
3. **Lead recovery · 2 weeks.** Write an incident update and a blameless review. Assign each follow-up an owner, a validation step and a due date.

**Transfer check.** Deliver a three-minute briefing to a nontechnical audience, then defend the same decision to an engineer. Label simulated outcomes honestly and separate them from real work experience.

## C13 · Interview practicum

Build independent assessment sessions using Interviews L03 and Practicum L12 as preparation. Reserve unseen prompts, follow-ups and evaluator notes outside the practice bank. Use Python for coding and the Java project for technical depth.

1. **Cold coding · 2 weeks.** Solve unlabeled tasks while explaining requirements, a correct baseline, optimization and tests. Record when help was used.
2. **Design and debugging · 2 weeks.** Sketch an unfamiliar system, respond to a constraint change and diagnose a supplied incident trace. Score reasoning separately from presentation.
3. **Project and behavior · 2 weeks.** Prepare concise examples of ownership, disagreement and a mistake with a verifiable outcome. Distinguish team results from individual contributions.
4. **Two independent loops · 2 weeks.** Run one loop per week. Block one uses 40 minutes for coding, 15 for a red/green regression and 5 for feedback. Block two uses 45 minutes for design and 15 for feedback. Block three uses 25 minutes for incident response, 20 for project defense and 15 for debrief. Change all prompts for the second loop. Use peer feedback where available and label solo scoring.

**Transfer check.** Require independent evidence in each of coding, testing, design, operations and communication across both loops. A missed dimension earns targeted practice and a fresh attempt. Course completion alone makes no hiring prediction.

# 04 · Three pilot walkthroughs

Week numbers identify the old program for migration. Each pilot occupies one 180-minute week in the proposed sequence. These are design specifications. Reserve the first ten minutes of the following week's first session for the delayed check, replacing that session's warm-up. A failed transfer uses the next scheduled practice block and moves later work out.

**Dashboard.** Show the next session, duration, prerequisite, a one-sentence goal and one primary action. Return from a lesson to that session with its draft and evidence intact. Separate “visited”, “passed tests”, “explained independently” and “retained after seven days”. Show which evidence is still missing.

**Course.** Open the exact native lesson with its teaching visible. The learner predicts before revealing a trace, edits a starter, sees the smallest failing input, and explains the correction. Keep the worked solution and scoring key closed until the attempt. A transfer prompt needs a fresh instance, unseen by the learner. The examples below are reviewer fixtures. Public browser exercises support practice, so obtain independent feedback for interview-readiness claims.

## C03 · Two Sum · legacy week 11

**Entry.** Can trace a loop and look up a dictionary key. Reuse Algorithms and Data Structures Foundations L23 for its single-pair case. The program runner adds multiple valid pairs and requires the earliest finishing pair, breaking ties by earliest first index. Teach this contract change explicitly.

| Session | Minutes and activity | Saved result |
|---|---|---|
| 1. Find a correct baseline | 10 recall complements, 15 predict and trace, 25 implement nested loops in Python, 10 test edge cases | Failing example for the wrong loop order and a corrected baseline |
| 2. Remove repeated work | 10 reproduce baseline, 15 trace sorted pairs, 25 implement an earliest-index dictionary, 10 compare costs | Annotated trace, implementation and complexity argument |
| 3. Defend the choice | 10 reconstruct the invariant, 25 solve a changed rule alone, 15 compare with exhaustive search, 10 explain and schedule retry | Independent variant and recorded reasoning |

**Teaching excerpt.** With [1,2,3,4] and target 5, the outermost sorted values give [0,3]. Yet index 2 already completed [1,2]. Scanning each second index j in ascending order prioritizes the first completion. For each j, the baseline tries earlier i in ascending order. A dictionary replaces that inner scan. Just before reading 3, it holds 1 → 0 and 2 → 1. The missing amount is 2, so return [1,2]. Lookup precedes insertion to prevent self-use. Retain the first position of each value to break ties.

**Review key.** [3] at 6 gives [], [3,3] gives [0,1], and [1,1,5] at 6 gives [0,2]. Compare quadratic time and constant extra space with expected linear time and linear extra space. Sorting indexed pairs costs O(n log n) time and O(n) extra space for the pairs. Its ordinary first hit suffices for L23's unique solution. For an ordered alternative under the new rule, binary-search the first matching complement in sorted (value, index) pairs for each original j, accepting only an index below j.

**Transfer.** Prefer the latest i for the earliest j. A correct solution now overwrites stored positions, giving [1,2] on the duplicate-ones case. Require unchanged inputs, agreement with an independent brute-force oracle and a verbal explanation of both tie rules. If either rule fails, trace three duplicates before retrying. At seven days use a fresh stream of amounts with negatives.

## C04 · Threads and scheduling · legacy week 24

**Entry.** Can trace shared mutable state. Author a native lesson using the existing OSTEP reference after verifying the relevant chapter. Supply a local Python harness with two workers, timed waits, explicit joins and failure reporting. Keep the browser exercise on overlapping intervals separate from the local experiment.

| Session | Minutes and activity | Saved result |
|---|---|---|
| 1. Predict a schedule | 10 recall mutable state, 15 trace a timeline, 25 implement peak overlap, 10 check ties | Timeline and Python test results |
| 2. Reproduce a lost update | 10 inspect the harness, 15 predict reads and writes, 20 force the race, 15 explain the trace | Two reads, two writes and final counter |
| 3. Protect the invariant | 10 recall the race, 20 repair the critical section, 15 run repeated checks, 10 solve a transfer, 5 record retry | Local run log, lock scope and transfer explanation |

**Teaching excerpt.** Two intervals [1,3) and [3,7) peak at one active worker because the first has ended when the second starts. Process exits before entries at equal times. With [1,5), [2,4) and [3,7), all three overlap at 3. A timeline shows when work can overlap. To show that an update can disappear, trace the values read and written.

**Review key.** Start at zero. A reads 0 and B reads 0. Both pause at a two-party barrier after reading. Once released, each writes its saved value plus one. The joined result is 1. A lock around only the write still allows stale reads. Remove the interposed barrier for the repair and guard the entire read–modify–write with the same lock. Waiting for the second worker while holding that lock prevents its arrival. Require 2 on each of 20 fresh paired runs, treat any timeout as failure, and ask why the shared lock serializes the update. Repetition alone cannot prove correctness.

**Transfer.** Give two workers one remaining ticket. Ask where to protect the availability check and decrement. Require exactly one success, zero remaining and a counterexample to checking outside the lock. If the learner relies on sleep timing, return to the deterministic trace. After seven days request a new interleaving for three deposits.

## C08 · Reserve a seat · legacy week 55

**Entry.** Can write a Java value object and a JUnit assertion. Provide a tested Spring Boot starter with Spring Web and a Maven wrapper. Count setup in session 2. If the environment fails, route to a setup repair block and retain the Python pass separately.

| Session | Minutes and activity | Saved result |
|---|---|---|
| 1. Model identity | 10 recall composite keys, 15 trace seat claims, 25 implement Python checks, 10 explain duplicate behavior | Python results for program problem 55 |
| 2. Drive the Java implementation with a test | 15 run starter tests, 10 read the selected practicum excerpt, 15 reproduce failure, 20 implement and rerun | Local failing and passing test output |
| 3. Challenge the design | 10 predict a faulty key, 15 introduce it, 10 restore and retest, 15 handle a new constraint, 10 explain limits and schedule retry | Mutation evidence, independent test and restored code |

**Teaching excerpt.** The first claim for show 7, seat B4 succeeds. A second request constructs a different Java object for that same slot. It must lose. A customer at show 8 may still reserve B4. A Java record with both fields supplies value equality. A set of these records can answer whether this exact slot was newly added. Its guarantees here cover one single-threaded process before restart.

**Review key.** Python [[1,2],[1,2],[2,2]] yields [True, False, True]. In Java an always-success stub fails the second assertion. A set keyed by seat alone produces true, false, false and fails the third. Restore the composite key and obtain true, false, true with separate instances. Require a local Maven test report or observed rerun alongside the Python pass. Keep pasted output labeled learner-reported until reviewed.

**Transfer.** Two theaters reuse show numbers. Require an independent test that fails with the old key, passes with tenant-scoped identity and still rejects duplicates within one theater. If it fails, contrast object identity with business identity. Revisit with reused seat numbers across rows after seven days.

**Workload reconciliation.** Practicum L01 allocates six hours over two weeks and also includes a Two Sum exercise. This pilot extracts only its reservation example, tests and mutation. Credit prior C03 evidence for the overlapping algorithm objective only after a matching check. Keep the original standalone lesson available and leave its full completion untouched. Allocate remaining independent project work, including a clean rebuild and review, in a subsequent budgeted C08 session. Record each reused activity once in the schedule.

# 05 · How to build the curriculum

## Commissioning sequence

Keep legacy week numbers as provenance. Assign new activities to stable IDs. The new 132-week allocation is a budget by module. A 132-row publication calendar comes after timing the pilots. A move between units must preserve the source reference and must never grant a second completion.

| Build batch | Proposed study window | What to commission | Exit demonstration |
|---|---|---|---|
| A · Prototypes | Included in later units | C03 Two Sum, C04 scheduling, C08 reservations. Use supplied prerequisites for the walkthrough. | Predict, implement, diagnose a failure, return to the right week and solve an unseen variant. |
| B · Foundations | 1–34 | C01–03. Inventory all 100 existing problems by skill, difficulty, solution family, quality of tests and duplicates. Keep six reserves separate from ordinary practice. | From a blank editor, solve a changed problem and justify when a slower solution is appropriate. |
| C · Systems and code | 35–60 | C04–06. Teach processes, memory and networking. Introduce Java testing and design. Repair the design catalog independently. | Reproduce a concurrency failure and defend a small refactoring in review. |
| D · Persistence and API | 61–86 | C07–08. Provide starter data, SQL fixtures and a runnable reservation service. | Two competing bookings yield one sale. A test proves which constraint protects it. |
| E · Scale and operations | 87–118 | C09–11. Add delivery, capacity, failure, safety and recovery exercises. | Explain a measured bottleneck, handle a duplicate and prove recovery. |
| F · Ownership and interviews | 119–132 | C12–13. Assemble defensible decisions, feedback and genuinely new mock prompts. | Present a project review, handle objections and score two independent mock loops. |

**Production pacing.** First publish one reviewed module at a time in a preview. Record research, authoring, review, lab setup and rework hours separately for the three pilots. Use their observed ranges to estimate remaining effort by module type. Build time and study time are different. Keep at least the next complete module ready before inviting ongoing enrollment. If the next module is unavailable, show its status and a useful review choice.

## Close all 11 external-reading gaps

A title scan found adjacent material in other courses. Inspect the actual text and prerequisites before reuse. In particular, a Python scheduling chapter and a heap data structure lesson do not establish thread scheduling or process memory coverage.

| Legacy week | Native teaching deliverable | Practical check |
|---|---|---|
| 24 | C04 scheduling, shared state and critical sections. Compare Rust L25 for transferable concepts. | Reconstruct a lost update and show the repair. |
| 25 | C04 call frames, references, heap objects and lifetimes | Draw the aliases before and after a mutation. |
| 26 | C04 buffering, writes and persistence. Inspect Python L12. | Explain which data could be lost at three interruption points. |
| 29 | C04 HTTP methods, status and safe retry. Inspect TypeScript/JavaScript L26. | Diagnose a lost response and decide whether retry is safe. |
| 48 | C07 atomic transfers, paired updates and rollback. Compare Enterprise L15. | Force a failure halfway and verify both balances. |
| 49 | C07 join cardinality, aggregation and absent rows | Detect a duplicated total and preserve shows with zero bookings. |
| 50 | C07 partitions, ordering and window frames | Explain two different running totals with tied timestamps. |
| 75 | C11 reproducible releases and rollback | Rebuild and restore a previous local release with a smoke test. |
| 76 | C11 cloud resources, identity, cost and data boundaries | Map the service to a provider-neutral deployment and remove one dependency. |
| 78 | C11 object authorization using two synthetic tenants. Inspect Meridian Rebuild L22. | Demonstrate permitted access and denied cross-tenant access in local integration tests. |
| 79 | C11 service objectives, indicators and alerting. Compare Styles L17. | Calculate a budget from request counts and interpret a short failure spike. |

## Authoring rules and quality gates

1. **Establish research provenance.** For each new course, record scope, outcomes and evidence needed. Check the Strata source inventory, themes, synthesis claims, narrative, final report and complete state. Reuse substantiated claims with their original source IDs. Send gaps through research and synthesis review. Observe the applicable approval step before finalization. Never label a missing source complete.
2. **Map the course.** Give each module an observable outcome, dependencies, estimated reading and hands-on minutes, concepts, misconceptions, assessment targets and a transfer test. Validate the graph for cycles. Pin a version of shared material. Use the smallest reusable excerpt that meets the outcome.
3. **Teach one module at a time.** Follow the [lesson guide](https://github.com/jojobee333/grove/blob/e64fdcd71a28ab43f22f56550276ace376279536/grove-lessons/SKILL.md). A 15-minute reading targets 600–800 words and one worked example. A 30-minute lesson targets 1,000–1,500 words and two examples. Check actual reading time. Include motivation, a prediction, the reasoning behind each step, an error trace, guided practice, a changed constraint and a closed-book check. Treat repeated scaffolding as layout, never as a substitute for instruction.
4. **Build practice alongside teaching.** For algorithms supply the simplest correct baseline, alternatives only when meaningful, time and space arguments, a correctness invariant, tests for empty, singleton, duplicate and adversarial cases where applicable, and an unseen variant. Cross-check optimized code against a small exhaustive oracle. For Java provide a local starter, test command, expected red and green output, one deliberate mutation and recovery instructions. Keep cloud exercises local or simulated.
5. **Assess different kinds of knowledge.** Target 5–8 application-heavy cards per practical lesson. Use one diagnostic concept per module, 3–5 retention checks per module, 5–8 MCQs and 2–3 keyed short answers per module quiz, plus an optional discussion. Plan 10–15 MCQs, 3–5 written questions and 1–2 essays for the final. Use a cumulative review and a graded practical task. If a renderer lacks written input, present a linked response with rubric in the same flow and exclude ungraded work from automatic MCQ scores. Preserve useful existing reflections.
6. **Challenge answer patterns.** For each MCQ record the misconception behind every distractor, the decisive fact, source claim and remediation lesson. Have a reviewer first inspect options alone, then independently solve the full question. Reject distinguishable keys, ambiguous wording and repeated distractor tricks. Run the repository checker across the whole set. Shuffle with stable option IDs and verify feedback remains attached. A high quiz score alone cannot satisfy an implementation outcome.
7. **Build, inspect and release.** Use the course source as authoritative. Regenerate bundles, check counts and links, open lessons and tests in the rendered app, run clean-start labs, time the sessions and conduct an independent subject review. Reject blanks, placeholders, orphaned references, solution leakage and unsupported claims. Remediate one module before scaling. Preserve exports and import compatibility.

Proposed commands for a future authoring branch, run from the Grove root after the sources exist. The example slug identifies an existing course. Confirm the generated diff stays in scope.

```sh
slug=software-engineering-practicum
node scripts/lint-cards.mjs "$slug"
node scripts/check-assessments.mjs "curriculum/$slug/assessments/pretest.json" "curriculum/$slug/assessments"/quiz-*.json
node build-bundle.mjs "$slug"
node scripts/validate-curriculum.mjs "$slug"
node --test tests/engineering-program.test.mjs tests/practicum-assessments.test.mjs
```

The existing tests cover legacy behavior. Add separate edition, migration, rendered content, accessibility and update tests. Keep old tests passing against the original edition.

# 06 · Application and data design

## Compare delivery choices

| Choice | Learner impact | Cost, trust and reversal | Decision |
|---|---|---|---|
| Add links and more assignments to the existing dashboard | Quick discovery improvement. Teaching, grading and progress remain split. | Small change, simple rollback, likely duplicate content later. | Keep the deployed link. Use this layout as the comparison. |
| Versioned program over native Grove lessons | One guided journey, existing course tools and portable evidence. | Requires reliable references and progress mapping. Static hosting stays viable. Roll back by switching edition. | Preferred if the pilot demonstrates continuity and safe upgrades. |
| Replace the reader or move to a hosted learning platform | Potential shared accounts and remote grading. | Larger rewrite, identity and data handling, higher operating cost and migration risk. | Defer until a measured need such as cross-device sync justifies it. |

## Proposed contracts

- **Catalog and routes.** Keep existing course and program URLs functional. Add an edition selector and validated activity IDs. Example proposed link `?program=engineering&edition=2&activity=two-sum-trace`. A course link may carry a validated program return ID. Unknown or conflicting inputs show a recoverable chooser. Never accept an arbitrary redirect URL.
- **Program manifest.** A versioned file alongside the legacy program lists course references, stable outcome IDs, prerequisites, ordered sessions, activity IDs, minute estimates, lesson or excerpt references, challenge IDs, assessment IDs and fallback instructions. An edition can reference the same course many times. A repeated asset has one owner and many references.
- **Course assets.** Maintain each native course's source, bundle, notes, cards, quizzes and labs. Six adaptations can use tracks inside existing bundles. Seven new courses get separate slugs after the reuse check. A content build validates references, editions, nonempty text, rubrics, time budgets and asset hashes before publishing.
- **Rendering.** Resolve the route, load a compatible manifest, then the referenced bundle, and mount the exact lesson in the shared reader. Replace the default bundle prompt with the proper page state. On a missing lesson show its title, reason, retry and alternative. Reject obsolete responses after rapid navigation. Keep original standalone progress semantics.
- **Practice.** Browser Python offers examples, public tests and a time limit. Preserve an editable draft if the runtime fails. Offer local test instructions offline. Java and SQL run locally with disposable fixtures. Never execute submitted code on a server in this scope. A visible solution or public check cannot certify an unseen attempt.
- **Evidence.** Key records by edition, stable activity ID and attempt ID, with a separate immutable content revision. Store draft, assistance, status, evidence type, timestamp, review date and rubric. A retry appends history. Track concept-level review separately from standalone course completion. Export contains the schema version. Acknowledge saves only after successful persistence.

## Migration and rollback

1. Export a representative backup with notes, drafts, due dates, completed weeks, phase demonstrations, cards and both mock scores. Snapshot the existing `grove_engineering_mastery_v1` record and course progress. Use synthetic data.
2. Create an explicit crosswalk from old week **and problem** numbers to stable activity IDs, including reserve problems 95–100. The week register below is a curriculum map. A machine-readable migration map is still required. Split and merged activities carry provenance. Unmapped work remains readable in the old edition.
3. Preview counts before opt-in. Import into a new namespace, verify counts and hashes, then switch the active edition. Keep legacy self-assessments labelled as such. Repeating an import must produce no duplicates. If storage is full, the backup is corrupt or versions conflict, leave original work intact and show the recovery route.
4. Keep the previous manifest, assets and reader available during rollout. A rollback switches the default back, preserving both sets of work and a new-edition export. Do not silently overwrite newer work from another tab or clear browser data.

## Deployment diagnosis

The current service worker treats course data as network-first and the shell as stale-while-revalidate. A cached document may differ by query. Its activation handler also deletes caches outside the current name. Test under HTTPS with an active worker, first installing the prior edition and visiting each URL. Record which response came from cache, the release identifier and which scripts actually loaded.

Compare network-first navigation with a versioned offline fallback against a staged update prompt. Keep document, modules and manifest compatible during slow updates. Scope cleanup to obsolete Grove caches. Never delete unrelated caches on the same origin. Verify a previously cached lesson without a network connection and give an explicit offline state for uncached material. Test both a clean profile and a returning one after Pages deployment. A successful build is one prerequisite for release acceptance.

# 07 · Delivery backlog and decision gates

**How to use this list.** Points compare development uncertainty. One point is a bounded decision, two a focused investigation, three a cross-component behavior, five a working slice with multiple failure modes. They do not predict calendar time. Only N1 and I1 are ready to begin as investigations. P2 approves the first working slice and its supporting infrastructure. Demonstrate T1 to the learner before extending it to T2 and T3. Each later item waits for its dependencies and relevant approval. P2 is the explicit boundary between draft design and implementation.

| Requirement and owner | Sources | Coverage and release evidence |
|---|---|---|
| R1 · Find and resume learning · product designer | E1 E2 | N1, P1–2, B2–3. Unaided walkthrough and route tests. |
| R2 · Complete native teaching · curriculum lead | E1 E3 E4 | I1, B1, L1–2, T1–3, C01–13. Content inspection and executable transfer task. |
| R3 · Trustworthy assessment · reviewer | E1 E3 E4 | A1–3 and Q1. Blind review, scoring and delayed tests. |
| R4 · Preserve work · application engineer | E2 E3 | M1–3. Snapshot comparison, failed writes and restore rehearsal. |
| R5 · Consistent delivery · release engineer | E2 | B4 and G2. Controlled upgrade, offline and rollback records. |
| R6 · Scope and workload · learner | E1 E4 | D1 and G1. Timed sessions, review and release choice. |

**Sequence.** N1 and I1 can run together. After I1, start P1, the migration analysis M1 and the L1 inventory. P2 unlocks implementation. B1 and B2 join at B3. A1 and M3 join at A2, which enables T1. After the T1 demonstration and learner agreement, T2 and T3 can run in parallel. D1 also waits for offline delivery and rubric support. Q1 joins at G1 before G2. This is the dependency chain, not a commitment to a ship date.

**Ownership and scope.** Product design owns discoverability and the learner walkthrough. Application engineering owns the reader, storage and offline boundaries. Curriculum authors own the native modules and starter artifacts. An independent reviewer evaluates claims, distractors and unseen transfer tasks. These are proposed roles, not assigned personnel. Keep external publishing, migration and changes to unrelated content outside the design iteration.

## Work items

| ID | Kind | Points | After | Goal | Deliverable |
|---|---|---:|---|---|---|
| N1 | Spike | 2 | - | R1 | Compare cached and fresh navigation |
| I1 | Spike | 3 | - | R2 | Inventory pilot assets and prerequisites |
| M1 | Spike | 3 | I1 | R4 | Model upgrade using synthetic history |
| P1 | Story | 3 | I1 | R1 | Compare two navigation drafts |
| P2 | Decision | 1 | N1 P1 M1 | R1 | Learner walkthrough and direction |
| B1 | Enabler | 3 | P2 | R2 | Build a versioned activity manifest validator |
| B2 | Story | 3 | P2 | R1 | Implement the selected shell |
| B3 | Story | 3 | B1 B2 | R1 | Open and return to one exact lesson |
| B4 | Enabler | 5 | N1 P2 | R5 | Deliver compatible offline releases |
| M2 | Enabler | 5 | M1 B1 | R4 | Implement opt-in migration and restore |
| M3 | Story | 3 | M2 B3 | R4 | Resume a draft and resolve conflicts |
| A1 | Story | 3 | B1 | R3 | Run a mixed assessment |
| A2 | Story | 3 | A1 M3 | R3 | Connect help, evidence and delayed review |
| A3 | Story | 3 | A2 | R3 | Show readiness across separate dimensions |
| T1 | Story | 5 | B3 A2 | R2 | Teach and test the C03 pilot |
| T2 | Story | 5 | T1 | R2 | Replace the external C04 pilot |
| T3 | Story | 5 | T1 | R2 | Connect the C08 local project pilot |
| D1 | Decision | 2 | T2 T3 B4 A3 | R6 | Review the complete pilot experience |
| L1 | Spike | 2 | I1 | R2 | Reconcile design lessons L39–L57 |
| L2 | Enabler | 3 | L1 B1 | R2 | Reject incomplete published lessons |
| Q1 | Enabler | 3 | B1 A1 | R3 | Check new content in CI |
| G1 | Decision | 2 | D1 Q1 | R6 | Approve an opt-in preview release |
| G2 | Story | 3 | G1 | R5 | Verify the released preview |
| C01 | Epic | — | G2 | R2 | Adapt · Python fundamentals |
| C02 | Epic | — | G2 C01 | R2 | Adapt · Data structures and algorithms |
| C03 | Epic | — | G2 C02 | R2 | Adapt · Algorithm optimization |
| C04 | Epic | — | G2 C01 | R2 | New · Operating systems and networks |
| C05 | Epic | — | G2 C02 | R2 | Adapt · Clean code and testing |
| C06 | Epic | — | G2 C05 L2 | R2 | Adapt · Low-level design |
| C07 | Epic | — | G2 C04 C06 | R2 | New · Relational databases |
| C08 | Epic | — | G2 C06 C07 | R2 | Adapt · Java and Spring Boot backend |
| C09 | Epic | — | G2 C08 | R2 | New · Distributed systems |
| C10 | Epic | — | G2 C09 | R2 | New · System design |
| C11 | Epic | — | G2 C08 C10 | R2 | New · Operations, cloud and security |
| C12 | Epic | — | G2 C11 | R2 | New · Engineering ownership |
| C13 | Epic | — | G2 C03 C12 | R2 | New · Interview practicum |

## Observable acceptance tests

Each row defines two distinct checks. Run at the version under review and retain the fixture, expected and observed result. Capture UI traces for navigation, state diffs for storage, execution logs for labs and reviewer notes for teaching. Each course row inherits its named transfer task in section 03. None of these future acceptance tests is marked passed.

| Item | A · Expected path | B · Boundary or recovery |
|---|---|---|
| N1 | N1.A · Capture prior and current versions at all three URLs on HTTPS with worker control | N1.B · Repeat offline and after reconnect. Record missing links and unrelated cache survival |
| I1 | I1.A · Resolve every pilot outcome to text, tests, source and available setup minutes | I1.B · Flag blank, unsupported or over-budget dependencies before authoring |
| M1 | M1.A · Reconcile old week 11, 55 and reserve problem 100 with drafts, scores, retries and notes | M1.B · Demonstrate split and merged outcomes retain source IDs without awarding mastery |
| P1 | P1.A · From practicum reach the correct program within two actions and identify the next task at 375 and 1280 px | P1.B · Open an unrelated course and confirm it does not claim membership |
| P2 | P2.A · Record unaided results for all three draft journeys, workload estimates, migration sample and learner approval of the exact first slice | P2.B · If navigation requires prompting, or any sample loses history, revise before production work |
| B1 | B1.A · Resolve one program activity to its exact nonempty lesson, test, rubric and duration | B1.B · Reject duplicate IDs, cycles, orphan lessons, incompatible revisions and weeks above 180 minutes |
| B2 | B2.A · At 320, 375, 899, 900 and 1280 px navigate by keyboard and touch with visible focus | B2.B · Escape restores focus. Zoom does not obscure navigation or show the manual import prompt by default |
| B3 | B3.A · From week 55 with week 1 unfinished open L01 in a new tab and return to 55 | B3.B · Unknown week, removed ID or conflicting query offers recovery without changing completion |
| B4 | B4.A · Install old shell, then update online. Detect and recover from stale HTML on each query URL | B4.B · Interrupt asset download and open offline. Serve prior compatible version or explicit unavailable state. Keep other caches |
| M2 | M2.A · Preview and import 94 weeks and 100 problem slots twice. Compare notes, cards, phase gates, scores and counts | M2.B · Corruption, quota failure or unsupported schema leaves original backup and active edition intact |
| M3 | M3.A · Close after saving, reopen the exact activity and compare content and return ID | M3.B · Open a stale second tab. Offer both drafts and prevent silent overwrite or false saved status |
| A1 | A1.A · Answer MCQs and a keyed explanation. Persist distinct automatic and self-reviewed results | A1.B · Blank prose never earns credit. Reordering options preserves the explanation and answer key |
| A2 | A2.A · Pass independently, advance clock seven days, complete unseen variant and save retention state | A2.B · Reveal solution before submit or fail the variant. Preserve history and assign practice without credit for independence |
| A3 | A3.A · Require two consecutive fresh loops with all five scores at 2. Flag self-only results as provisional and final retention as pending until day seven | A3.B · A single weak dimension or repeated prompt blocks the readiness recommendation while retaining attempt history |
| T1 | T1.A · Run the full three-session storyboard including multiple valid pairs and complexity explanation | T1.B · Wrong tie rule gets a counterexample. Recover a draft after runtime failure. Demonstrate to the learner and record agreement before extending |
| T2 | T2.A · Run the controlled interleaving and verify the repaired section plus transfer result | T2.B · Timeout is inconclusive. A write-only lock fails the counterexample without hanging the lesson |
| T3 | T3.A · Observe a failing JUnit assertion, green run, mutation and restoration independently of Python results | T3.B · Missing Java tooling shows setup recovery. Pasted evidence is self-reported and cannot count as runtime verification |
| D1 | D1.A · Time all nine sessions, collect one delayed attempt per pilot, verify save, restore and accessibility on preview | D1.B · If any pilot exceeds 180 minutes or needs hidden prerequisites, reduce scope and retest before scaling |
| L1 | L1.A · Identify source and promised outcomes for each of the 19 entries and disposition dependencies | L1.B · Quarantine empty bodies and preserve references for existing learners. Never silently renumber lessons |
| L2 | L2.A · A nonempty approved source renders in preview. Track each unresolved ID explicitly | L2.B · A whitespace body, missing source or placeholder blocks full-course release |
| Q1 | Q1.A · Validate a clean fixture, export and import. Compare source, index and rendered counts | Q1.B · Fail a deliberately broken claim, answer cue, empty lesson and detached written rubric with actionable paths |
| G1 | G1.A · Verify learner signoff, version indicator, recovery path and published preview assets | G1.B · Any lost work, broken link or unsupported success state stops rollout |
| G2 | G2.A · Test clean and upgraded profiles on deployed Pages. Record exact revision, active worker and successful resume | G2.B · Simulate rollback on staging and confirm both edition exports remain available |
| C01 | C01.A · Complete all 3 modules and the transfer check in §03 | C01.B · Fail one changed case and verify targeted remediation and preserved progress |
| C02 | C02.A · Complete all 5 modules and the transfer check in §03 | C02.B · Fail one changed case and verify targeted remediation and preserved progress |
| C03 | C03.A · Complete all 5 modules and the transfer check in §03 | C03.B · Fail one changed case and verify targeted remediation and preserved progress |
| C04 | C04.A · Complete all 4 modules and the transfer check in §03 | C04.B · Fail one changed case and verify targeted remediation and preserved progress |
| C05 | C05.A · Complete all 4 modules and the transfer check in §03 | C05.B · Fail one changed case and verify targeted remediation and preserved progress |
| C06 | C06.A · Complete all 4 modules and the transfer check in §03 | C06.B · Fail one changed case and verify targeted remediation and preserved progress |
| C07 | C07.A · Complete all 5 modules and the transfer check in §03 | C07.B · Fail one changed case and verify targeted remediation and preserved progress |
| C08 | C08.A · Complete all 5 modules and the transfer check in §03 | C08.B · Fail one changed case and verify targeted remediation and preserved progress |
| C09 | C09.A · Complete all 4 modules and the transfer check in §03 | C09.B · Fail one changed case and verify targeted remediation and preserved progress |
| C10 | C10.A · Complete all 4 modules and the transfer check in §03 | C10.B · Fail one changed case and verify targeted remediation and preserved progress |
| C11 | C11.A · Complete all 5 modules and the transfer check in §03 | C11.B · Fail one changed case and verify targeted remediation and preserved progress |
| C12 | C12.A · Complete all 3 modules and the transfer check in §03 | C12.B · Fail one changed case and verify targeted remediation and preserved progress |
| C13 | C13.A · Complete all 4 modules and the transfer check in §03 | C13.B · Fail one changed case and verify targeted remediation and preserved progress |

## Open decisions and refinement limits

| Decision owner | Evidence required | If unresolved |
|---|---|---|
| Learner at P2 | Compare visible program navigation with the resume-first draft. Require a successful return without an explanation. | Keep the existing edition. Revise the draft and repeat the failed step. |
| Engineer at B4 | Compare release version and fetch behavior online, offline and on a delayed connection. | Keep old assets and block rollout of incompatible content. |
| Curriculum lead at L1 | Check each missing lesson against the original map, research and inbound references. | Keep it unavailable. Restore with reviewed material or publish a documented retirement and replacement. |
| Learner at D1 | Confirm the planned depth fits the three sessions, including setup and feedback. | Expand calendar length or remove optional work. Keep 180 minutes per week. |
| Learner at G1 | Verify export, restoration and what existing accomplishments will mean. | Preserve the old path as default. |
| Reviewer for each course | Inspect fresh examples, source coverage, lab prerequisites, independent tests and observed completion time. | Keep the module in preview until the problem is corrected. |

The 55 module rows in the CSV are development candidates, not fully authored lesson specifications. The first module in each unit inherits the course dependencies. Each later module depends on the previous one. A course closes only after all of its modules and its transfer task pass. For each module, split research, source writing, runnable examples, assessment and review into testable stories when the prior module and timing data are available. Reuse the pilot checks where applicable. Do not assume a module is ready simply because it has a title.

**Definition of done for one module.** A learner can open it from the program and the course, learn without an external tutorial, reproduce the worked case, make and diagnose a mistake, complete an unseen variant, save evidence, return for a delayed check and recover a draft after reload. Require a review record and exact revision. Fail publication if the promised lesson is blank or the stated outcome has no matching test.

# 08 · Legacy coverage register

These numbers identify existing weeks. They preserve the source of each activity even when its new position changes. Each destination is a proposed teaching home. W references point to the old sequence. Keep the original activity and evidence IDs during migration.

Of 94 weeks, 83 point to 73 distinct, nonempty Grove lesson records in 11 bundles. The other 11 use external guides. Prioritize internal instruction for weeks 24–26, 29, 48–50, 75–76 and 78–79. Search the rest of the catalog for reusable material before writing any replacement. A valid link establishes availability only.

**Retain** 35 · **Resequence** 8 · **Deepen** 40 · **Author** 11

Retain keeps the task subject to review. Resequence changes prerequisites or timing. Deepen adds explanation, practice or stronger evidence. Author supplies an in-app lesson for an externally guided week. Each check below is proposed.

| Key | Existing course slug |
|---|---|
| PY | `python-scripting-best-practices` |
| DS | `algorithms-and-data-structures-foundations` |
| ALG | `coding-algorithms-technical-interviews` |
| SEC | `security-foundations` |
| TDD | `test-driven-development-in-python` |
| CLEAN | `clean-code-mastery` |
| AI | `github-copilot-agentic-workflows-governance` |
| LLD | `comprehensive-low-level-system-design-patterns` |
| EAA | `enterprise-application-architecture-patterns-under-pressure` |
| LAB | `software-engineering-practicum` |
| ARCH | `architectural-styles-for-software-systems` |

| Old week | Activity | Reading | Destination | Action | Learning check or gap |
|---:|---|---|---|---|---|
| 1 | A reproducible start | PY L01 | C01 | Retain | Import silently, run the demo and reproduce tests in a fresh shell. |
| 2 | Count the work | DS L01 | C02 | Retain | Count comparisons for first, last and missing matches at two sizes. |
| 3 | Occasional expensive writes | DS L02 | C02 | Resequence | Teach list operations first, then compare cumulative copies for two growth rules. |
| 4 | Build a sequence | DS L03 | C02 | Resequence | Introduce capacity before W03. Test append, pop and negative indices. |
| 5 | Make failure observable | PY L06 | C01 | Resequence | Follow W01 with a pipe test separating valid data from diagnostics. |
| 6 | Defend an invariant | DS L15 | C02 | Deepen | Check both sortedness and preservation of duplicates after each pass. |
| 7 | Two pointers | DS L19 | C02 | Deepen | Compare reversed copies with two pointers on odd, even and empty strings. |
| 8 | Links and ownership | DS L04 | C02 | Retain | Drain and refill a queue without retaining the detached tail. |
| 9 | Stacks and queues | DS L05 | C02 | Retain | Prove a fresh action clears redo after undo. |
| 10 | Hash buckets | DS L06 | C02 | Retain | Force three collisions and update one key without losing neighbors. |
| 11 | Two Sum | DS L23 | C03 | Deepen | Compare loops, sorted pairs and lookup. For [1,2,3,4] targeting 5, require [1,2] by earliest end then start. |
| 12 | Sliding windows | ALG L08 | C03 | Retain | Trace a third category entering and the last copy of one leaving. |
| 13 | Prefix sums | ALG L09 | C03 | Retain | Verify every half-open range against direct summation, including empty ranges. |
| 14 | Binary search | DS L13 | C02 | Resequence | Teach bounds before optimized searches. Trace all-equal and missing values. |
| 15 | Search trees | DS L08 | C02 | Deepen | Add a recursion trace before comparing heights under sorted and shuffled inserts. |
| 16 | Priority queues | ALG L16 | C02 | Deepen | Teach the heap invariant before testing streaming top-k against sorting. |
| 17 | Shortest hops | ALG L12 | C03 | Deepen | Introduce adjacency lists first. Recover a shortest path despite a cycle. |
| 18 | Depth first search | ALG L13 | C03 | Retain | Distinguish a directed diamond from a cycle using the active path. |
| 19 | Dependency ordering | ALG L14 | C03 | Deepen | Separate cyclic nodes from their blocked dependents and independent work. |
| 20 | Backtracking | ALG L31 | C03 | Retain | Show a pruned branch and verify solution counts by exhaustive enumeration. |
| 21 | Memoization | ALG L25 | C03 | Retain | Count recursive calls with and without memoization and explain the zero case. |
| 22 | Dynamic programming | ALG L27 | C03 | Deepen | Recover chosen shifts and show why a rolling score loses the path. |
| 23 | Processes and streams | PY L11 | C04 | Deepen | Explain process boundaries, then distinguish timeout from failed exit. |
| 24 | Threads and scheduling | External · OSTEP | C04 | Author | Trace two workers losing an update, then protect the full update and retest. |
| 25 | Stack, heap and memory | External · OSTEP | C04 | Author | Contrast stack depth with tracked heap allocations on the same traversal. |
| 26 | Disk and buffering | External · OSTEP | C04 | Author | Trace buffered writes, flush and sync. Separate reopening evidence from crash durability. |
| 27 | Name resolution | SEC L07 | C04 | Deepen | Contrast local name lookup with recursive resolution and connection failure. |
| 28 | TCP streams | SEC L04 | C04 | Deepen | Add byte framing beyond the handshake. Reassemble split lines and reject a truncated record. |
| 29 | HTTP semantics | External · MDN | C04 | Author | Trace a local request through success, missing resource and unsupported method. |
| 30 | Deadline budgets | PY L09 | C04 | Retain | Exhaust the shared deadline in the queue and prove work never starts. |
| 31 | Red, green, refactor | TDD L01 | C05 | Retain | Record failing debit test, passing implementation and behavior-preserving cleanup. |
| 32 | Boundary tables | TDD L03 | C05 | Retain | Mutate the zero boundary and identify which table row detects it. |
| 33 | Doubles with purpose | TDD L05 | C05 | Deepen | Distinguish a fake receipt failure from a real transaction rollback. |
| 34 | Time as input | TDD L08 | C05 | Retain | Check a month boundary using an injected clock and explicit zone. |
| 35 | Reasons to change | CLEAN L03 | C05 | Retain | Change statement format without modifying validation or posting. |
| 36 | Characterization | TDD L09 | C05 | Retain | Preserve a surprising CSV behavior with a fixture before refactoring. |
| 37 | Properties and mutations | TDD L11 | C05 | Deepen | Shrink the smallest transaction sequence that detects a reversed sign. |
| 38 | Review AI-generated code | AI L12 | C05 | Deepen | Supply a flawed patch for offline review and require an independent failing test. |
| 39 | Domain vocabulary | LLD L02 | C06 | Deepen | Model ticket identity and reject two active tickets for one space. |
| 40 | Price policies | LLD L25 | C06 | Retain | Test one hour and one second beyond after swapping price policies. |
| 41 | State transitions | LLD L24 | C06 | Retain | Assert rejected transitions preserve ticket state. |
| 42 | Vendor adapters | LLD L13 | C06 | Retain | Convert vendor amounts and prove declines preserve the domain contract. |
| 43 | Notifications | LLD L23 | C06 | Deepen | Define whether receipt failure can undo a closed ticket and test the decision. |
| 44 | Repositories | EAA L14 | C06 | Retain | Run a repository contract and name one guarantee an in-memory fake lacks. |
| 45 | Cost of indirection | EAA L22 | C06 | Retain | Remove one forwarding layer and defend another with a concrete change. |
| 46 | Design review | LLD L02 | C06 | Deepen | Use a new floor rule to test the earlier model under an unfamiliar constraint. |
| 47 | Model identities | EAA L13 | C07 | Deepen | Teach keys before object mapping. Reject an orphan movement in SQL. |
| 48 | Atomic transfers | External · PostgreSQL | C07 | Author | Fail the credit after the debit and prove rolling back preserves both balances. |
| 49 | Joins and aggregation | External · PostgreSQL | C07 | Author | Retain inactive accounts with a left join and expose a misplaced filter. |
| 50 | Window functions | External · PostgreSQL | C07 | Author | Break tied timestamps deterministically and reconcile final balances with grouped sums. |
| 51 | Query plans | LAB L04 | C07 | Resequence | Use movement data before Spring. Compare query plans with identical result IDs. |
| 52 | Isolation | LAB L05 | C07 | Resequence | Run two SQL sessions before the service lab and contrast commit with rollback. |
| 53 | Deadlocks and order | EAA L15 | C07 | Deepen | Add a lock-order trace and identify locks outside the ordering argument. |
| 54 | Migration rehearsal | LAB L10 | C07 | Resequence | Rehearse old and new SQL readers during a backfill before application rollout. |
| 55 | Reserve a seat | LAB L01 | C08 | Deepen | Build the Java slot model, remove show from the key and identify the failing test. |
| 56 | Holds and clocks | LAB L02 | C08 | Retain | Test exact expiry and protect a confirmed seat from replacement. |
| 57 | Public contract | LAB L03 | C08 | Deepen | Trace a request to persistence and prove invalid input makes zero writes. |
| 58 | Persist the write | LAB L04 | C08 | Deepen | Move from W51 SQL to Spring JDBC. Restart and check duplicate rejection. |
| 59 | Concurrency test | LAB L05 | C08 | Deepen | Repeat W52 through two API calls. Expect one committed sale and one conflict. |
| 60 | Replay semantics | LAB L06 | C08 | Retain | Lose the reply, retry the same key, then change the payload to force rejection. |
| 61 | URL shortener | ARCH L03 | C08 | Deepen | Apply the API pattern to aliases with duplicate and missing-key tests. |
| 62 | Ports and adapters | ARCH L04 | C08 | Retain | Bound collision retries and run the same contract on two repository adapters. |
| 63 | Demand model | LAB L07 | C10 | Resequence | Use after worker lifecycle lessons. Derive mean concurrency and measure burst headroom. |
| 64 | Service boundaries | ARCH L06 | C09 | Retain | Assign table ownership and identify a failure isolated by splitting services. |
| 65 | Outbox | LAB L08 | C09 | Deepen | Roll back both sale and event, then drain a committed event after restart. |
| 66 | Repeated delivery | ARCH L09 | C09 | Retain | Redeliver after lost acknowledgment and count one visible confirmation. |
| 67 | Retry budgets | ARCH L16 | C09 | Retain | Distinguish terminal failures from time-limited retries on transient errors. |
| 68 | Stale reads | ARCH L12 | C09 | Deepen | Use a stale seat map and prove the authoritative writer rejects a duplicate sale. |
| 69 | Hot keys | LAB L11 | C10 | Deepen | Model a hot alias under cache loss and bound requests reaching the origin. |
| 70 | Compensation | ARCH L13 | C09 | Retain | Repeat compensation safely and identify when human reconciliation is needed. |
| 71 | Schedule work | PY L15 | C09 | Deepen | Race two claims for a due job and identify the crash recovery gap. |
| 72 | Lease expiry | ARCH L12 | C09 | Deepen | Add fencing beyond consistency theory and reject a stale worker after reassignment. |
| 73 | Backpressure | LAB L07 | C10 | Deepen | Reconcile admitted, completed, queued and rejected jobs under sustained overload. |
| 74 | Architecture defense | ARCH L14 | C10 | Retain | Defend the delivery design at ten times the load and define a measurable reversal trigger. |
| 75 | Package a release | External · Docker | C11 | Author | Recreate a container from one image and locate durable state outside it. |
| 76 | Map cloud resources | External · AWS | C11 | Author | Diagram zone loss and cost drivers without provisioning resources. |
| 77 | Least privilege | SEC L28 | C11 | Deepen | Verify delivery updates succeed while seat and price updates fail for the worker. |
| 78 | Object authorization | External · OWASP | C11 | Author | Exercise owner, non-owner and unauthenticated reads using synthetic bookings. |
| 79 | Service objectives | External · Google SRE | C11 | Author | Define eligible outcomes first, then compute the budget for 2,000 attempts at 99.5%. |
| 80 | Incident drill | LAB L09 | C11 | Retain | Diagnose a pool wait increase and rule out one competing cause with a measurement. |
| 81 | Release pipeline | TDD L12 | C11 | Deepen | Apply the CI lesson to Java. Block a broken build and show a repaired rerun. |
| 82 | Restore rehearsal | LAB L10 | C11 | Deepen | Separate restore from migration. Measure recovery time and reconcile restored totals. |
| 83 | Clarify ambiguous scope | ARCH L02 | C12 | Retain | Turn a vague latency request into a workload, target and explicit tradeoff. |
| 84 | AI-assisted implementation | AI L03 | C12 | Deepen | Apply a synthetic change and explain each accepted line without assistance. |
| 85 | Peer review | CLEAN L14 | C12 | Deepen | Distinguish a blocking defect from a style comment using a counterexample. |
| 86 | Ownership stories | LAB L12 | C12 | Deepen | Separate personal actions from team outcomes in three evidence-backed stories. |
| 87 | Mock A • coding | ALG L03 | C13 | Retain | Record an unseen timed coding attempt and score reasoning before revealing answers. |
| 88 | Mock A • design | LAB L11 | C13 | Retain | Revise a lending design after a branch disconnects during the interview. |
| 89 | Mock A • implementation | LLD L37 | C13 | Deepen | Force the final seat to conflict and demonstrate zero partial reservations. |
| 90 | Mock A • debrief | LAB L12 | C13 | Retain | Identify the weakest dimension and require a new test for the repair. |
| 91 | Mock B • coding | ALG L27 | C13 | Deepen | Draw a different unseen family and hide topic cues until after timed submission. |
| 92 | Mock B • design | ARCH L17 | C13 | Deepen | Add time-zone changes, duplicate delivery and worker failure to the design review. |
| 93 | Mock B • implementation | EAA L27 | C13 | Deepen | Race acceptance against expiry and replay a lost reply without two outcomes. |
| 94 | Final defense | ARCH L14 | C13 | Retain | Reproduce the service from a clean checkout and schedule fresh attempts for weak dimensions. |

# 09 · Evidence and catalog inventory

**E1 · Learner brief.** Three hours per week, Python interviews and Java/Spring Boot project, improved course depth and credible assessment. The immediate authorization is planning. The 132 weeks, sequencing, navigation choices, rubric thresholds and supporting tools are proposals.

**E2 · Repository snapshot.** [Grove e64fdcd](https://github.com/jojobee333/grove/tree/e64fdcd71a28ab43f22f56550276ace376279536) and [Pages deployment](https://github.com/jojobee333/grove/actions/runs/50578124885). Inspect `app/index.html`, `app/app.js`, `app/sw.js`, `app/modules/engineering-program.js`, `app/modules/views/course-picker-view.js` and `app/modules/views/shell-nav.js`. Live observations are limited to the earlier desktop browser check. No new design has been implemented or tested with learners.

**E3 · Content snapshot.** [Curriculum](https://github.com/jojobee333/grove/tree/e64fdcd71a28ab43f22f56550276ace376279536/curriculum). Read the catalog and all indexed bundles. The test fixture is excluded. Counted lesson bodies by strict emptiness after trimming whitespace and checked declared lesson IDs exist. The count checks presence, not lesson quality. The 94-week crosswalk uses the current program data. Confirm references before publication.

**E4 · Authoring requirements.** [Grove](https://github.com/jojobee333/grove/blob/e64fdcd71a28ab43f22f56550276ace376279536/SKILL.md), [cards](https://github.com/jojobee333/grove/blob/e64fdcd71a28ab43f22f56550276ace376279536/grove-cards/SKILL.md), [assessments](https://github.com/jojobee333/grove/blob/e64fdcd71a28ab43f22f56550276ace376279536/grove-assess/SKILL.md) and [Strata](https://github.com/jojobee333/strata). Resolve the actual guide locations at authoring time. The root workflow refers to some companion guides under a different directory. Quiz refresh alone cannot create a complete course.

| Indexed bundle | Modules | Lesson entries | Blank | Cards |
|---|---:|---:|---:|---:|
| algorithms-and-data-structures-foundations | 7 | 23 | 0 | 129 |
| architectural-styles-for-software-systems | 7 | 17 | 0 | 122 |
| clean-code-mastery | 7 | 14 | 0 | 59 |
| coding-algorithms-technical-interviews | 10 | 36 | 0 | 68 |
| comprehensive-low-level-system-design-patterns | 10 | 57 | 19 | 100 |
| enterprise-application-architecture-patterns-under-pressure | 10 | 28 | 0 | 115 |
| github-copilot-agentic-workflows-governance | 6 | 13 | 0 | 93 |
| meridian-rebuild-playbook | 11 | 28 | 0 | 81 |
| meridian-tech-stack-mastery | 9 | 16 | 0 | 97 |
| options-automation | 4 | 12 | 0 | 24 |
| options-fundamentals | 4 | 12 | 0 | 40 |
| options-strategies | 4 | 12 | 0 | 30 |
| python-scripting-best-practices | 7 | 15 | 0 | 123 |
| qualitative-analysis | 6 | 6 | 0 | 30 |
| qualitative-research-foundations | 7 | 15 | 0 | 93 |
| quant-finance-foundations | 7 | 14 | 0 | 148 |
| quant-finance-trading | 6 | 21 | 0 | 60 |
| rust-for-programmers | 9 | 28 | 0 | 81 |
| security-foundations | 10 | 31 | 0 | 93 |
| software-engineering-practicum | 6 | 12 | 0 | 60 |
| test-driven-development-in-python | 7 | 14 | 0 | 94 |
| typescript-javascript-course | 11 | 27 | 0 | 156 |

**Exclusions.** No rewrite of unrelated courses. No promise to remediate every existing quiz in this release. The quality checks apply to all new and revised material, starting with the pilots. No deployments, new issues, edited course content or changes to learner data were made in this planning pass.
