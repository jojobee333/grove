#!/usr/bin/env node
/**
 * @file progress-view.test.mjs
 * @description Test suite for progress view rendering functions
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderProgressHTML, renderPathsHTML } from '../app/modules/views/progress-view.js';

// ── FIXTURES ───────────────────────────────────────────────
const minimalBundle = {
  course: {
    modules: [
      { id: 'm1', title: 'Module 1', lessons: [{ id: 'l1' }] }
    ]
  },
  concepts: {
    concepts: [
      { id: 'c1', title: 'Concept 1', introduced_in: ['l1'] }
    ]
  }
};

const progressWithLesson = {
  lessons: { l1: true },
  conceptMastery: { c1: 0.8 }
};

const learningPathsData = {
  paths: [
    { id: 'p1', title: 'Path 1', description: 'First path', lessons: ['l1', 'l2'] },
    { id: 'p2', title: 'Path 2', description: 'Second path', lessons: ['l3'] }
  ]
};

// ── TESTS ──────────────────────────────────────────────────

test('renderProgressHTML with no bundle', () => {
  const html = renderProgressHTML(null, {}, {});
  assert(html.includes('Load a bundle.json'), 'Should show load message when no bundle');
});

test('renderProgressHTML with bundle but no progress', () => {
  const html = renderProgressHTML(minimalBundle, {}, {});
  assert(html.includes('My progress'), 'Should show progress heading');
  assert(html.includes('0/1 lessons'), 'Should show 0 completed lessons');
  assert(html.includes('0% avg mastery'), 'Should show 0% mastery with no progress');
});

test('renderProgressHTML with completed lesson', () => {
  const html = renderProgressHTML(minimalBundle, progressWithLesson, {});
  assert(html.includes('1/1 lessons'), 'Should show 1 completed lesson');
  assert(html.includes('80% avg mastery'), 'Should show 80% mastery');
  assert(html.includes('Concept 1'), 'Should render concept title');
  assert(html.includes('1 strong concepts'), 'Should count strong concepts (>=70%)');
});

test('renderProgressHTML concept mastery bar colors', () => {
  const bundle = {
    course: {
      modules: [
        { id: 'm1', title: 'Module 1', lessons: [{ id: 'l1' }, { id: 'l2' }, { id: 'l3' }] }
      ]
    },
    concepts: {
      concepts: [
        { id: 'c1', title: 'Strong', introduced_in: ['l1'] },
        { id: 'c2', title: 'Medium', introduced_in: ['l2'] },
        { id: 'c3', title: 'Weak', introduced_in: ['l3'] }
      ]
    }
  };
  const progress = {
    lessons: { l1: true, l2: true, l3: true },
    conceptMastery: { c1: 0.9, c2: 0.6, c3: 0.3 }
  };
  const html = renderProgressHTML(bundle, progress, {});
  assert(html.includes('var(--accent)'), 'Should use accent color for strong (>=70%)');
  assert(html.includes('var(--warn)'), 'Should use warn color for medium (>=50%)');
  assert(html.includes('var(--danger)'), 'Should use danger color for weak (<50%)');
  assert(html.includes('1 weak concepts'), 'Should count weak concepts');
});

test('renderProgressHTML locked concepts', () => {
  const bundle = {
    course: {
      modules: [
        { id: 'm1', title: 'Module 1', lessons: [{ id: 'l1' }] }
      ]
    },
    concepts: {
      concepts: [
        { id: 'c1', title: 'Locked Concept', introduced_in: ['l1'] }
      ]
    }
  };
  const progress = { lessons: {} }; // No lessons completed
  const html = renderProgressHTML(bundle, progress, {});
  assert(html.includes('locked'), 'Should add locked class to unintroduced concepts');
});

test('renderPathsHTML with no bundle', () => {
  const html = renderPathsHTML(null, {}, {});
  assert(html.includes('Load a bundle.json'), 'Should show load message when no bundle');
});

test('renderPathsHTML with no paths', () => {
  const html = renderPathsHTML({ learningPaths: { paths: [] } }, {}, {});
  assert(html.includes('No learning paths'), 'Should show no paths message');
});

test('renderPathsHTML with paths', () => {
  const html = renderPathsHTML({ learningPaths: learningPathsData }, {}, {});
  assert(html.includes('Path 1'), 'Should render path 1 title');
  assert(html.includes('Path 2'), 'Should render path 2 title');
  assert(html.includes('First path'), 'Should render path 1 description');
  assert(html.includes('2 lessons'), 'Should show lesson count for path 1');
  assert(html.includes('1 lessons'), 'Should show lesson count for path 2');
});

test('renderPathsHTML with selected path', () => {
  const progress = { selectedPath: 'p1' };
  const html = renderPathsHTML({ learningPaths: learningPathsData }, progress, {});
  assert(html.includes('path-active'), 'Should add active class to selected path');
  assert(html.includes('Active'), 'Should show Active badge');
});

test('pure functions return HTML strings', () => {
  const html1 = renderProgressHTML(minimalBundle, progressWithLesson, {});
  const html2 = renderPathsHTML({ learningPaths: learningPathsData }, {}, {});
  assert(typeof html1 === 'string', 'renderProgressHTML should return string');
  assert(typeof html2 === 'string', 'renderPathsHTML should return string');
  assert(html1.length > 0, 'renderProgressHTML should return non-empty string');
  assert(html2.length > 0, 'renderPathsHTML should return non-empty string');
});
