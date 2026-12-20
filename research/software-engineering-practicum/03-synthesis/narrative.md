# What a working developer should demonstrate

A backend candidate should be able to implement a solution, explain the design and show what happens when a request fails. Coding and design recur in both hiring guides (C1, S001, S012). A timed Python exercise can reveal how the candidate chooses a representation, handles edge cases and reasons about cost (C1, S011). A longer Java change gives a reviewer time to examine decisions that a short interview leaves open (C6, S002).

Start with a single rule. Two buyers cannot purchase the same seat at the same performance. A test that only rejects the second purchase would also pass if the service permanently blocked that seat at every show. Accepting the same seat at another performance exposes this error (C2, S002, S005). Next, let two database sessions read availability before either writes. Inspect the committed rows and compare them with both responses. That experiment tests a different property from the controller’s response mapping (C3, S006).

Now imagine the sale commits but the buyer never sees the reply. The client needs a way to recover the original result. A notification worker can still crash after delivery and send the message again. These failures occur at separate boundaries, so test both using separate identities for a purchase request and a notification (C4, S004, S008).

Timing and durability create another tension. A candidate can explain a solution quickly yet still need time to test a release against an older client. Keep the timed exercise and the service review separate. Measure a healthy run, inject one fault and repeat after recovery. Record what changed, which observation would weaken the diagnosis and whether an older version still works (C5, S003, S009, S010).

The practical goal is to solve a changed coding problem independently and defend a service change with a failing example, a measured outcome and a rollback decision (C1, C5, C6, S001, S002, S003, S012). This supports a review of engineering judgment. Neither hiring guide establishes a universal passing score or guarantees a hiring result (C1, S001, S012).
