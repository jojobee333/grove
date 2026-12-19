import { test } from 'node:test';
import assert from 'node:assert/strict';
import { courseCardHTML, generatedHTML } from '../app/modules/views/course-picker-view.js';

test('generatedHTML shows the generation timestamp', () => {
  const html = generatedHTML({ generated_at: '2026-12-19T14:30:00.000Z' });
  assert.match(html, /Generated <time datetime="2026-12-19T14:30:00.000Z">/);
});

test('generatedHTML falls back to the date-only field and tolerates missing or bad values', () => {
  assert.match(generatedHTML({ generated: '2026-04-15' }), /Generated/);
  assert.equal(generatedHTML({}), '');
  assert.equal(generatedHTML({ generated_at: 'not a date' }), '');
});

test('course cards include the generated stamp', () => {
  assert.match(courseCardHTML({ slug: 'x', title: 'X', generated_at: '2026-12-19T14:30:00Z' }), /course-generated/);
});

import { filterCourses, categoryCounts, courseGridHTML, categoryChipsHTML } from '../app/modules/views/course-picker-view.js';

const sample = [
  { slug: 'a', title: 'Alpha', category: 'Security', tags: ['zeta'] },
  { slug: 'b', title: 'Beta', category: 'Architecture & Design' },
  { slug: 'c', title: 'Gamma' },
  { slug: 'd', title: 'Delta', category: 'Security' },
];

test('categoryCounts sorts alphabetically with Uncategorized last', () => {
  assert.deepEqual(categoryCounts(sample), [
    { name: 'Architecture & Design', count: 1 },
    { name: 'Security', count: 2 },
    { name: 'Uncategorized', count: 1 },
  ]);
});

test('filterCourses combines category with text and matches tags', () => {
  assert.deepEqual(filterCourses(sample, '', 'Security').map(c => c.slug), ['a', 'd']);
  assert.deepEqual(filterCourses(sample, 'alpha', 'Security').map(c => c.slug), ['a']);
  assert.deepEqual(filterCourses(sample, 'alpha', 'Architecture & Design'), []);
  assert.deepEqual(filterCourses(sample, 'zeta').map(c => c.slug), ['a']);
});

test('grouped grid has a heading per category; chips mark the active one', () => {
  const html = courseGridHTML(sample, { getItem: () => null });
  assert.equal((html.match(/<h2 class="category-title"/g) || []).length, 3);
  assert.match(categoryChipsHTML(sample, 'Security'), /data-category="Security" aria-pressed="true"/);
});
