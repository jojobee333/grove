# Run a mock loop and repair one weakness

M06 · Weeks 23–24 · 15 minutes of reading within six hours of practice · C6 and C1

## Why this matters

An unfamiliar requirement tests whether you can transfer the reasoning to a different system. Save a timed attempt, design sketch, two truthful stories, review comments and a before/after score for the retry.

## Prior knowledge check

Before opening the prior solution, reconstruct depth(tree) on paper. Name the condition that made it correct. Revisit this check from the last block. Show a rejected partial purchase, a cache outage fallback with a load bound and one measurable trigger for revisiting the design.

What should an ownership story distinguish? Write your prediction and one example that would prove it wrong.

## Core idea

Separate what you personally changed, what you measured and what remains uncertain. A repeat with a new constraint tests transfer. What makes a review comment actionable? Point to a failing input, explain its consequence and request a test or correction. ([S001](https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep), [S002](https://google.github.io/eng-practices/review/reviewer/looking-for.html), [S012](https://careers.microsoft.com/v2/global/en/hiring-tips/technical-interviewing))

## Worked example

Compare “I improved performance” with this rehearsal using fictional data. “During a local burst I saw p95 rise to 800 ms. I traced checkout waits, moved a delay out of the transaction and repeated the same workload. The next run measured 210 ms. My sample was small, so I would repeat with realistic traffic before forecasting production impact.” The second version gives an interviewer a decision to challenge. Replace every number with your own evidence.

For code review, imagine a patch that marks an event sent before delivery. Ask what survives a crash between those lines. Request a failing restart test and explain the customer consequence.

### A second problem in Python

Open **CC12** under Code challenges. Implement **ways(n)**. Count ordered sequences of steps of size 1 or 2 that sum to n (0 to 70). The empty sequence counts once.

```python
def ways(n):
    """Count ordered sequences of steps of size 1 or 2 that sum to n (0 to 70). The empty sequence counts once."""
    pass

# Two examples to check in a local Python file
assert ways(0) == 1
assert ways(3) == 3
```

**First pass.** Branch on the last step and recurse. Draw repeated subproblems for n = 5. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** At total 4 the final step is either one or two. The first group extends the three ways to reach 3. The second extends the two ways to reach 2. That yields five sequences. No sequence belongs to both groups because its final step is unique.

**Optimization.** Sequences end in either 1 or 2. Add counts for the two preceding totals. Keep two counters for O(n) additions and constant counter count. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 23 · Establish the baseline

1. **Python, 60 minutes.** Before reading the trace, take 45 minutes to solve CC12 without hints. Spend 15 minutes scoring correctness, test quality and clarity.
2. **Java project, 60 minutes.** Design a library lending service with unique copies, renewals and overdue reminders.
3. **Review, 60 minutes.** What makes a review comment actionable? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 24 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. Allow steps of size one and three. Identify a new base case and explain which earlier totals contribute.
2. **Project, 60 minutes.** Record two short ownership stories from real work or clearly labeled practice. Include a disagreement and a mistake. Review the service as a teammate and write one blocking comment and one optional improvement. Repeat your weakest exercise cold with a new input.
3. **Evidence, 60 minutes.** Save a timed attempt, design sketch, two truthful stories, review comments and a before/after score for the retry. Take M06 and the final quiz. Use Reflections to score your written answers and design defense.

## Common mistakes

Memorizing the happy path leaves you unable to explain why a rejected alternative failed. In the Python exercise, check your reasoning against this question as well. Why is there one way to reach a total of zero?

## Retrieval practice

Close the code and answer aloud. What if your measured result got worse? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** Report the regression, the control and the rollback decision. Explain which assumption the result challenged.

## Summary & links

- **Service.** Separate personal actions, measured outcomes and remaining uncertainty.
- **Algorithm.** The empty sequence supplies the base case for extending a valid path.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S001](https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep), [S002](https://google.github.io/eng-practices/review/reviewer/looking-for.html), [S012](https://careers.microsoft.com/v2/global/en/hiring-tips/technical-interviewing) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A023 and A024.
