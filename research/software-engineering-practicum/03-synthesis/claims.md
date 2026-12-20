# Teaching claims

These are applications to an invented reservation system and original coding tasks. Source IDs identify background reading. The examples, constraints and numeric values are instructional choices.

A001 · A confirmed booking owns one seat for one show. The same seat label can occur at another show. (S002, S005)

A002 · Keep the earliest index per value. Look up the complement before insertion to avoid reusing an index. Expected O(n) time and O(n) space. (S011)

A003 · A hold is active while now is strictly before expiresAt. A confirmed booking has no automatic expiry. (S002, S005)

A004 · At the first mismatch, only deleting one of the two ends can fix that pair. Check both remaining ranges with pointers. O(n) time, O(1) extra space. (S011)

A005 · Transport validation and the business decision can fail independently. Translate each failure into an explicit response. (S005, S006)

A006 · Push expected closers. Pop only for a matching closer and require an empty stack at the end. O(n) time and space. (S011)

A007 · A unique key protects a business rule. An index for a different read pattern must earn its write cost. (S006, S007)

A008 · Maintain a half-open range. Keep equality on the high side so duplicates lead to the first qualifying position. O(log n) time and O(1) space. (S011)

A009 · Two successful availability reads do not reserve anything. The database must arbitrate conflicting writes. (S006)

A010 · Sort change events with departures before arrivals at a tie. A running sum counts active intervals. O(n log n) time and O(n) space. (S011)

A011 · A logical operation keeps one key across attempts. Bind that key to the caller and the original request. (S004, S006)

A012 · Remember the latest position per key. If the nearest previous match is too far away then older ones cannot qualify. Expected O(n) time and O(n) space. (S011)

A013 · Throughput measures completed work per unit time. In a stable system, average work in flight equals throughput times mean time in the system. (S009)

A014 · As the right edge grows, discard arrivals at least width behind it. Each index leaves at most once. O(n) time and O(1) extra space. (S011)

A015 · A booking and its pending notification can commit together. Delivery to a separate process can still happen more than once. (S008, S004)

A016 · Breadth-first search visits vertices in distance order. Mark each vertex when queued so cycles terminate. O(V+E) time and O(V) extra space. (S011)

A017 · Measure user-visible delay, volume, errors and resource pressure over the same time window before assigning a cause. (S003, S009)

A018 · Keep the largest k values in a min-heap. Its root is the smallest retained value. O(n log(k+1)) time, O(k) space. Useful when k is small. (S011)

A019 · An older binary may still serve requests during rollout or after rollback. Test it against the expanded schema. (S010, S002)

A020 · Count incoming edges. Remove ready nodes and decrement their successors. Fewer than n processed means a cycle. O(n+E) time and space. (S011)

A021 · State the consistency requirement per operation. A stale browsing result can be acceptable while a second successful sale is forbidden. (S009, S012)

A022 · Return zero for empty and one plus the greater child depth otherwise. O(n) time, O(height) stack space. Consider an explicit stack for deep inputs. (S011)

A023 · Separate what you personally changed, what you measured and what remains uncertain. A repeat with a new constraint tests transfer. (S001, S002, S012)

A024 · Sequences end in either 1 or 2. Add counts for the two preceding totals. Keep two counters for O(n) additions and constant counter count. (S011)
