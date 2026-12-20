# Trace a request through Spring MVC

M02 · Weeks 5–6 · 15 minutes of reading within six hours of practice · C2 and C1

## Why this matters

HTTP responses and durable records must tell the same story. Save a repeatable 400, 201, 409 sequence for a fresh seat and a diagram showing the write boundary.

## Prior knowledge check

Before opening the prior solution, reconstruct almost(s) on paper. Name the condition that made it correct. Revisit this check from the last block. Run all cases without sleeping. Demonstrate that a confirmed seat stays occupied after the original hold expires.

Which check should run before recording a booking with a blank label? Write your prediction and one example that would prove it wrong.

## Core idea

Transport validation and the business decision can fail independently. Translate each failure into an explicit response. What distinguishes a malformed request from a resale in this API? Malformed input returns 400. A valid request for an occupied seat returns 409. ([S005](https://spring.io/guides/gs/testing-web), [S006](https://www.postgresql.org/docs/current/transaction-iso.html))

## Worked example

A client resolves a host, connects, then sends a request. On a reused connection some steps are skipped. Spring binds JSON to a record. The controller validates it and calls the service. A successful write returns 201 in our contract. A second purchase of an occupied seat returns 409. An empty label returns 400 before any write.

```http
POST /bookings HTTP/1.1
Content-Type: application/json

{"show":7,"seat":"B4"}
```

A dropped connection after the service returns leaves the client uncertain. Track that gap for the retry lab.

### A second problem in Python

Open **CC03** under Code challenges. Implement **balanced(s)**. Return whether a string of () and [] is properly nested. Empty is valid.

```python
def balanced(s):
    """Return whether a string of () and [] is properly nested. Empty is valid."""
    pass

# Two examples to check in a local Python file
assert balanced('([])') == True
assert balanced('([)]') == False
```

**First pass.** Repeatedly remove adjacent matching pairs until stuck. Count how many times you revisit the same information. Save a working version before you optimize it. Pause here for a timed attempt.

**Trace by hand.** Trace ([)]. On the first opener push a closing parenthesis. On the second push a closing square bracket. The next token is a closing parenthesis, while the top asks for a square bracket. Reject immediately even though every opener has a corresponding closer somewhere.

**Optimization.** Push expected closers. Pop only for a matching closer and require an empty stack at the end. O(n) time and space. ([S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/))

## Try it

### Week 5 · Establish the baseline

1. **Python, 60 minutes.** Read the example, write a baseline and run the visible tests. Add a third case designed to catch your first mistake. Explain the result without looking at the editor.
2. **Java project, 60 minutes.** Create a @RestController with a @PostMapping and @RequestBody record. Reject missing or nonpositive show numbers and blank labels. Trim labels and keep case significant. Use the ledger behind a service. Run ./mvnw spring-boot:run locally. For this single-process prototype use a synchronized reserve method on the one shared ledger so concurrent controller calls do not corrupt the set.
3. **Review, 60 minutes.** What distinguishes a malformed request from a resale in this API? Show the behavior in your implementation. Capture the smallest case that challenges your prediction.

### Week 6 · Change one constraint

1. **Python, 60 minutes.** Rebuild the improved solution from memory. Submit all tests. Add curly braces and decide whether a non-bracket character is ignored or rejected. State the new contract.
2. **Project, 60 minutes.** Use MockMvc to send invalid JSON, whitespace, a valid request and its duplicate. Check the exact response status and verify invalid requests never reach the service. Trace one request from socket to response in a minute.
3. **Evidence, 60 minutes.** Save a repeatable 400, 201, 409 sequence for a fresh seat and a diagram showing the write boundary. Save your results for the next lesson. Spend the remaining time on a cold retry or a brief review recording.

## Common mistakes

Checking only that an error occurred hides a broken JSON parser returning 400 on every request. In the Python exercise, check your reasoning against this question as well. Why do matching bracket counts miss crossing pairs?

## Retrieval practice

Close the code and answer aloud. A client times out after sending the body. What does it know about the write? Give a concrete input and its expected result before checking the answer.

**Check your reasoning.** It knows no timely reply arrived. The server could have committed, rolled back or never received the request.

## Summary & links

- **Service.** Validate the normalized label before invoking the writer.
- **Algorithm.** The next closing bracket must match the most recent unmatched opener.
- **Next review.** In a week, explain the change using just your failing example. If you need the solution, mark that point for another attempt.

Review the service evidence in [S005](https://spring.io/guides/gs/testing-web), [S006](https://www.postgresql.org/docs/current/transaction-iso.html) and the algorithm background in [S011](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/). The examples apply teaching notes A005 and A006.
