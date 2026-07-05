/**
 * review-views.test.mjs
 * Tests for card/quiz review rendering and logic (HTML string output tests)
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  renderConfidenceOptions,
  renderQuestion,
  rateCardLogic,
} from '../app/modules/views/review-views.js';

// ── CONFIDENCE PILLS ──

test('renderConfidenceOptions - renders three confidence buttons', () => {
  const html = renderConfidenceOptions('card', 'c1', null);
  assert.ok(html.includes('confidence-pill'));
  assert.ok(html.includes('Low'));
  assert.ok(html.includes('Medium'));
  assert.ok(html.includes('High'));
});

test('renderConfidenceOptions - marks selected level as active', () => {
  const html = renderConfidenceOptions('quiz', 'q1', 'high');
  assert.ok(html.includes('confidence-pill active'));
  assert.ok(html.includes('data-confidence-value="high"'));
});

test('renderConfidenceOptions - uses correct onclick for card scope', () => {
  const html = renderConfidenceOptions('card', 'c1', null);
  assert.ok(html.includes(`setCardConfidence('low')`));
});

test('renderConfidenceOptions - uses correct onclick for quiz scope', () => {
  const html = renderConfidenceOptions('quiz', 'q1', null);
  assert.ok(html.includes(`selectQuizConfidence('q1','medium')`));
});

// ── RATE CARD ──

test('rateCardLogic - updates SR and advances card', () => {
  const session = {
    queue: [{ id: 'c1', sr: { interval: 1, repetitions: 0, efactor: 2.5 }, module: 'M1' }],
    current: 0,
    confidence: 'high',
    lastCardCorrect: null,
    flipped: true,
  };
  const mockSm2 = (sr, quality) => ({ interval: 4, repetitions: 1, efactor: 2.6 });
  const result = rateCardLogic(session, 5, mockSm2);
  assert.strictEqual(result.advance, true);
  assert.strictEqual(result.correct, true);
  assert.strictEqual(result.confidence, 'high');
  assert.strictEqual(session.current, 1);
  assert.strictEqual(session.confidence, null);
  assert.strictEqual(session.flipped, false);
});

test('rateCardLogic - marks hard cards as incorrect', () => {
  const session = {
    queue: [{ id: 'c1', sr: { interval: 1, repetitions: 0, efactor: 2.5 }, module: 'M1' }],
    current: 0,
    confidence: null,
    lastCardCorrect: null,
    flipped: true,
  };
  const mockSm2 = (sr, quality) => ({ interval: 0, repetitions: 0, efactor: 1.3 });
  const result = rateCardLogic(session, 1, mockSm2);
  assert.strictEqual(result.correct, false);
});

// ── RENDER QUESTION ──

test('renderQuestion - renders MCQ with options', () => {
  const q = { id: 'q1', type: 'mcq', question: 'What?', options: { a: 'Opt A', b: 'Opt B' }, correct: 'a' };
  const quizState = { answers: {}, confidence: {} };
  const renderConf = () => '<div class="confidence"></div>';
  const html = renderQuestion(q, 1, quizState, renderConf);
  assert.ok(html.includes('1. What?'));
  assert.ok(html.includes('Opt A'));
  assert.ok(html.includes('Opt B'));
  assert.ok(html.includes('selectOption'));
});

test('renderQuestion - renders short answer with textarea', () => {
  const q = { id: 'q1', type: 'short_answer', question: 'Explain?', answer_key: { required_points: ['Point 1'] } };
  const quizState = { answers: {}, confidence: {} };
  const renderConf = () => '<div class="confidence"></div>';
  const html = renderQuestion(q, 2, quizState, renderConf);
  assert.ok(html.includes('2. Explain?'));
  assert.ok(html.includes('textarea'));
  assert.ok(html.includes('Point 1'));
});

test('renderQuestion - renders essay with rubric', () => {
  const q = { id: 'q1', type: 'essay', prompt: 'Discuss?', guidance: 'Hint', rubric: { A: 'Good', B: 'Bad' } };
  const quizState = { answers: {}, confidence: {} };
  const renderConf = () => '<div class="confidence"></div>';
  const html = renderQuestion(q, 3, quizState, renderConf);
  assert.ok(html.includes('3. Discuss?'));
  assert.ok(html.includes('Hint'));
  assert.ok(html.includes('Good'));
});