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
