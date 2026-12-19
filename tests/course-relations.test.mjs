import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { unmetPrerequisites, orderCourses, seriesBadgeHTML, prerequisitesHTML } from '../app/modules/views/course-picker-view.js';

const store = prog => ({ getItem: k => (prog[k] ? JSON.stringify({ lessons: prog[k] }) : null) });
const lessons = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, true]));

const A = { slug: 'a', title: 'A', total_lessons: 10, series: { id: 's', name: 'S', order: 1, total: 2 } };
const B = { slug: 'b', title: 'B', total_lessons: 10, series: { id: 's', name: 'S', order: 2, total: 2 },
  prerequisites: [{ slug: 'a', level: 'required', reason: 'Needs A' }, { slug: 'c', level: 'recommended' }, { slug: 'gone', level: 'required' }] };
const C = { slug: 'c', title: 'C', total_lessons: 10 };

test('unmetPrerequisites lists unfinished prerequisites, required first, and ignores unknown slugs', () => {
  const unmet = unmetPrerequisites(B, [A, B, C], store({}));
  assert.deepEqual(unmet.map(p => [p.slug, p.level]), [['a', 'required'], ['c', 'recommended']]);
});

test('a prerequisite counts as met once 80% of its lessons are done', () => {
  const unmet = unmetPrerequisites(B, [A, B, C], store({ 'grove_progress_a': lessons(8), 'grove_progress_c': lessons(7) }));
  assert.deepEqual(unmet.map(p => p.slug), ['c']);
});

test('orderCourses keeps a series together and in order', () => {
  assert.deepEqual(orderCourses([B, C, A]).map(c => c.slug), ['a', 'b', 'c']);
});

test('badges and prerequisite lines render', () => {
  assert.match(seriesBadgeHTML(B), /S series · Part 2 of 2/);
  assert.match(prerequisitesHTML([{ title: 'A', level: 'required', reason: 'Needs A' }]), /Take first:<\/strong> A/);
  assert.equal(prerequisitesHTML([]), '');
});

test('catalogue prerequisites reference real courses, have no cycles and series are contiguous', () => {
  const { courses } = JSON.parse(fs.readFileSync(new URL('../curriculum/index.json', import.meta.url), 'utf8'));
  const slugs = new Set(courses.map(c => c.slug));
  for (const c of courses) {
    for (const p of c.prerequisites ?? []) {
      assert.ok(slugs.has(p.slug), `${c.slug} -> unknown prerequisite ${p.slug}`);
      assert.ok(['required', 'recommended'].includes(p.level), `${c.slug}: bad level ${p.level}`);
    }
  }
  const visiting = new Set();
  const done = new Set();
  const visit = slug => {
    assert.ok(!visiting.has(slug), `prerequisite cycle through ${slug}`);
    if (done.has(slug)) return;
    visiting.add(slug);
    for (const p of courses.find(c => c.slug === slug).prerequisites ?? []) visit(p.slug);
    visiting.delete(slug);
    done.add(slug);
  };
  courses.forEach(c => visit(c.slug));
  const series = Map.groupBy(courses.filter(c => c.series), c => c.series.id);
  for (const [id, list] of series) {
    const orders = list.map(c => c.series.order).sort((x, y) => x - y);
    assert.deepEqual(orders, orders.map((_, i) => i + 1), `series ${id} orders must be 1..n`);
    assert.ok(list.every(c => c.series.total === list.length), `series ${id} total mismatch`);
  }
});
