#!/usr/bin/env node
/**
 * @file panel-views.test.mjs
 * @description Test suite for secondary panel rendering functions (glossary, applications)
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderGlossaryHTML, renderApplicationsHTML, renderNotesHTML, renderMistakesHTML } from '../app/modules/views/panel-views.js';

// ── FIXTURES ───────────────────────────────────────────────
const sampleGlossary = [
  { term: 'API', definition: 'Application Programming Interface' },
  { term: 'CSS', definition: 'Cascading Style Sheets' },
  { term: 'Bandwidth', definition: 'Data transfer rate' }
];

const sampleCourse = {
  modules: [
    {
      id: 'm1',
      title: 'Module 1',
      lessons: [{ id: 'l1', title: 'Lesson 1' }]
    }
  ]
};

const sampleApplications = {
  m1: [
    {
      id: 'app1',
      title: 'Build a calculator',
      type: 'project',
      summary: 'Create a simple calculator app',
      estimated_minutes: 60,
      difficulty: 2
    },
    {
      id: 'app2',
      title: 'Style a form',
      type: 'exercise',
      summary: 'Practice CSS styling',
      estimated_minutes: 30,
      difficulty: 1
    }
  ]
};

// Mock utility functions that the views depend on
const mockSummarizePracticalApplications = (course, applications) => {
  return Object.entries(applications).map(([moduleId, apps]) => ({
    moduleId,
    count: apps.length
  }));
};

const mockFlattenPracticalApplications = (course, applications) => {
  const result = [];
  Object.entries(applications).forEach(([moduleId, apps]) => {
    const module = course.modules.find(m => m.id === moduleId);
    apps.forEach(app => {
      result.push({
        moduleId,
        moduleTitle: module?.title || moduleId,
        application: app
      });
    });
  });
  return result;
};

const mockGlossarySearch = (glossary, query) => {
  return glossary.filter(entry =>
    entry.term.toLowerCase().includes(query.toLowerCase()) ||
    entry.definition.toLowerCase().includes(query.toLowerCase())
  );
};

const mockGlossaryListAll = (glossary) => glossary;

// ── TESTS ──────────────────────────────────────────────────

test('renderGlossaryHTML with no glossary', () => {
  const html = renderGlossaryHTML([], '', { search: mockGlossarySearch, listAll: mockGlossaryListAll });
  assert(html.includes('No glossary available'), 'Should show no glossary message');
});

test('renderGlossaryHTML with glossary terms', () => {
  const html = renderGlossaryHTML(sampleGlossary, '', { search: mockGlossarySearch, listAll: mockGlossaryListAll });
  assert(html.includes('Glossary'), 'Should show glossary heading');
  assert(html.includes('3 terms'), 'Should show term count');
  assert(html.includes('API'), 'Should render API term');
  assert(html.includes('CSS'), 'Should render CSS term');
  assert(html.includes('Bandwidth'), 'Should render Bandwidth term');
});

test('renderGlossaryHTML groups terms by first letter', () => {
  const html = renderGlossaryHTML(sampleGlossary, '', { search: mockGlossarySearch, listAll: mockGlossaryListAll });
  assert(html.includes('glossary-letter'), 'Should have letter group headers');
  assert(html.includes('id="glossary-A"'), 'Should have A group for API');
  assert(html.includes('id="glossary-C"'), 'Should have C group for CSS');
  assert(html.includes('id="glossary-B"'), 'Should have B group for Bandwidth');
});

test('renderGlossaryHTML filters terms by query', () => {
  const html = renderGlossaryHTML(sampleGlossary, 'API', { search: mockGlossarySearch, listAll: mockGlossaryListAll });
  assert(html.includes('API'), 'Should show API in filtered results');
  assert(!html.includes('glossary-letter'), 'Should not show letter groups when filtered');
});

test('renderGlossaryHTML shows no results message', () => {
  const html = renderGlossaryHTML(sampleGlossary, 'XYZ', { search: mockGlossarySearch, listAll: mockGlossaryListAll });
  assert(html.includes('No terms match'), 'Should show no match message');
  assert(html.includes('XYZ'), 'Should show the search query in message');
});

test('renderApplicationsHTML with no bundle', () => {
  const html = renderApplicationsHTML(null, {}, null, {
    summarize: mockSummarizePracticalApplications,
    flatten: mockFlattenPracticalApplications
  });
  assert(html.includes('Load a bundle.json'), 'Should show load message when no bundle');
});

test('renderApplicationsHTML with no applications', () => {
  const html = renderApplicationsHTML({ course: sampleCourse }, {}, null, {
    summarize: mockSummarizePracticalApplications,
    flatten: mockFlattenPracticalApplications
  });
  assert(html.includes('No practical application ideas'), 'Should show no applications message');
});

test('renderApplicationsHTML with applications', () => {
  const bundle = { course: sampleCourse, practicalApplications: sampleApplications };
  const html = renderApplicationsHTML(bundle, sampleApplications, null, {
    summarize: mockSummarizePracticalApplications,
    flatten: mockFlattenPracticalApplications
  });
  assert(html.includes('Practical applications'), 'Should show heading');
  assert(html.includes('Build a calculator'), 'Should show first application title');
  assert(html.includes('Style a form'), 'Should show second application title');
  assert(html.includes('2 ideas'), 'Should show total count');
});

test('renderApplicationsHTML filters by module', () => {
  const bundle = { course: sampleCourse, practicalApplications: sampleApplications };
  const html = renderApplicationsHTML(bundle, sampleApplications, 'm1', {
    summarize: mockSummarizePracticalApplications,
    flatten: mockFlattenPracticalApplications
  });
  assert(html.includes('Build a calculator'), 'Should show module applications');
  assert(html.includes('Back to module'), 'Should show back button when filtered by module');
});

test('renderApplicationsHTML shows application metadata', () => {
  const bundle = { course: sampleCourse, practicalApplications: sampleApplications };
  const html = renderApplicationsHTML(bundle, sampleApplications, null, {
    summarize: mockSummarizePracticalApplications,
    flatten: mockFlattenPracticalApplications
  });
  assert(html.includes('60 min'), 'Should show estimated time');
  assert(html.includes('difficulty 2'), 'Should show difficulty level');
  assert(html.includes('badge-green'), 'Should use green badge for project type');
  assert(html.includes('badge-amber'), 'Should use amber badge for exercise type');
});

// ── NOTES VIEW TESTS ───────────────────────────────────────
const sampleBundle = { course: sampleCourse };
const sampleNotes = [
  {
    lessonId: 'l1',
    text: 'My first note about API patterns',
    savedAt: '2026-06-01T10:00:00Z'
  }
];

const mockRenderMarkdownNote = (text) => `<p>${text}</p>`;

test('renderNotesHTML with no bundle', () => {
  const html = renderNotesHTML(null, sampleCourse, [], mockRenderMarkdownNote);
  assert(html.includes('Load a bundle.json'), 'Should show load bundle message');
});

test('renderNotesHTML with no course', () => {
  const html = renderNotesHTML(sampleBundle, null, [], mockRenderMarkdownNote);
  assert(html.includes('Load a bundle.json'), 'Should show load bundle message');
});

test('renderNotesHTML with no notes', () => {
  const html = renderNotesHTML(sampleBundle, sampleCourse, [], mockRenderMarkdownNote);
  assert(html.includes('My notes'), 'Should show heading');
  assert(html.includes("haven't taken any notes yet"), 'Should show empty state message');
});

test('renderNotesHTML with notes', () => {
  const html = renderNotesHTML(sampleBundle, sampleCourse, sampleNotes, mockRenderMarkdownNote);
  assert(html.includes('My notes'), 'Should show heading');
  assert(html.includes('1 note'), 'Should show note count');
  assert(html.includes('Module 1'), 'Should show module title');
  assert(html.includes('Lesson 1'), 'Should show lesson title');
  assert(html.includes('My first note about API patterns'), 'Should render note text');
});

test('renderNotesHTML shows filter and export controls', () => {
  const html = renderNotesHTML(sampleBundle, sampleCourse, sampleNotes, mockRenderMarkdownNote);
  assert(html.includes('notes-filter'), 'Should include filter input');
  assert(html.includes('Filter notes'), 'Should show filter placeholder');
  assert(html.includes("exportNotes('md')"), 'Should include markdown export button');
  assert(html.includes("exportNotes('json')"), 'Should include JSON export button');
});

test('renderNotesHTML formats dates correctly', () => {
  const html = renderNotesHTML(sampleBundle, sampleCourse, sampleNotes, mockRenderMarkdownNote);
  // Date formatting is locale-dependent, so just check that a date string appears
  assert(/Jun\s+1,\s+2026|1\s+Jun\s+2026/.test(html), 'Should format date as readable string');
});

test('renderNotesHTML handles multiple notes across modules', () => {
  const multiModuleCourse = {
    modules: [
      { id: 'm1', title: 'Module 1', lessons: [{ id: 'l1', title: 'Lesson 1' }] },
      { id: 'm2', title: 'Module 2', lessons: [{ id: 'l2', title: 'Lesson 2' }] }
    ]
  };
  const multiNotes = [
    { lessonId: 'l1', text: 'Note 1', savedAt: '2026-06-01T10:00:00Z' },
    { lessonId: 'l2', text: 'Note 2', savedAt: '2026-06-02T10:00:00Z' }
  ];
  const html = renderNotesHTML(sampleBundle, multiModuleCourse, multiNotes, mockRenderMarkdownNote);
  assert(html.includes('2 notes across 2 modules'), 'Should show correct counts');
  assert(html.includes('Module 1'), 'Should show first module');
  assert(html.includes('Module 2'), 'Should show second module');
  assert(html.includes('Note 1'), 'Should show first note');
  assert(html.includes('Note 2'), 'Should show second note');
});

// ── MISTAKES VIEW TESTS ────────────────────────────────────
const sampleProgress = {
  mistakeJournal: {
    entries: [
      {
        fingerprint: 'fp1',
        sourceType: 'quiz',
        moduleId: 'm1',
        itemId: 'q1',
        prompt: 'What is an API?',
        learnerAnswer: 'A database',
        correctAnswer: 'Application Programming Interface',
        conceptIds: ['api-basics'],
        attempts: 2,
        dueAt: '2026-06-20T00:00:00Z',
        status: 'open'
      },
      {
        fingerprint: 'fp2',
        sourceType: 'card',
        moduleId: 'm1',
        itemId: 'c1',
        prompt: 'Define HTTP',
        learnerAnswer: 'Hypertext Transfer Protocol',
        correctAnswer: 'Hypertext Transfer Protocol',
        conceptIds: ['http'],
        attempts: 1,
        dueAt: '2026-06-15T00:00:00Z',
        status: 'resolved',
        resolvedAt: '2026-06-14T00:00:00Z'
      }
    ]
  }
};

const mockSummarizeMistakeJournal = (journal) => ({
  openCount: journal?.entries.filter(e => e.status !== 'resolved').length || 0,
  dueCount: journal?.entries.filter(e => e.status !== 'resolved' && new Date(e.dueAt) <= new Date()).length || 0,
  focusConceptIds: ['api-basics', 'http']
});

test('renderMistakesHTML with no bundle', () => {
  const html = renderMistakesHTML(null, sampleCourse, sampleProgress, mockSummarizeMistakeJournal);
  assert(html.includes('Load a bundle.json'), 'Should show load bundle message');
});

test('renderMistakesHTML with no course', () => {
  const html = renderMistakesHTML(sampleBundle, null, sampleProgress, mockSummarizeMistakeJournal);
  assert(html.includes('Load a bundle.json'), 'Should show load bundle message');
});

test('renderMistakesHTML with no entries', () => {
  const emptyProgress = { mistakeJournal: { entries: [] } };
  const html = renderMistakesHTML(sampleBundle, sampleCourse, emptyProgress, mockSummarizeMistakeJournal);
  assert(html.includes('Mistake journal'), 'Should show heading');
  assert(html.includes('No mistakes logged yet'), 'Should show empty state message');
});

test('renderMistakesHTML with open mistakes', () => {
  const html = renderMistakesHTML(sampleBundle, sampleCourse, sampleProgress, mockSummarizeMistakeJournal);
  assert(html.includes('Mistake journal'), 'Should show heading');
  assert(html.includes('1 open'), 'Should show open count');
  assert(html.includes('Quiz correction'), 'Should show source type');
  assert(html.includes('What is an API?'), 'Should show prompt');
  assert(html.includes('A database'), 'Should show learner answer');
  assert(html.includes('Application Programming Interface'), 'Should show correct answer');
});

test('renderMistakesHTML shows resolved entries', () => {
  const html = renderMistakesHTML(sampleBundle, sampleCourse, sampleProgress, mockSummarizeMistakeJournal);
  assert(html.includes('Recently resolved'), 'Should show resolved section heading');
  assert(html.includes('c1'), 'Should show resolved item ID');
  assert(html.includes('resolved'), 'Should show resolved badge');
});

test('renderMistakesHTML shows focus concepts', () => {
  const html = renderMistakesHTML(sampleBundle, sampleCourse, sampleProgress, mockSummarizeMistakeJournal);
  assert(html.includes('Focus concepts'), 'Should show focus concepts section');
  assert(html.includes('api-basics'), 'Should show first focus concept');
  assert(html.includes('http'), 'Should show second focus concept');
});

test('renderMistakesHTML shows mistake metadata', () => {
  const html = renderMistakesHTML(sampleBundle, sampleCourse, sampleProgress, mockSummarizeMistakeJournal);
  assert(html.includes('2 attempt'), 'Should show attempt count');
  assert(/Due\s+\d+\/\d+\/\d+/.test(html), 'Should show due date');
});

test('renderMistakesHTML includes action buttons', () => {
  const html = renderMistakesHTML(sampleBundle, sampleCourse, sampleProgress, mockSummarizeMistakeJournal);
  assert(html.includes("openMistakeSource('fp1')"), 'Should include open source button');
  assert(html.includes("resolveMistakeEntry('fp1')"), 'Should include mark resolved button');
});


