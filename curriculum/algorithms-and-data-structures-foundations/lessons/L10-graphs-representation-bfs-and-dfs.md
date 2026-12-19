# Graphs: Representation, BFS and DFS

**Module**: M04 · Trees, Heaps and Graphs · **Type**: core · **Estimated time**: 30 min
**Outcomes**: O5 · **Atoms**: A070, A071, A072, A073, A074, A075, A076, A077

## Why this matters
Maps, networks, dependencies and grids are all graphs. Choosing a representation and a traversal decides whether a graph problem runs in linear time or not at all. It supports outcome O5.

## Prior knowledge check
1. Which container gives O(1) at both ends for a queue?
2. What does a visited marker prevent in a structure that may contain cycles?

<details><summary>Answers</summary>

1. `collections.deque` (A034).
2. Visiting the same vertex repeatedly, possibly forever.
</details>

## Core idea
An adjacency-list graph keeps, for each vertex, a list of the vertices connected to it by an edge (A070). Adjacency lists use space proportional to V + E and suit sparse graphs, while an adjacency matrix uses V^2 space (A071).

Breadth-first search (BFS) finds a path with the fewest edges from a start vertex to every reachable vertex, in time proportional to V + E (A072). It keeps a queue of vertices to process and a visited array, marking each vertex when it is first reached (A073). The same bound is written O(n + m) with n vertices and m edges (A074).

Depth-first search (DFS) marks every vertex connected to the start vertex in time proportional to the sum of their degrees (A075). It goes deep before wide, using recursion or an explicit stack.

BFS has a precise limit. It minimises the number of edges, not total weight, so on a weighted graph its path can be more expensive than another path (A076). In a grid maze, BFS from the start reaches the exit in the minimum number of steps because it explores cells one step further at a time (A077).

## Worked example
Illustrative: BFS distances on a small graph.

```python
from collections import deque

graph = {0: [1, 2], 1: [3], 2: [3], 3: []}

def bfs(g, start):
    dist = {start: 0}
    q = deque([start])
    while q:
        v = q.popleft()
        for w in g[v]:
            if w not in dist:
                dist[w] = dist[v] + 1
                q.append(w)
    return dist

print(bfs(graph, 0))   # {0: 0, 1: 1, 2: 1, 3: 2}
```

Step 1: `graph` is an adjacency list, each vertex mapped to its neighbours (A070).

Step 2: the deque is the queue and `dist` doubles as the visited record; a vertex is marked when first reached (A073).

Step 3: vertex 3 is reached through 1 first, at distance 2, the fewest edges (A072).

Step 4: every vertex is dequeued once and every edge examined once, so the work is proportional to V + E (A074).

Step 5: if edges had weights, a 2-edge path could be heavier than a 3-edge path, and BFS would still return the 2-edge one (A076).

## Try it
1. One blank. An adjacency list uses space proportional to ____ (A071).
2. Two blanks. BFS keeps a ____ of vertices to process and a ____ array (A073).
3. Fresh problem. State why BFS suits finding the shortest route through a grid maze (A077).

<details><summary>Solutions</summary>

1. V + E.
2. Queue; visited.
3. "It explores cells one step further at a time, so it reaches the exit in the minimum number of steps (A077)."
</details>

## Common mistakes
- **"BFS finds the cheapest path on any graph."** It minimises edges, not weight (A076).
- **"Use a matrix for every graph."** It needs V^2 space; sparse graphs prefer lists (A071).
- **"BFS may revisit vertices."** The visited marker makes each vertex enter the queue once (A073).

## Retrieval practice
1. (Recall) What does an adjacency list store?
2. (Why) Why is BFS linear in V + E?
3. (Apply) In the worked graph, what is the distance to vertex 3?

<details><summary>Answers</summary>

1. For each vertex, the vertices connected to it (A070).
2. Each vertex and each edge is processed once (A072, A074).
3. 2 (A072).
</details>

## Summary & links
- Adjacency lists use V + E space; matrices use V^2 (A070, A071).
- BFS and DFS run in time proportional to V + E (A072, A074, A075).
- BFS gives fewest edges, not least weight (A076, A077).

**Atoms**: A070, A071, A072, A073, A074, A075, A076, A077 · ← [Previous](./L09-heaps-and-priority-queues.md) · [Next](./L11-sorting-and-timsort.md) →

Go deeper: [S015 undirected graphs](../../research/algorithms-and-data-structures-foundations/01-sources/web/S015-undirected-graphs.md) · [S028 algorithms bfs](../../research/algorithms-and-data-structures-foundations/01-sources/web/S028-algorithms-bfs.md)
