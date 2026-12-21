"""Author checks for the frozen v1 inventory. Run from any directory with python -B."""
import hashlib
from pathlib import Path
from itertools import product
from threading import Lock, Barrier
from concurrent.futures import ThreadPoolExecutor
import json
import runpy

here = Path(__file__).resolve().parent
root = here.parents[2]
directory = root / "curriculum/engineering-mastery"
ref = runpy.run_path(str(directory / "reference.py"))
program = json.loads((directory / "program.json").read_text())
read = lambda path: json.loads(path.read_text())
units = [read(p) for p in sorted((here.parent / "authoring").glob("C*.json"))]
assert len(units) == 13
assert sum(len(u["modules"]) for u in units) == 55
assert sum(m["estimatedMinutes"] for u in units for m in u["modules"]) == 396 * 60
activities = [a for u in units for a in u["sourceActivities"]]
assert sorted(a["legacyWeek"] for a in activities) == list(range(1,95))
for a in activities:
    g = a["guide"]
    if "slug" in g:
        body = read(root / "curriculum" / g["slug"] / "bundle.json")["lessons"][g["lesson"]]
        assert hashlib.sha256(body.encode()).hexdigest() == a["lessonSha256"], g
register = read(here.parent / "authoring/problem-register.json")
assert len(register) == len(program["problems"]) == 100
for n, (row, q) in enumerate(zip(register, program["problems"]), 1):
    assert row["originalProblem"] == n
    assert row["sourceHash"] == hashlib.sha256(json.dumps(q,sort_keys=True).encode()).hexdigest()
sample = read(here / "migration-preview.json")
assert sample["before"] == sample["expected"]["legacySnapshot"]
assert not sample["expected"]["independentPasses"]
print("Inventory and synthetic snapshot consistent")

def lookup(xs, target):
    first = {}
    for j, x in enumerate(xs):
        if target - x in first:
            return [first[target-x], j]
        first.setdefault(x, j)
    return []

total = 0
for size in range(7):
    for xs in product(range(-2,3),repeat=size):
        for target in range(-5,6):
            assert lookup(xs,target) == ref["solve_011"]((xs,target))
            total += 1
print(total, "pair checks passed")
assert ref["solve_024"]([[1,3],[3,7]]) == 1
assert ref["solve_024"]([[1,5],[2,4],[3,7]]) == 3
assert ref["solve_055"]([[1,2],[1,2],[2,2]]) == [True,False,True]

def experiment(repaired):
    lock, barrier = Lock(), Barrier(2,timeout=3)
    counter = 0
    def increment():
        nonlocal counter
        if repaired:
            barrier.wait()
            with lock:
                counter += 1
        else:
            old = counter
            barrier.wait()
            with lock:
                counter = old + 1
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = [pool.submit(increment) for _ in range(2)]
        for result in results:
            result.result(timeout=5)
    return counter

for _ in range(20):
    assert experiment(False) == 1
    assert experiment(True) == 2
print("Interval boundaries, seat claims and 20 paired thread trials passed")
