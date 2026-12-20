"""Run python practice/check.py from the course folder. No dependencies."""
import ast
import json
import unittest
from pathlib import Path

import baselines
import solutions


class TestCourse(unittest.TestCase):
    def test_examples(self):
        root = Path(__file__).resolve().parents[1]
        checked = 0
        for file in sorted((root / 'assessments').glob('code-challenge-*.json')):
            for task in json.loads(file.read_text(encoding='utf-8'))['challenges']:
                name = ast.parse(task['starter_code']).body[0].name
                for case in task['test_cases']:
                    with self.subTest(task=name, case=case['name']):
                        data = ast.literal_eval(case['input'])
                        result = getattr(solutions, name)(data)
                        self.assertEqual(str(result), case['expected_output'])
                        if name != 'ways' or data < 25:
                            self.assertEqual(result, getattr(baselines, name)(data))
                        checked += 1
        self.assertEqual(checked, 60)

    def test_more_inputs(self):
        from itertools import product
        for size in range(6):
            for xs in product(range(3), repeat=size):
                for k in range(5):
                    for name, data in [('pair', (xs,k)), ('repeat', (xs,k)),
                                       ('peak', (sorted(xs), k+1)),
                                       ('first_at_least', (sorted(xs), k))]:
                        self.assertEqual(getattr(solutions, name)(data),
                                         getattr(baselines, name)(data), (name, data))
                s = ''.join('abc'[x] for x in xs)
                self.assertEqual(solutions.almost(s), baselines.almost(s), s)
        for n in range(20):
            self.assertEqual(solutions.ways(n), baselines.ways(n))


if __name__ == '__main__':
    unittest.main()
