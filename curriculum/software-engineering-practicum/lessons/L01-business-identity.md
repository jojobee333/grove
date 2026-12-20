# Define the contract before optimizing

M01 · Weeks 1–2 · 15 minutes of reading within six hours of practice · C2 and C1

## Why this matters

A green test can hide a misunderstanding about which seats overlap. Show three results in sequence — true, false, true — and a passing Maven test run.

## Prior knowledge check

Use synthetic data throughout. Start with the six-question pretest. Record a reason for each choice before submitting. Treat correct guesses as topics to review.

What makes two reservations compete? Write your prediction and one example that would prove it wrong.

## Core idea

A confirmed booking owns one seat for one show. The same seat label can occur at another show. Why does a set of seat labels fail? It cannot distinguish the same label at two performances. ([S002](https://google.github.io/eng-practices/review/reviewer/looking-for.html), [S005](https://spring.io/guides/gs/testing-web))

## Worked example

Write down the business key first. For (show 7, seat B4), Alice succeeds and Bob loses. Bob can still book B4 at show 8. A set of seat labels rejects this third request. A set of pairs remembers exactly the information the decision needs. In Java, a record supplies value equality for that pair.

```java
record Slot(long show, String seat) {}
class Ledger {
    private final java.util.Set<Slot> occupied = new java.util.HashSet<>();
    boolean reserve(Slot slot) { return occupied.add(slot); }
}
```

Keep this version single-threaded. It deliberately forgets bookings on restart.

### First red test

Put this class in the generated test package, with the same package declaration as Ledger. Make reserve return true temporarily. The second assertion should fail. Restore the set implementation and rerun the test.

```java
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class LedgerTest {
    @Test void seatIdentityIncludesTheShow() {
        Ledger sales = new Ledger();
        assertTrue(sales.reserve(new Slot(7, "B4")));
        assertFalse(sales.reserve(new Slot(7, "B4")));
        assertTrue(sales.reserve(new Slot(8, "B4")));
    }
}
```

### A second problem in Python

Open **CC01** under Code challenges. Implement **pair(data)**. Input is a tuple (nums, target). Return indices [i,j] with i < j whose integers sum to target. Prefer the smallest j, then smallest i. Return [] if absent.

```python
def pair(data):
    """Input is a tuple (nums, target). Return indices [i,j] with i < j whose integers sum to target. Prefer the smallest j, then smallest i. Return [] if absent."""
    pass

# Two examples to check in a local Python file
assert pair(([3, 3], 6)) == [0, 1]
assert pair(([3], 6)) == []
```

**First pass.** Try all earlier partners for each j. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** Trace [4, 4, 1] with target 8. At the first 4 the map is empty. At the second 4 you can return [0, 1]. Now change the target to 5. Overwriting the first 4 would return [1, 2], violating the tie rule.

**Optimization.** Keep the earliest index per value. Look up the complement before insertion to avoid reusing an index. Expected O(n) time and O(n) space. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 1 · Establish the baseline

1. **Python, 60 minutes.** Read the example, write a baseline and run the visible tests. Add a third case designed to catch your first mistake. Explain the result without looking at the editor.
2. **Java project, 60 minutes.** Take the diagnostic. At [Spring Initializr](https://start.spring.io/) generate Maven, Java 17, Spring Boot, Spring Web. Unzip and run ./mvnw test (Windows PowerShell uses .\mvnw.cmd test). In the generated package, write a JUnit test calling reserve twice on equal but separately constructed slots. Start with a stub returning true. See the second assertion fail.
3. **Review, 60 minutes.** Why does a set of seat labels fail? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 2 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. Change the requirement to return the latest valid first index for the earliest second index. Which map update changes?
2. **Project, 60 minutes.** Implement Ledger. Add the other-show test, then change the key to seat alone and watch the test fail. Restore the pair. Record which test caught each mistake.
3. **Evidence, 60 minutes.** Show three results in sequence — true, false, true — and a passing Maven test run. Save your results for the next lesson. Spend the remaining time on a cold retry or a brief review recording.

## Common mistakes

Testing the very same object twice can hide reference equality bugs. In the Python exercise, check your reasoning against this question as well. Why check a complement before inserting a number?

## Retrieval practice

Close the code and answer aloud. Two theaters share local show numbers. Which part of the design changes? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** Include theater in the key or give each performance a globally unique ID. Add a test that reuses both local fields.

## Summary & links

- **Service.** They reference the same seat at the same performance.
- **Algorithm.** A value equal to half the target would match its own index.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S002](https://google.github.io/eng-practices/review/reviewer/looking-for.html), [S005](https://spring.io/guides/gs/testing-web) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A001 and A002.
