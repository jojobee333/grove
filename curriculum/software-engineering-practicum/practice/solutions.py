"""Reference implementations. Attempt the exercises before reading this file."""

def pair(data):
    nums, target = data
    seen = {}
    for j, x in enumerate(nums):
        if target-x in seen:
            return [seen[target-x], j]
        seen.setdefault(x, j)
    return []


def almost(s):
    def check(i, j):
        while i < j:
            if s[i] != s[j]:
                return False
            i, j = i+1, j-1
        return True
    i, j = 0, len(s)-1
    while i < j:
        if s[i] != s[j]:
            return check(i+1, j) or check(i, j-1)
        i, j = i+1, j-1
    return True


def balanced(s):
    st = []
    for x in s:
        if x in '([':
            st.append(')' if x == '(' else ']')
        elif not st or st.pop() != x:
            return False
    return not st


def first_at_least(data):
    ids, key = data
    lo, hi = 0, len(ids)
    while lo < hi:
        mid = (lo+hi)//2
        if ids[mid] < key:
            lo = mid+1
        else:
            hi = mid
    return lo


def rooms(intervals):
    events = []
    for a,b in intervals:
        events.extend([(a,1),(b,-1)])
    cur = peak = 0
    for _,delta in sorted(events):
        cur += delta
        peak = max(peak,cur)
    return peak


def repeat(data):
    keys, k = data
    last = {}
    for i,x in enumerate(keys):
        if x in last and i-last[x] <= k:
            return True
        last[x] = i
    return False


def peak(data):
    times, width = data
    left = best = 0
    for right,x in enumerate(times):
        while x-times[left] >= width:
            left += 1
        best = max(best,right-left+1)
    return best


def hops(data):
    graph, start, goal = data
    from collections import deque
    q = deque([(start,0)])
    seen = {start}
    while q:
        x,distance = q.popleft()
        if x == goal:
            return distance
        for y in graph[x]:
            if y not in seen:
                q.append((y,distance+1))
                seen.add(y)
    return -1


def kth(data):
    values, k = data
    import heapq
    heap = []
    for x in values:
        heapq.heappush(heap,x)
        if len(heap)>k:
            heapq.heappop(heap)
    return heap[0]


def possible(data):
    n, edges = data
    adj = [[] for _ in range(n)]
    deg = [0]*n
    for a,b in edges:
        adj[a].append(b)
        deg[b] += 1
    ready = [i for i in range(n) if not deg[i]]
    count = 0
    while ready:
        i = ready.pop()
        count += 1
        for j in adj[i]:
            deg[j] -= 1
            if not deg[j]:
                ready.append(j)
    return count == n


def depth(tree):
    if not tree:
        return 0
    return 1+max(depth(tree[1]),depth(tree[2]))


def ways(n):
    a,b = 1,1
    for _ in range(n):
        a,b = b,a+b
    return a
