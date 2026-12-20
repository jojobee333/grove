# Software Engineering Mastery

94 weeks · 282 hours · 11 Grove courses · 100 Python exercises

Target a mid-level backend role. Practice independent coding, Java design, SQL, operations and technical communication together. The schedule assumes three hours per week. Extend it whenever a demonstration needs more work. A finished checklist cannot predict a hiring decision.

## Start here

1. From the repository root, run `python -m http.server 8000 --bind 127.0.0.1` and open [the program](http://127.0.0.1:8000/app/?program=engineering). After deployment, select **Software Engineering Mastery** in Grove's course picker.
2. In week 1, implement `solve(x)` for a tuple containing numbers and a target. For `([3, 5, 3], 3)`, return 0. Compare a loop that returns immediately with collecting every matching position. Count the comparisons for a late match and a miss.
3. In a local Python project, add a main guard and three tests. Import the module from a separate file to check that importing has no side effects. Record the test command, result and a mistake you corrected.
4. Save the evidence and select a cold retry. In seven days, solve it from a blank editor with a changed input. Progress, drafts, retry dates and mock scores stay in the current browser and origin. Export a Grove backup before switching devices or moving from localhost to Pages.

## Weekly routine

- **Python · 60 minutes.** Use ten minutes for a cold retry, forty for a new problem and ten for tests and complexity. Try the simplest correct algorithm before opening the hint. Three small examples help find mistakes. Add your own adversarial case and a performance check. The six reserve problems are for unfamiliar follow-ups.
- **Project · 60 minutes.** Read the assigned excerpt for 15 minutes, then implement one change. The program selects individual readings, so it does not require completing all eleven catalogs end to end. Readings leave normal course progress intact.
- **Review · 60 minutes.** Spend 30 minutes on failure tests, 15 on a design explanation and 15 on your evidence log. At the end of a phase demonstrate its goal. Repeat a weak task before advancing.

Use Python 3, Git and an editor. Add a JDK and a Maven project with JUnit for the garage, a local PostgreSQL instance for the ledger and Spring Web plus JDBC for booking. Week 75 uses a local container engine. Cloud mapping is a paper exercise. Use synthetic records throughout. The in-app Python editor downloads Pyodide for execution. For offline checks run `python -B curriculum/engineering-mastery/reference.py` from the repository root. The [reference functions](reference.py) intentionally include small-input brute force implementations.

## Evidence for readiness

Use two different interview loops during weeks 87–94. For coding, use an unfamiliar problem, test edge cases and explain costs in 40 minutes. For design, clarify requirements, estimate demand, trace data and defend a changed constraint in 45 minutes. Use a partner if possible. For a solo rehearsal record the first take. Never present practice as workplace experience.

| Dimension | Evidence for a score of 2 |
|---|---|
| Coding | Working unfamiliar solution, baseline, improved bound and boundary tests without help |
| Testing | Reproducible regression, failing test before the fix and a passing control |
| System design | Capacity estimate with units, source of truth, failure trace and rejected alternative |
| Operations | Measured symptom, competing hypothesis, rollback or recovery and verification |
| Communication | Clear decision, personal contribution, result and honest uncertainty under follow-up |

Score 0 for no evidence and 1 for needing assistance. A 2 requires independent work. Aim for two consecutive independent loops across all five dimensions. If one dimension falls short, retain the original notes and repeat with a new task. The ratings are self-assessments. Ask another engineer for an independent review.

## Weekly assignments

### 1. Programming and cost · Weeks 1–6

Build a Python collection library with a command-line demo.

**Demonstrate** — Given an unfamiliar input size, predict the cost of append and search. Double the workload and explain which prediction held.

**1. A reproducible start** · Python — First match

Create a Python package with a main guard and a function that scans a list. Write three unittest cases. Import the module without printing. Run the demo and reproduce all tests from a clean terminal.

[Reading · Python Scripting Best Practices · L01 · Entry Points and the Main Guard](../python-scripting-best-practices/bundle.json)

**2. Count the work** · Python — Runner-up

Count equality checks for a first match, last match and missing value. Run on 100 and 200 entries. Explain the best and worst cases using actual counts and state which costs you ignored.

[Reading · Algorithms and Data Structures Foundations · L01 · Cost Models and Big-O](../algorithms-and-data-structures-foundations/bundle.json)

**3. Occasional expensive writes** · Python — Growing capacity

Simulate an array starting at capacity one. Compare doubling with growing by one for 64 inserts. Record copied elements per growth. Explain why a costly single append can coexist with a cheap average.

[Reading · Algorithms and Data Structures Foundations · L02 · Amortized Analysis](../algorithms-and-data-structures-foundations/bundle.json)

**4. Build a sequence** · Python — Shift right

Implement get, append and pop over preallocated storage. Decide what a negative index means. Run the same operations against a Python list and explain any intentional differences.

[Reading · Algorithms and Data Structures Foundations · L03 · Python Lists as Dynamic Arrays](../algorithms-and-data-structures-foundations/bundle.json)

**5. Make failure observable** · Python — Parse totals

Accept a list of integers on stdin and send invalid input diagnostics to stderr. Specify exit codes. Pipe output to a second program. Verify errors never enter the data stream.

[Reading · Python Scripting Best Practices · L06 · Output Streams, Exit Codes and Typer](../python-scripting-best-practices/bundle.json)

**6. Defend an invariant** · Python — Inversion count

Implement insertion sort. Before each iteration identify the sorted prefix. Trace a duplicate and a negative. Show why termination produces a sorted permutation. Demonstrate one bug a sortedness check alone misses.

[Reading · Algorithms and Data Structures Foundations · L15 · Loop Invariants](../algorithms-and-data-structures-foundations/bundle.json)


### 2. Data structures and algorithms · Weeks 7–22

Expand the library into a tested collection of interchangeable data structures.

**Demonstrate** — Implement a fresh graph or sequence task in 40 minutes. Derive a baseline, give a cost bound and defend your improved invariant.

**7. Two pointers** · Python — Normalized palindrome

Add palindrome checks by reversal and by walking inward. Define the behavior of spaces and case. Trace even and odd lengths. Explain what changes if the input arrives as a stream.

[Reading · Algorithms and Data Structures Foundations · L19 · Palindrome](../algorithms-and-data-structures-foundations/bundle.json)

**8. Links and ownership** · Python — Cycle entry

Implement a singly linked queue with head and tail. Clear both when removing its last node. Drain it, refill it and show there is no reference to a detached tail.

[Reading · Algorithms and Data Structures Foundations · L04 · Linked Lists](../algorithms-and-data-structures-foundations/bundle.json)

**9. Stacks and queues** · Python — Undo buffer

Implement undo and redo with stacks. Add an action after undoing a prior one. Prove a discarded future cannot be replayed. Compare with a FIFO queue.

[Reading · Algorithms and Data Structures Foundations · L05 · Stacks, Queues and Deques](../algorithms-and-data-structures-foundations/bundle.json)

**10. Hash buckets** · Python — First unique

Build put and get with separate chaining. Force three keys into one bucket. Overwrite one value without losing neighbors. Explain the cost under extreme collisions.

[Reading · Algorithms and Data Structures Foundations · L06 · Hash Tables](../algorithms-and-data-structures-foundations/bundle.json)

**11. Two Sum** · Python — Two Sum

Write nested loops, sorted indexed pairs and a one-pass lookup. State a common tie rule or document differences. Check duplicates and missing pairs. Compare time, space and which solution preserves original positions.

[Reading · Algorithms and Data Structures Foundations · L23 · Two Sum](../algorithms-and-data-structures-foundations/bundle.json)

**12. Sliding windows** · Python — Two categories

Track the longest stretch of events containing at most two categories. Shrink until valid. Trace three categories entering in a row. Explain when to remove a zero count.

[Reading · Coding Algorithms for Technical Interview Mastery · L08 · Sliding Window — Fixed-Size and Variable-Size Templates](../coding-algorithms-technical-interviews/bundle.json)

**13. Prefix sums** · Python — Target slices

Build a range-total API for half-open intervals. Compare against direct sums for all ranges of six values. Include empty ranges. Explain how a single edit affects stored totals.

[Reading · Coding Algorithms for Technical Interview Mastery · L09 · Prefix Sums — O(n) Build, O(1) Query](../coding-algorithms-technical-interviews/bundle.json)

**14. Binary search** · Python — First greater

Find the insertion point for a timestamp in a sorted log with duplicates. Trace empty, all-equal and absent inputs. Show the search range shrinks every step.

[Reading · Algorithms and Data Structures Foundations · L13 · Binary Search and bisect](../algorithms-and-data-structures-foundations/bundle.json)

**15. Search trees** · Python — Validate search tree

Implement tree insertion and an in-order walk. Pick an explicit duplicate policy. Compare heights for ordered and shuffled insertion. Explain why balance matters.

[Reading · Algorithms and Data Structures Foundations · L08 · Binary Search Trees](../algorithms-and-data-structures-foundations/bundle.json)

**16. Priority queues** · Python — Frequent values

Retain the largest k measurements as readings arrive using a heap. Compare against sorting a copy. Count retained items and test k equal to one.

[Reading · Coding Algorithms for Technical Interview Mastery · L16 · Heap and Top-K Pattern](../coding-algorithms-technical-interviews/bundle.json)

**17. Shortest hops** · Python — Route length

Represent a station network with adjacency lists. Return both a route and hop count. Use a cycle and an unreachable station. Explain why marking at enqueue time bounds duplicate work.

[Reading · Coding Algorithms for Technical Interview Mastery · L12 · BFS — Shortest Path, Level-Order, and Connected Components](../coding-algorithms-technical-interviews/bundle.json)

**18. Depth first search** · Python — Island count

Traverse disconnected components iteratively. Keep a separate active path for directed cycle detection. Distinguish a diamond from a true cycle and show the edge that closes it.

[Reading · Coding Algorithms for Technical Interview Mastery · L13 · DFS — Cycle Detection, Path Existence, and Recursive Decomposition](../coding-algorithms-technical-interviews/bundle.json)

**19. Dependency ordering** · Python — Build order

Order build targets with prerequisites. Return blocked targets separately. Add a cycle and an independent target. Explain which blocked nodes are outside the cycle.

[Reading · Coding Algorithms for Technical Interview Mastery · L14 · Topological Sort — Kahn's BFS vs. DFS Post-Order](../coding-algorithms-technical-interviews/bundle.json)

**20. Backtracking** · Python — Subset target

Generate all nonconflicting time-slot selections for a tiny conference. Undo each choice on return. Compare with enumerating subsets. Show a branch safely pruned before reaching a leaf.

[Reading · Coding Algorithms for Technical Interview Mastery · L31 · Backtracking Template — Explore, Recurse, Undo](../coding-algorithms-technical-interviews/bundle.json)

**21. Memoization** · Python — Staircase

Count ways to reach a total with steps 1 and 3. Instrument calls before and after caching. Draw the repeated state for total 7 and explain the base case for zero.

[Reading · Coding Algorithms for Technical Interview Mastery · L25 · Top-Down Memoisation — @functools.cache in Python](../coding-algorithms-technical-interviews/bundle.json)

**22. Dynamic programming** · Python — Shift planner

Choose nonadjacent paid shifts to maximize revenue. Code recursion, memoization and a rolling table. Recover a chosen schedule from the full table. Explain which information the rolling version loses.

[Reading · Coding Algorithms for Technical Interview Mastery · L27 · DP State Design — The Hardest Step](../coding-algorithms-technical-interviews/bundle.json)


### 3. Operating systems and networks · Weeks 23–30

Build a local job runner and trace an HTTP request across process boundaries.

**Demonstrate** — Diagnose a stalled job by separating CPU work, queue wait, socket wait and disk time. Repeat with a changed bottleneck.

**23. Processes and streams** · Python — Exit codes

Launch a local child process from Python with an argument list. Collect stdout, stderr and the exit status. Compare a failed exit with a timeout. Verify the child terminates after cancellation.

[Reading · Python Scripting Best Practices · L11 · Running Subprocesses Safely](../python-scripting-best-practices/bundle.json)

**24. Threads and scheduling** · Python — Concurrency

Have two workers read the same counter before either writes. Use a barrier for this example, then protect the entire update with a lock. Produce a lost update by design. Remove the barrier from the lock and verify the exact count over repeated runs.

[Reading · Operating Systems · Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/)

**25. Stack, heap and memory** · Python — Tree depth

Read the address-space chapter. Compare a recursive traversal with an iterative one using tracemalloc on identical trees. Report depth and peak tracked allocations. Explain why this measure omits some process memory.

[Reading · Operating Systems · Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/)

**26. Disk and buffering** · Python — Page faults

Compare per-record writes with batches to a disposable file. Measure elapsed time with and without a final fsync. Explain the difference between a buffered write and durable storage. Verify line counts after reopening.

[Reading · Operating Systems · Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/)

**27. Name resolution** · Python — Domain suffix

Resolve localhost in Python with socket.getaddrinfo and inspect returned address families. Draw the path for an uncached public name separately. Explain why a local hosts entry can bypass DNS. Separate a naming failure from a connection failure.

[Reading · Security Foundations · L07 · How DNS Works — Recursive Resolution, Trust Chains, and Where They Break](../security-foundations/bundle.json)

**28. TCP streams** · Python — Reassemble frames

On loopback, send two newline-delimited messages in pieces. Buffer bytes until a complete record arrives. Recover both messages under three different chunk sizes and handle an incomplete final line.

[Reading · Security Foundations · L04 · TCP/IP — How the Three-Way Handshake Becomes a SYN Flood](../security-foundations/bundle.json)

**29. HTTP semantics** · Python — Status histogram

Serve a local task resource. Trace a successful GET, missing ID and unsupported method with an HTTP client. Save request lines, status codes and bodies. Explain where the resource identity lives.

[Reading · MDN · HTTP overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview)

**30. Deadline budgets** · Python — First timeout

Give the runner a 500 ms total budget across queue, connection and work. Simulate each stage with an injected clock. Show a slow queue reduces remaining time. Cancel before starting work when the budget is exhausted.

[Reading · Python Scripting Best Practices · L09 · Error Handling and Timeouts](../python-scripting-best-practices/bundle.json)


### 4. Testing and maintainability · Weeks 31–38

Build a synthetic expense tracker with a repeatable test suite.

**Demonstrate** — Review a deliberately flawed patch, produce a failing regression test and refactor without changing observable behavior.

**31. Red, green, refactor** · Python — Overdraft

Write a failing test for posting a debit in integer cents. Implement the smallest behavior that passes. Show three commits or snapshots and explain the interface the test encouraged.

[Reading · Test-Driven Development in Python · L01 · Red-Green-Refactor and the Test List](../test-driven-development-in-python/bundle.json)

**32. Boundary tables** · Python — Refund pairs

Parameterize positive, zero and invalid amounts. Define how refunds affect balance. Include one case that fails if an inequality changes at zero.

[Reading · Test-Driven Development in Python · L03 · Fixtures and Parametrization](../test-driven-development-in-python/bundle.json)

**33. Doubles with purpose** · Python — Receipt order

Replace a receipt sender with a recording fake. Simulate a failure and check the balance. State which outcome the fake proves and what requires integration testing.

[Reading · Test-Driven Development in Python · L05 · Test Double Taxonomy and the Two Schools](../test-driven-development-in-python/bundle.json)

**34. Time as input** · Python — Daily peaks

Inject a clock for monthly summaries. Check the exact transition from one month to the next. Reproduce both periods without sleeps and state which time zone defines a month.

[Reading · Test-Driven Development in Python · L08 · Isolating Time, Databases and Async](../test-driven-development-in-python/bundle.json)

**35. Reasons to change** · Python — Stable grouping

Separate validation, posting and statement formatting. Change only the output format. Compare the files touched before and after. Identify one extra abstraction you declined to add.

[Reading · Clean Code Mastery - OOP, SOLID, Patterns, and TDD · L03 · SOLID for Reasons-to-Change Control](../clean-code-mastery/bundle.json)

**36. Characterization** · Python — Merge ledgers

Freeze the behavior of a messy import routine using a small synthetic CSV fixture before cleaning it up. Identify one surprising behavior and record whether to preserve or intentionally change it.

[Reading · Test-Driven Development in Python · L09 · Legacy Code and Characterization Tests](../test-driven-development-in-python/bundle.json)

**37. Properties and mutations** · Python — Missing entry

Generate short transaction sequences. Compare the ledger with a sum of signed amounts, then reverse a sign deliberately. Show the suite detects the mutation and reduce a failing sequence to its smallest useful case.

[Reading · Test-Driven Development in Python · L11 · Mutation and Property-Based Testing](../test-driven-development-in-python/bundle.json)

**38. Review AI-generated code** · Python — Minimal failing prefix

Request a refactor of the synthetic parser or review a hand-written alternative. Keep a human-written contract and inspect the diff. Reject one plausible error using an executable test. Explain every accepted change without assistance.

[Reading · GitHub Copilot, Agentic Workflows and Governance · L12 · Code Review Effort and Automations](../github-copilot-agentic-workflows-governance/bundle.json)


### 5. Low-level design · Weeks 39–46

Implement a Java parking garage with multiple pricing policies.

**Demonstrate** — Add an overnight rate and a closed floor without changing payment history. Defend the boundaries in a short code review.

**39. Domain vocabulary** · Python — Free spot

Draw a vehicle, space, ticket and garage. Implement the smallest happy path from entry to exit. Demonstrate that one space cannot hold two active tickets.

[Reading · Comprehensive Low-Level System Design Patterns · L02 · The Five Design Pressures](../comprehensive-low-level-system-design-patterns/bundle.json)

**40. Price policies** · Python — Billing intervals

Implement flat and hourly pricing behind a Java interface. Pass elapsed time as an explicit value. Test exactly one hour and one second over. Swap the calculation without editing entry logic.

[Reading · Comprehensive Low-Level System Design Patterns · L25 · Strategy: Encapsulating Algorithms](../comprehensive-low-level-system-design-patterns/bundle.json)

**41. State transitions** · Python — Ticket transitions

Define issued, paid and closed tickets. Reject exit before payment and double close. Test every forbidden transition and show it leaves the previous state intact.

[Reading · Comprehensive Low-Level System Design Patterns · L24 · State: Making Behavior Changes Explicit](../comprehensive-low-level-system-design-patterns/bundle.json)

**42. Vendor adapters** · Python — Decimal parser

Create a fake payment provider that uses a different amount format. Translate at one boundary. Show one rounding edge and one decline without changing the domain API.

[Reading · Comprehensive Low-Level System Design Patterns · L13 · Adapter: Making Incompatible Interfaces Work Together](../comprehensive-low-level-system-design-patterns/bundle.json)

**43. Notifications** · Python — Repeated events

Publish a ticket-closed event to a receipt listener. Simulate a listener exception. Document whether a failed receipt reopens a ticket. Test your decision.

[Reading · Comprehensive Low-Level System Design Patterns · L23 · Observer: Notifying Dependents of State Changes](../comprehensive-low-level-system-design-patterns/bundle.json)

**44. Repositories** · Python — Lookup range

Separate ticket lookup from pricing. Exercise an in-memory adapter through a contract suite. Specify missing IDs and duplicate insert behavior. Explain a database guarantee the fake lacks.

[Reading · Enterprise Application Architecture Patterns Under Pressure · L14 · Repository: Query Boundaries That Still Feel Like Collections](../enterprise-application-architecture-patterns-under-pressure/bundle.json)

**45. Cost of indirection** · Python — Compress runs

Trace one ticket sale through all objects. Remove a pass-through interface and compare the diff. Defend one retained abstraction with a concrete change it simplifies.

[Reading · Enterprise Application Architecture Patterns Under Pressure · L22 · YAGNI, Premature Indirection, and Abstraction Debt](../enterprise-application-architecture-patterns-under-pressure/bundle.json)

**46. Design review** · Python — Parking allocation

Add a closed-floor rule and an overnight rate under a time limit. Produce a class diagram and pull request description. Compare two alternatives. Demonstrate one new rule without editing an unrelated class.

[Reading · Comprehensive Low-Level System Design Patterns · L02 · The Five Design Pressures](../comprehensive-low-level-system-design-patterns/bundle.json)


### 6. SQL and durable data · Weeks 47–54

Move the synthetic ledger to PostgreSQL and reconcile its records.

**Demonstrate** — From a clean database, run the schema, reproduce contention, reconcile balances and justify one measured query plan.

**47. Model identities** · Python — Orphan keys

Create account and movement tables using integer cents, a primary key and a foreign key. Insert synthetic fixtures. Reject an orphan movement and explain why a display name is a poor identity.

[Reading · Enterprise Application Architecture Patterns Under Pressure · L13 · Data Mapper: Keeping the Domain Ignorant of the Database](../enterprise-application-architecture-patterns-under-pressure/bundle.json)

**48. Atomic transfers** · Python — Balanced transfers

Write a transfer with a debit and credit in one transaction. Force the second statement to fail and roll back. Show the sum of all balances is unchanged on success and on failure.

[Reading · PostgreSQL · Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)

**49. Joins and aggregation** · Python — Join size

List all accounts with their movement totals using a left join. Include an account with no activity. Return zero for the empty account. Explain how a filter in WHERE could drop it.

[Reading · PostgreSQL · Window functions](https://www.postgresql.org/docs/current/tutorial-window.html)

**50. Window functions** · Python — Running ranks

Produce a running balance partitioned by account and ordered by timestamp plus movement ID. Use an explicit ROWS frame. Include tied timestamps. Reconcile each last row with an independent grouped sum.

[Reading · PostgreSQL · Window functions](https://www.postgresql.org/docs/current/tutorial-window.html)

**51. Query plans** · Python — Range counts

Compare a filtered recent-movements query before and after an index on account and descending ID. Save both plans, verify identical results and state a write cost.

[Reading · Backend Engineering Practicum · From Coding to System Design · L04 · Model durable data and inspect a query plan](../software-engineering-practicum/bundle.json)

**52. Isolation** · Python — Conflicting keys

Use two sessions to contend for one unique transfer reference. Commit the first session, then repeat with rollback. Record both outcomes and count final rows from a third session.

[Reading · Backend Engineering Practicum · From Coding to System Design · L05 · Reproduce a race for the last seat](../software-engineering-practicum/bundle.json)

**53. Deadlocks and order** · Python — Mutual waits

Diagram two transfers that lock accounts in opposite order. Change both paths to acquire the smaller ID first. Demonstrate consistent ordering in a test. Explain which other locks your argument excludes.

[Reading · Enterprise Application Architecture Patterns Under Pressure · L15 · Unit of Work: Transaction-Scope Coordination](../enterprise-application-architecture-patterns-under-pressure/bundle.json)

**54. Migration rehearsal** · Python — Backfill ranges

Add a nullable source column, migrate the reader, then backfill. Test an old insert during the transition. Demonstrate compatibility in both directions and define a rollback point.

[Reading · Backend Engineering Practicum · From Coding to System Design · L10 · Ship a backward-compatible change](../software-engineering-practicum/bundle.json)


### 7. Backend engineering · Weeks 55–62

Build the Spring Boot reservation service and a compact URL shortener.

**Demonstrate** — Starting with an empty database, demonstrate a booking, concurrent conflict, lost reply and successful replay with one durable booking.

**55. Reserve a seat** · Python — Seat claims

Generate a local Spring Boot service with Spring Web and tests. Model a slot and test a sale, duplicate and same label at a different show. Mutate the key to omit the show. Demonstrate which test fails.

[Reading · Backend Engineering Practicum · From Coding to System Design · L01 · Define the contract before optimizing](../software-engineering-practicum/bundle.json)

**56. Holds and clocks** · Python — Hold expiry

Implement temporary holds with an injected clock. Keep direct purchases as a separate path. Verify an expired hold can be replaced and a confirmed seat cannot.

[Reading · Backend Engineering Practicum · From Coding to System Design · L02 · Separate policy from time and storage](../software-engineering-practicum/bundle.json)

**57. Public contract** · Python — Nested input

Add POST /bookings with field validation, a success response and a conflict response. Test with MockMvc. Prove invalid requests never reach storage. Publish example request and error bodies.

[Reading · Backend Engineering Practicum · From Coding to System Design · L03 · Trace a request through Spring MVC](../software-engineering-practicum/bundle.json)

**58. Persist the write** · Python — Newest history

Use Spring JDBC and PostgreSQL with a unique show and seat constraint. Add GET by booking ID. Restart the application and retrieve a prior booking. Confirm duplicate rejection still works.

[Reading · Backend Engineering Practicum · From Coding to System Design · L04 · Model durable data and inspect a query plan](../software-engineering-practicum/bundle.json)

**59. Concurrency test** · Python — Collision length

Start two independent purchase calls against the same slot. Add a bounded wait and a separate-slot control. Observe one success, one conflict and one committed sale. Repeat without test ordering assumptions.

[Reading · Backend Engineering Practicum · From Coding to System Design · L05 · Reproduce a race for the last seat](../software-engineering-practicum/bundle.json)

**60. Replay semantics** · Python — Replay distance

Persist a caller-scoped key, normalized payload and outcome together. Discard one successful reply. Replay the same key and reject a changed payload. Verify no abandoned claim after a rollback.

[Reading · Backend Engineering Practicum · From Coding to System Design · L06 · Make a lost response safe to retry](../software-engineering-practicum/bundle.json)

**61. URL shortener** · Python — Alias encoding

Implement a second small Spring controller that maps a generated alias to one of two fixed local demo pages. Handle duplicate aliases explicitly. Verify redirect destination and missing-alias behavior. Compare the alias key with a reservation key.

[Reading · Architectural Styles for Software Systems · L03 · Layered and N-Tier Architecture](../architectural-styles-for-software-systems/bundle.json)

**62. Ports and adapters** · Python — First unclaimed alias

Separate alias allocation from persistence. Stub a collision, then return a new alias on the next bounded attempt. Explain when to stop trying. Run a contract test against the fake and the real repository.

[Reading · Architectural Styles for Software Systems · L04 · Hexagonal and Clean Architecture](../architectural-styles-for-software-systems/bundle.json)


### 8. Distributed systems and design · Weeks 63–74

Add a notification service and a job scheduler with failure recovery.

**Demonstrate** — Draw the path from sale to delivery. Interrupt it at three points, recover each one and document the remaining delivery guarantee.

**63. Demand model** · Python — Queue depth

Estimate worker and connection needs at 100 jobs per second with 40 ms of mean connection time. Test a bounded load locally. Explain the average of four busy connections and why a burst needs headroom.

[Reading · Backend Engineering Practicum · From Coding to System Design · L07 · Estimate peak load and bound waiting](../software-engineering-practicum/bundle.json)

**64. Service boundaries** · Python — Components

Draw a modular application with sales and notifications. Identify who owns each table and transaction. Compare one deployment with two. State the failure that a process split would isolate.

[Reading · Architectural Styles for Software Systems · L06 · Monolith and Modular Monolith](../architectural-styles-for-software-systems/bundle.json)

**65. Outbox** · Python — Pending work

Insert a pending notification in the same transaction as a new sale. Implement a worker against a fake inbox. Force rollback and count both records. On success, restart a stopped worker and drain the backlog.

[Reading · Backend Engineering Practicum · From Coding to System Design · L08 · Deliver notifications after commit](../software-engineering-practicum/bundle.json)

**66. Repeated delivery** · Python — Delivery streak

Stop after inbox commit and before acknowledgment. Redeliver using the same event ID. Show one visible confirmation and two attempts. Explain why a later cancellation needs another ID.

[Reading · Architectural Styles for Software Systems · L09 · Event-Driven Architecture Patterns](../architectural-styles-for-software-systems/bundle.json)

**67. Retry budgets** · Python — Retry budget

Add bounded retries and a total deadline to the fake sender. Inject a deterministic sequence of delays. Compare transient and persistent failures. Document which errors should stop immediately.

[Reading · Architectural Styles for Software Systems · L16 · Timeouts, Retries and Circuit Breakers](../architectural-styles-for-software-systems/bundle.json)

**68. Stale reads** · Python — Replica lag

Simulate a lagging seat-map replica with a delayed copy. Route the sale through the authoritative writer. Show a stale free seat followed by a correctly rejected purchase. State the freshness promise per operation.

[Reading · Architectural Styles for Software Systems · L12 · CAP and Consistency Models](../architectural-styles-for-software-systems/bundle.json)

**69. Hot keys** · Python — Hot key

Add a small alias cache. Model an outage at 95 percent hits and a single popular alias. Estimate origin traffic before and after. Bound the fallback load and explain what users see.

[Reading · Backend Engineering Practicum · From Coding to System Design · L11 · Defend a design under changing constraints](../software-engineering-practicum/bundle.json)

**70. Compensation** · Python — Compensation order

Simulate reservation, payment and confirmation with a fake payment provider. Fail after authorization. Make release safe to repeat. Record an intermediate state that needs human review.

[Reading · Architectural Styles for Software Systems · L13 · Data Ownership and Sagas](../architectural-styles-for-software-systems/bundle.json)

**71. Schedule work** · Python — Available jobs

Create a jobs table with a due time and state. Let two workers conditionally claim one due job. Prove at most one active claim wins. Specify what happens after a crash.

[Reading · Python Scripting Best Practices · L15 · Scheduling and Overlap Control](../python-scripting-best-practices/bundle.json)

**72. Lease expiry** · Python — Stale token

Add an expiring claim with a monotonically increasing token. Pause worker A, reassign to B and resume A. Reject completion from A by checking the current token on write. Explain what happens at an external sink.

[Reading · Architectural Styles for Software Systems · L12 · CAP and Consistency Models](../architectural-styles-for-software-systems/bundle.json)

**73. Backpressure** · Python — Rejected work

Simulate 120 incoming jobs and 90 completions per second. Limit the backlog and count rejected work. Reconcile accepted, completed, pending and rejected counts for ten seconds.

[Reading · Backend Engineering Practicum · From Coding to System Design · L07 · Estimate peak load and bound waiting](../software-engineering-practicum/bundle.json)

**74. Architecture defense** · Python — Cheapest route

Write a decision record comparing polling, a broker and synchronous delivery. Redraw for ten times the load. Give a 45-minute design defense. State one measurable trigger for replacing your choice.

[Reading · Architectural Styles for Software Systems · L14 · Decision Records and Fitness Functions](../architectural-styles-for-software-systems/bundle.json)


### 9. Cloud, security and reliability · Weeks 75–82

Package the service, model cloud deployment and run a local incident drill.

**Demonstrate** — Use a clean checkout to deploy locally, verify access boundaries, observe a service objective breach and recover without losing a sale.

**75. Package a release** · Python — Layer sizes

Build an application image using a local container engine. Separate build inputs from runtime configuration and use synthetic data. Start two instances from the same image. Recreate one and show what data lives outside it.

[Reading · Docker · Images](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-an-image/)

**76. Map cloud resources** · Python — Zone outage

Map your local components to managed compute, database, queue and monitoring. Draw two failure zones. Keep this a design exercise with no billable resources. Explain one zone failure, the remaining dependency and which usage dimension drives cost.

[Reading · AWS · Well-Architected](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html)

**77. Least privilege** · Python — Shared permissions

List the exact read and write operations for the API and worker. Give each a separate local database role. Show that the worker can update its delivery state but cannot alter the booking price or seat.

[Reading · Security Foundations · L28 · Least Privilege Across All Domains — chmod 600 to Just-In-Time AD Elevation](../security-foundations/bundle.json)

**78. Object authorization** · Python — Owned records

In a local fixture with two synthetic buyers, require an authenticated principal to own a booking before reading it. Test owner, other buyer and missing identity. Assert denied calls expose no booking details.

[Reading · OWASP · Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

**79. Service objectives** · Python — Failure allowance

Define a good request and an eligible request. Set a practice target of 99.5 percent for 2000 valid attempts. Derive the ten-event budget. Decide how expected conflicts and timeouts count before looking at outcomes.

[Reading · Google SRE · Service objectives](https://sre.google/sre-book/service-level-objectives/)

**80. Incident drill** · Python — Tail latency

Measure a healthy workload, hold a connection longer inside one test transaction and then recover. Compare p95, throughput, errors and pool wait. Name a rival explanation and one discriminating measurement.

[Reading · Backend Engineering Practicum · From Coding to System Design · L09 · Diagnose a slow sale](../software-engineering-practicum/bundle.json)

**81. Release pipeline** · Python — Pipeline stages

Run unit and disposable database integration tests in a clean local build. Deliberately break a compatibility assertion. Prevent release on failure and capture the green rerun. Document the rollback trigger.

[Reading · Test-Driven Development in Python · L12 · The Test Pyramid and CI](../test-driven-development-in-python/bundle.json)

**82. Restore rehearsal** · Python — Restore diff

Back up a synthetic database, restore into a new disposable instance, then start the previous compatible application version. Compare IDs, counts and totals. Record recovery time and data lost since the backup.

[Reading · Backend Engineering Practicum · From Coding to System Design · L10 · Ship a backward-compatible change](../software-engineering-practicum/bundle.json)


### 10. Engineering ownership · Weeks 83–86

Prepare a design proposal, peer review and incident report for your capstone.

**Demonstrate** — Explain a decision under disagreement with evidence, acknowledge uncertainty and demonstrate one revision prompted by feedback.

**83. Clarify ambiguous scope** · Python — Scope estimate

Turn “make booking faster” into a short proposal with a user, target, non-goals, workload and two alternatives. List three clarifying questions and one assumption that changes the solution.

[Reading · Architectural Styles for Software Systems · L02 · Quality Attributes and Tradeoff Analysis](../architectural-styles-for-software-systems/bundle.json)

**84. AI-assisted implementation** · Python — Patch comparison

Give an assistant a small synthetic change and explicit acceptance tests or review a candidate patch manually. Keep secrets and work code out of the prompt. Explain the diff unaided, reject an unsupported assumption and reproduce the final tests independently.

[Reading · GitHub Copilot, Agentic Workflows and Governance · L03 · Instruction Layers: What Copilot Reads and What Is Guidance Only](../github-copilot-agentic-workflows-governance/bundle.json)

**85. Peer review** · Python — Review queue

Review an earlier change. Separate blocking correctness issues from optional improvements. Invite a peer or record a solo rehearsal honestly. Write one comment with a counterexample, fix it and compare the revised design with the original.

[Reading · Clean Code Mastery - OOP, SOLID, Patterns, and TDD · L14 · Teach-Back Synthesis: Pressure-First Clean Code](../clean-code-mastery/bundle.json)

**86. Ownership stories** · Python — Timeline merge

Write three truthful stories covering a mistake, disagreement and delivery. Separate personal decisions from team outcomes. Give each in two minutes. Name the evidence, uncertainty and what you changed afterward.

[Reading · Backend Engineering Practicum · From Coding to System Design · L12 · Run a mock loop and repair one weakness](../software-engineering-practicum/bundle.json)


### 11. Independent interview loop · Weeks 87–94

Deliver a production-style local capstone and complete two independent mock loops.

**Demonstrate** — Pass both loops on different unseen tasks without hints. Retest any weak dimension on another prompt before marking readiness.

**87. Mock A • coding** · Python — Shortest target

Ask a partner to select an unseen problem or draw a sealed prompt. Clarify constraints, code for 40 minutes and test aloud. Keep your first attempt. Score correctness, cost and communication before reviewing the reference.

[Reading · Coding Algorithms for Technical Interview Mastery · L03 · The UMPIRE Interview Communication Framework](../coding-algorithms-technical-interviews/bundle.json)

**88. Mock A • design** · Python — Loan extensions

Design a library lending system with unique physical copies, renewals and overdue reminders. Introduce a disconnected branch halfway through. Within 45 minutes cover requirements, estimates, API, storage, failure and a revised tradeoff.

[Reading · Backend Engineering Practicum · From Coding to System Design · L11 · Defend a design under changing constraints](../software-engineering-practicum/bundle.json)

**89. Mock A • implementation** · Python — Adjacent seats

Add all-or-nothing group reservations to your capstone. Give yourself one hour before consulting previous code examples. Force the last seat to conflict. Verify zero partial bookings and explain transaction scope.

[Reading · Comprehensive Low-Level System Design Patterns · L37 · Unit of Work: Coordinating Transactional Writes](../comprehensive-low-level-system-design-patterns/bundle.json)

**90. Mock A • debrief** · Python — Edit distance

Deliver a ten-minute project walkthrough. Have someone challenge the weakest design choice, or record and critique yourself. Score all five dimensions. Choose one failure to repair and record a new test.

[Reading · Backend Engineering Practicum · From Coding to System Design · L12 · Run a mock loop and repair one weakness](../software-engineering-practicum/bundle.json)

**91. Mock B • coding** · Python — Minimum coins

Use a different unseen problem family. Explain the baseline before optimizing. Keep hints and generated code closed. Finish within 40 minutes, test boundaries and explain how a changed constraint affects cost.

[Reading · Coding Algorithms for Technical Interview Mastery · L27 · DP State Design — The Hardest Step](../coding-algorithms-technical-interviews/bundle.json)

**92. Mock B • design** · Python — Reminders

Design a scheduling service for reminders across time zones. Add traffic spikes and worker failures after 20 minutes. In 45 minutes defend the time model, duplicate handling, rate controls and alert thresholds.

[Reading · Architectural Styles for Software Systems · L17 · Monitoring, Alerting and Observability](../architectural-styles-for-software-systems/bundle.json)

**93. Mock B • implementation** · Python — Waitlist

Extend the capstone with an expiring waitlist offer, including a cancellation event. Start with a failing test. Race acceptance against expiry, verify one outcome and demonstrate recovery after a lost response.

[Reading · Enterprise Application Architecture Patterns Under Pressure · L27 · From Naive Design to Coherent Pattern Stack](../enterprise-application-architecture-patterns-under-pressure/bundle.json)

**94. Final defense** · Python — Critical path

Run from a fresh checkout with synthetic data. Show a sale, contention, worker restart and one rollback. Present your decision record and one ownership story. Compare both mock records. For any score below independent, schedule another unfamiliar task and leave the gate open.

[Reading · Architectural Styles for Software Systems · L14 · Decision Records and Fitness Functions](../architectural-styles-for-software-systems/bundle.json)
