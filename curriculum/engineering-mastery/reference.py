"""Small-input reference answers, including deliberate brute force examples.
Run python -B reference.py to verify the 300 course cases. Try solving first.
The ordering and permutation oracles are intentionally limited to small examples.
"""
from pathlib import Path
import json
import ast
from itertools import accumulate, chain, combinations, groupby, permutations, zip_longest
from decimal import Decimal
from collections import Counter
import re

def spans(x):
    return (x[i:j] for i in range(len(x)) for j in range(i + 1, len(x) + 1))

def cycle(x):
    s = set()
    i = 0
    while i != -1 and i not in s:
        s.add(i)
        i = x[i]
    return i

def undo(x):
    s = ''
    for c in x:
        s = s[:-1] if c == '#' else s + c
    return s

def inorder(t):
    return inorder(t[1]) + [t[0]] + inorder(t[2]) if t else []

def bfs(g, a, b):
    q = [(a, 0)]
    seen = {a}
    for v, d in q:
        if v == b:
            return d
        for w in g[v]:
            if w not in seen:
                q.append((w, d + 1))
                seen.add(w)
    return -1

def islands(rows):
    land = {(i, j) for i, row in enumerate(rows) for j, c in enumerate(row) if c == '1'}
    n = 0
    while land:
        n += 1
        q = [land.pop()]
        for i, j in q:
            for z in [(i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)]:
                if z in land:
                    land.remove(z)
                    q.append(z)
    return n

def stairs(n):
    return int(n == 0) if n <= 0 else stairs(n - 1) + stairs(n - 3)

def rob(a):
    return max(rob(a[1:]), a[0] + rob(a[2:])) if a else 0

def depth(t):
    return 1 + max(map(depth, t[1:])) if t else 0

def lru(a, k):
    q = []
    n = 0
    for v in a:
        if v in q:
            q.remove(v)
        else:
            n += 1
        q = (q + [v])[-k:]
    return n

def suffix(a):
    r = []
    for z in zip(*(s.split('.')[::-1] for s in a)):
        if len(set(z)) > 1:
            break
        r.insert(0, z[0])
    return '.'.join(r)

def groups(a):
    d = {}
    for v in a:
        d.setdefault(tuple(sorted(v)), []).append(v)
    return list(d.values())

def balanced(s):
    for i in range(len(s)):
        s = s.replace('()', '').replace('[]', '').replace('{}', '')
    return not s

def cover(a):
    p = float('-inf')
    n = 0
    for l, h in sorted(a, key=lambda t: t[1]):
        if l > p:
            p = h
            n += 1
    return n

def net(a):
    d = Counter()
    for i, j, v in a:
        d[i] -= v
        d[j] += v
    return [[i, d[i]] for i in sorted(d)]

def ranges(a):
    d = []
    for v in a:
        if d and d[-1][1] == v - 1:
            d[-1][1] = v
        else:
            d.append([v, v])
    return d

def alias(n):
    return (alias(n // 36) if n >= 36 else '') + '0123456789abcdefghijklmnopqrstuvwxyz'[n % 36]

def queue(a, c):
    r = [0]
    for n in a:
        r.append(max(0, r[-1] + n - c))
    return r[1:]

def components(n, e):
    s = list(range(n))
    for i, j in e:
        s = [s[i] if a == s[j] else a for a in s]
    return len(set(s))

def retry(v, c, b):
    n = 0
    v = min(v, c)
    while b >= v:
        n += 1
        b -= v
        v = min(v * 2, c)
    return n

def reject(a, c, k):
    r = t = 0
    for v in a:
        r = max(0, r + v - c)
        t += max(0, r - k)
        r = min(k, r)
    return t

def route(n, edges, a, b):
    d = [float('inf')] * n
    d[a] = 0
    for _ in range(n):
        for i, j, c in edges:
            d[j] = min(d[j], d[i] + c)
    return -1 if d[b] == float('inf') else d[b]

def rounds(n, e):
    s = set(range(n))
    k = 0
    while s:
        ready = s - {j for i, j in e if i in s}
        if not ready:
            return -1
        s -= ready
        k += 1
    return k

def merge(a):
    r = []
    for l, h in sorted(a):
        if r and r[-1][1] >= l:
            r[-1][1] = max(r[-1][1], h)
        else:
            r.append([l, h])
    return r

def edit(a, b):
    if not a or not b:
        return len(a) + len(b)
    if a[0] == b[0]:
        return edit(a[1:], b[1:])
    return 1 + min(edit(a[1:], b), edit(a, b[1:]), edit(a[1:], b[1:]))

def coins(a, n):
    dp = [0]
    for i in range(1, n + 1):
        dp.append(min([dp[i - v] + 1 for v in a if i >= v] + [n + 1]))
    return -1 if dp[n] > n else dp[n]

def critical(a, e):

    def end(j):
        return a[j] + max([end(v) for v, w in e if w == j] + [0])
    return max(map(end, range(len(a))), default=0)

def consecutive(a):
    k = 0
    for v in a:
        n = 0
        while v + n in a:
            n += 1
        k = max(k, n)
    return k

def paths(a):

    def go(i, j):
        if min(i, j) < 0 or a[i][j]:
            return 0
        return 1 if i == j == 0 else go(i - 1, j) + go(i, j - 1)
    return go(len(a) - 1, len(a[0]) - 1)

def lis(a):
    return max((k for k in range(len(a) + 1) for p in combinations(a, k) if sorted(set(p)) == list(p)))

def segment(s, w):
    return not s or any((segment(s[len(v):], w) for v in w if s.startswith(v)))

def solve_001(x):
    """First match"""
    return x[0].index(x[1]) if x[1] in x[0] else -1

def solve_002(x):
    """Runner-up"""
    return sorted(set(x))[-2] if len(set(x)) > 1 else None

def solve_003(x):
    """Growing capacity"""
    return sum((2 ** i for i in range(max(0, x - 1).bit_length())))

def solve_004(x):
    """Shift right"""
    return x[0][-k:] + x[0][:-k] if (k := (x[1] % (len(x[0]) or 1))) else x[0]

def solve_005(x):
    """Parse totals"""
    return sum((int(t) for t in x.split() if t.isascii() and t.isdigit()))

def solve_006(x):
    """Inversion count"""
    return sum((a > b for i, a in enumerate(x) for b in x[i + 1:]))

def solve_007(x):
    """Normalized palindrome"""
    return (s := ''.join((c.lower() for c in x if c.isalnum()))) == s[::-1]

def solve_008(x):
    """Cycle entry"""
    return cycle(x)

def solve_009(x):
    """Undo buffer"""
    return undo(x)

def solve_010(x):
    """First unique"""
    return next((i for i, c in enumerate(x) if x.count(c) == 1), -1)

def solve_011(x):
    """Two Sum"""
    return next(([i, j] for j in range(len(x[0])) for i in range(j) if x[0][i] + x[0][j] == x[1]), [])

def solve_012(x):
    """Two categories"""
    return max((len(s) for s in spans(x) if len(set(s)) <= 2), default=0)

def solve_013(x):
    """Target slices"""
    return sum((sum(s) == x[1] for s in spans(x[0])))

def solve_014(x):
    """First greater"""
    return sum((i <= x[1] for i in x[0]))

def solve_015(x):
    """Validate search tree"""
    return inorder(x) == sorted(set(inorder(x)))

def solve_016(x):
    """Frequent values"""
    return sorted(set(x[0]), key=lambda n: (-x[0].count(n), n))[:x[1]]

def solve_017(x):
    """Route length"""
    return bfs(*x)

def solve_018(x):
    """Island count"""
    return islands(x)

def solve_019(x):
    """Build order"""
    return any((all((p.index(a) < p.index(b) for a, b in x[1])) for p in permutations(range(x[0]))))

def solve_020(x):
    """Subset target"""
    return sum((sum(c) == x[1] for k in range(len(x[0]) + 1) for c in combinations(x[0], k)))

def solve_021(x):
    """Staircase"""
    return stairs(x)

def solve_022(x):
    """Shift planner"""
    return rob(x)

def solve_023(x):
    """Exit codes"""
    return next((v for v in x if v), 0)

def solve_024(x):
    """Concurrency"""
    return max((sum((a <= t < b for a, b in x)) for t, _ in x), default=0)

def solve_025(x):
    """Tree depth"""
    return depth(x)

def solve_026(x):
    """Page faults"""
    return lru(*x)

def solve_027(x):
    """Domain suffix"""
    return suffix(x)

def solve_028(x):
    """Reassemble frames"""
    return ''.join(x).split(chr(10))[:-1]

def solve_029(x):
    """Status histogram"""
    return [sum((v // 100 == i for v in x)) for i in (2, 4, 5)]

def solve_030(x):
    """First timeout"""
    return next((i for i, n in enumerate(accumulate(x[0])) if n > x[1]), -1)

def solve_031(x):
    """Overdraft"""
    return -min([0, *accumulate(x)])

def solve_032(x):
    """Refund pairs"""
    return sum((a + b == 0 for a, b in combinations(x, 2)))

def solve_033(x):
    """Receipt order"""
    return list(dict.fromkeys(x))

def solve_034(x):
    """Daily peaks"""
    return [max(x[0][i:i + x[1]]) for i in range(len(x[0]) - x[1] + 1)]

def solve_035(x):
    """Stable grouping"""
    return groups(x)

def solve_036(x):
    """Merge ledgers"""
    return sorted(x[0] + x[1])

def solve_037(x):
    """Missing entry"""
    return sum(range(len(x) + 1)) - sum(x)

def solve_038(x):
    """Minimal failing prefix"""
    return x.count(0)

def solve_039(x):
    """Free spot"""
    return next((v for v in range(1, x[0] + 1) if v not in x[1]), -1)

def solve_040(x):
    """Billing intervals"""
    return (x[0] + x[1] - 1) // x[1] * x[2]

def solve_041(x):
    """Ticket transitions"""
    return x == 'IPX' * (len(x) // 3)

def solve_042(x):
    """Decimal parser"""
    return int(Decimal(x) * 100) if re.fullmatch('[0-9]+(?:[.][0-9]{1,2})?', x) else -1

def solve_043(x):
    """Repeated events"""
    return [v for i, v in enumerate(x) if x[:i].count(v) == 1]

def solve_044(x):
    """Lookup range"""
    return [x[0].index(x[1]), len(x[0]) - 1 - x[0][::-1].index(x[1])] if x[1] in x[0] else [-1, -1]

def solve_045(x):
    """Compress runs"""
    return [[k, len(list(g))] for k, g in groupby(x)]

def solve_046(x):
    """Parking allocation"""
    return cover(x)

def solve_047(x):
    """Orphan keys"""
    return sorted(set(x[1]) - set(x[0]))

def solve_048(x):
    """Balanced transfers"""
    return net(x)

def solve_049(x):
    """Join size"""
    return sum((a == b for a in x[0] for b in x[1]))

def solve_050(x):
    """Running ranks"""
    return [sorted(set(x), reverse=True).index(v) + 1 for v in x]

def solve_051(x):
    """Range counts"""
    return sum((x[1] <= v <= x[2] for v in x[0]))

def solve_052(x):
    """Conflicting keys"""
    return next((i for i, (k, v) in enumerate(x) if any((a == k and b != v for a, b in x[:i]))), -1)

def solve_053(x):
    """Mutual waits"""
    return sum((a < b and (b, a) in set(map(tuple, x)) for a, b in set(map(tuple, x))))

def solve_054(x):
    """Backfill ranges"""
    return ranges(x)

def solve_055(x):
    """Seat claims"""
    return [v not in x[:i] for i, v in enumerate(x)]

def solve_056(x):
    """Hold expiry"""
    return [i for i, v in enumerate(x[0]) if v > x[1]]

def solve_057(x):
    """Nested input"""
    return balanced(x)

def solve_058(x):
    """Newest history"""
    return sorted([b for a, b in x[0] if a == x[1]], reverse=True)[:x[2]]

def solve_059(x):
    """Collision length"""
    return max((len(s) for s in spans(x) if len(set(s)) == len(s)), default=0)

def solve_060(x):
    """Replay distance"""
    return min((j - i for i, j in combinations(range(len(x)), 2) if x[i] == x[j]), default=-1)

def solve_061(x):
    """Alias encoding"""
    return alias(x)

def solve_062(x):
    """First unclaimed alias"""
    return next((n for n in range(len(x) + 1) if n not in x))

def solve_063(x):
    """Queue depth"""
    return queue(*x)

def solve_064(x):
    """Components"""
    return components(*x)

def solve_065(x):
    """Pending work"""
    return [v for v in x[0] if v not in x[1]]

def solve_066(x):
    """Delivery streak"""
    return max((len(s) for s in spans(x) if s.count(0) <= 1), default=0)

def solve_067(x):
    """Retry budget"""
    return retry(*x)

def solve_068(x):
    """Replica lag"""
    return max((b - a for a, b in zip(*x)))

def solve_069(x):
    """Hot key"""
    return next((v for v in x if x.count(v) * 2 > len(x)), None)

def solve_070(x):
    """Compensation order"""
    return [v for v in x[::-1] if v > 0 and -v not in x]

def solve_071(x):
    """Available jobs"""
    return [i for t, p, i in sorted(x[0], key=lambda z: (-z[1], z[2])) if t <= x[1]]

def solve_072(x):
    """Stale token"""
    return [i for i, v in enumerate(x) if i and v < max(x[:i])]

def solve_073(x):
    """Rejected work"""
    return reject(*x)

def solve_074(x):
    """Cheapest route"""
    return route(*x)

def solve_075(x):
    """Layer sizes"""
    return len(set(chain.from_iterable(x)))

def solve_076(x):
    """Zone outage"""
    return sum(x) - max(x)

def solve_077(x):
    """Shared permissions"""
    return sorted(set.intersection(*map(set, x)))

def solve_078(x):
    """Owned records"""
    return sorted({i for o, i in x[0] if o == x[1]})

def solve_079(x):
    """Failure allowance"""
    return x[0] * (100 - x[1]) // 100

def solve_080(x):
    """Tail latency"""
    return sorted(x)[(95 * len(x) + 99) // 100 - 1]

def solve_081(x):
    """Pipeline stages"""
    return rounds(*x)

def solve_082(x):
    """Restore diff"""
    return sorted(set(x[0]) ^ set(x[1]))

def solve_083(x):
    """Scope estimate"""
    return sum((t <= x[1] for t in accumulate(sorted(x[0]))))

def solve_084(x):
    """Patch comparison"""
    return next((i for i, (a, b) in enumerate(zip_longest(*x)) if a != b), -1)

def solve_085(x):
    """Review queue"""
    return [i for i, (a, b) in enumerate(zip(*x)) if a == b]

def solve_086(x):
    """Timeline merge"""
    return merge(x)

def solve_087(x):
    """Shortest target"""
    return min((len(s) for s in spans(x[0]) if sum(s) >= x[1]), default=0)

def solve_088(x):
    """Loan extensions"""
    return max(0, sum((t < x[1] for t in x[0])) - x[2])

def solve_089(x):
    """Adjacent seats"""
    return x[0].find('0' * x[1])

def solve_090(x):
    """Edit distance"""
    return edit(*x)

def solve_091(x):
    """Minimum coins"""
    return coins(*x)

def solve_092(x):
    """Reminders"""
    return (x[0] - x[1]) % 1440

def solve_093(x):
    """Waitlist"""
    return next((i for i, t in x[0] if t > x[1] and i not in x[2]), -1)

def solve_094(x):
    """Critical path"""
    return critical(*x)

def solve_095(x):
    """Longest consecutive"""
    return consecutive(x)

def solve_096(x):
    """Minimum cover"""
    return min((len(s) for s in spans(x[0]) if not Counter(x[1]) - Counter(s)), default=0)

def solve_097(x):
    """Rainwater"""
    return sum((min(max(x[:i + 1]), max(x[i:])) - v for i, v in enumerate(x)))

def solve_098(x):
    """Paths with obstacles"""
    return paths(x)

def solve_099(x):
    """Longest increasing"""
    return lis(x)

def solve_100(x):
    """Word segmentation"""
    return segment(*x)
if __name__ == '__main__':
    bank = json.loads(Path(__file__).with_name('program.json').read_text(encoding='utf-8'))['problems']
    assert len(bank) == 100
    for i, task in enumerate(bank, 1):
        assert len(task['tests']) == 3
        for case in task['tests']:
            result = globals()[f'solve_{i:03d}'](ast.literal_eval(case['input']))
            assert str(result) == case['expected_output'], (i, case, result)
    print('All 300 example outputs match.')
