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

import { scopeHTML } from '../app/modules/views/course-picker-view.js';

const scoped = {
  slug: 'x',
  scope: {
    level: 'intermediate', estimated_hours: 12,
    covers: ['Write <b>tests</b>'],
    does_not_cover: [{ topic: 'Mocking', covered_in: 'c' }, { topic: 'Fuzzing', covered_in: null }],
    assumes: ['Basic Python'],
    after: { outcome: 'Ship safely', next: 'c' },
  },
};

test('scopeHTML lists covered, excluded (with links and gaps), assumptions and next course', () => {
  const html = scopeHTML(scoped, [C]);
  assert.match(html, /Intermediate · ~12 h/);
  assert.match(html, /Write &lt;b&gt;tests&lt;\/b&gt;/);
  assert.match(html, /Mocking <span class="scope-ref">→ <a href="\?course=c">C<\/a>/);
  assert.match(html, /Fuzzing <span class="scope-ref scope-gap">\(not covered in any course yet\)/);
  assert.match(html, /Next: <a href="\?course=c">C<\/a>/);
  assert.equal(scopeHTML({ slug: 'y' }), '');
});

test('every catalogue course has a complete scope whose references resolve', () => {
  const { courses } = JSON.parse(fs.readFileSync(new URL('../curriculum/index.json', import.meta.url), 'utf8'));
  const slugs = new Set(courses.map(c => c.slug));
  const gaps = [];
  for (const c of courses) {
    const s = c.scope;
    assert.ok(s, `${c.slug} has no scope`);
    assert.ok(['beginner', 'intermediate', 'advanced'].includes(s.level), `${c.slug}: bad level`);
    assert.ok(s.estimated_hours > 0, `${c.slug}: estimated_hours`);
    assert.ok(s.covers?.length >= 4, `${c.slug}: covers needs at least 4 outcomes`);
    assert.ok(s.does_not_cover?.length >= 1, `${c.slug}: does_not_cover is empty`);
    for (const n of s.does_not_cover) {
      assert.ok(n.topic, `${c.slug}: exclusion without topic`);
      if (n.covered_in) assert.ok(slugs.has(n.covered_in), `${c.slug}: covered_in ${n.covered_in} is not a course`);
      else gaps.push(`${c.slug}: ${n.topic}`);
    }
    if (s.after?.next) assert.ok(slugs.has(s.after.next), `${c.slug}: after.next ${s.after.next} is not a course`);
  }
  if (gaps.length) console.log('Known gaps (not covered in any course):\n  ' + gaps.join('\n  '));
});
