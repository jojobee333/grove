# Separate policy from time and storage

M01 · Weeks 3–4 · 15 minutes of reading within six hours of practice · C2 and C1

## Why this matters

A green test can hide a misunderstanding about which seats overlap. Run all cases without sleeping. Demonstrate that a confirmed seat stays occupied after the original hold expires.

## Prior knowledge check

Before opening the prior solution, reconstruct pair(data) on paper. Name the condition that made it correct. Revisit this check from the last block. Show three results in sequence — true, false, true — and a passing Maven test run.

Which instant ends a half-open hold? Write your prediction and one example that would prove it wrong.

## Core idea

A hold is active while now is strictly before expiresAt. A confirmed booking has no automatic expiry. What makes a clock-dependent test repeatable? Pass the decision time explicitly and use the same instant for every comparison. ([S002](https://google.github.io/eng-practices/review/reviewer/looking-for.html), [S005](https://spring.io/guides/gs/testing-web))

## Worked example

The hold starts at 12:00:00 and lasts 90 seconds. At 12:01:29 it blocks another buyer. At 12:01:30 a replacement is legal. A test that sleeps for 90 seconds confuses scheduling delay with policy. Feed a precise instant to a pure function.

```java
record Hold(String owner, java.time.Instant expiresAt) {
    boolean activeAt(java.time.Instant now) {
        return now.isBefore(expiresAt);
    }
}
```

Keep the clock at the boundary. Read it once per decision so two checks cannot disagree at the cutoff.

### A second problem in Python

Open **CC02** under Code challenges. Implement **almost(s)**. Can this lowercase string become a palindrome by deleting at most one character? Return a boolean.

```python
def almost(s):
    """Can this lowercase string become a palindrome by deleting at most one character? Return a boolean."""
    pass

# Two examples to check in a local Python file
assert almost('abca') == True
assert almost('abc') == False
```

**First pass.** Remove each possible character and compare with the reverse. Include the unchanged case. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** For deeee, removing the first character works. For eeeed, removing the last works. A function that checks only the left deletion passes the first case. Now trace abc. Removing either end still leaves two different letters, so a second deletion would be required.

**Optimization.** At the first mismatch, only deleting one of the two ends can fix that pair. Check both remaining ranges with pointers. O(n) time, O(1) extra space. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 3 · Establish the baseline

1. **Python, 60 minutes.** Read the example, write a baseline and run the visible tests. Add a third case designed to catch your first mistake. Explain the result without looking at the editor.
2. **Java project, 60 minutes.** Sketch FREE → HELD → CONFIRMED and HELD → FREE. Write table tests for one nanosecond before, exactly at and after expiry. Test a different owner attempting to confirm.
3. **Review, 60 minutes.** What makes a clock-dependent test repeatable? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 4 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. If punctuation should be ignored, define what a deletion means before filtering and describe how filtering affects space.
2. **Project, 60 minutes.** Extract a BookingPolicy with explicit owner and time inputs. Keep holds as a separate domain exercise. The API in the next block sells directly. Review a diff that replaces isBefore with !isAfter and leave a comment with a failing input.
3. **Evidence, 60 minutes.** Run all cases without sleeping. Demonstrate that a confirmed seat stays occupied after the original hold expires. Take M01 and answer the written prompts in Reflections. Spend the remaining time on a cold retry or a brief review recording.

## Common mistakes

A second time read can cross the deadline inside one request. In the Python exercise, check your reasoning against this question as well. At a palindrome mismatch, why try both ends?

## Retrieval practice

Close the code and answer aloud. How would you test an extension granted exactly at expiry? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** Fix the clock at the deadline and reject the extension under the active-only rule. Verify the old deadline stays unchanged.

## Summary & links

- **Service.** The deadline itself is the first inactive instant.
- **Algorithm.** Removing an interior character leaves both mismatched ends in place.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S002](https://google.github.io/eng-practices/review/reviewer/looking-for.html), [S005](https://spring.io/guides/gs/testing-web) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A003 and A004.
