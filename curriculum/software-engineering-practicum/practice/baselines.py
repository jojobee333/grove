"""Simple oracles for small inputs. Never run factorial or exponential searches on large inputs."""
from itertools import permutations


def pair(data):
    nums, target = data
    for j in range(len(nums)):
        for i in range(j):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []


def almost(s):
    if s == s[::-1]:
        return True
    for i in range(len(s)):
        candidate = s[:i] + s[i + 1:]
        if candidate == candidate[::-1]:
            return True
    return False


def balanced(s):
    while '()' in s or '[]' in s:
        s = s.replace('()', '').replace('[]', '')
    return not s


def first_at_least(data):
    ids, key = data
    for i, x in enumerate(ids):
        if x >= key:
            return i
    return len(ids)


def rooms(intervals):
    return max((sum(a <= t < b for a, b in intervals)
                for t, _ in intervals), default=0)


def repeat(data):
    keys, k = data
    return any(keys[i] == keys[j] for j in range(len(keys))
               for i in range(max(0, j - k), j))


def peak(data):
    times, width = data
    return max((sum(t <= x < t + width for x in times)
                for t in times), default=0)


def hops(data):
    graph, start, goal = data

    def visit(path):
        if path[-1] == goal:
            yield len(path) - 1
        else:
            for node in graph[path[-1]]:
                if node not in path:
                    yield from visit(path + [node])

    return min(visit([start]), default=-1)


def kth(data):
    values, k = data
    return sorted(values, reverse=True)[k - 1]


def possible(data):
    n, edges = data
    return any(all(order.index(a) < order.index(b) for a, b in edges)
               for order in permutations(range(n)))


def depth(tree):
    def paths(node, prefix):
        if not node:
            return
        here = prefix + [node[0]]
        if not node[1] and not node[2]:
            yield here
        yield from paths(node[1], here)
        yield from paths(node[2], here)

    return max(map(len, paths(tree, [])), default=0)


def ways(n):
    if n < 2:
        return 1
    return ways(n - 1) + ways(n - 2)
