/**
 * review-views.js
 * Card and quiz review rendering (confidence pills, feedback, ratings)
 * Extracted from app.js Phase 3
 */

import { simpleMarkdown } from '../markdown.js';
import { sm2Step } from '../sm2.js';
import { renderReviewCardHTML, revealCard, isMalformedCard, malformedCardHTML, sessionCompleteHTML } from './card-review-view.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Render confidence pill buttons (Low/Medium/High) for cards or quizzes
 * @param {string} scope - 'card' or 'quiz'
 * @param {string} id - card/question ID
 * @param {string|null} selected - currently selected level
 * @returns {string} HTML string
 */
export function renderConfidenceOptions(scope, id, selected = null) {
  const levels = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
  ];
  const buttons = levels.map(level => {
    const active = selected === level.value ? ' active' : '';
    const action = scope === 'quiz'
      ? `selectQuizConfidence('${id}','${level.value}')`
      : `setCardConfidence('${level.value}')`;
    return `<button type="button" class="confidence-pill${active}" data-confidence-scope="${scope}" data-confidence-id="${id}" data-confidence-value="${level.value}" onclick="${action}">${level.label}</button>`;
  }).join('');
  return `
    <div class="confidence-inline">
      <span class="confidence-inline-label">Confidence</span>
      <div class="confidence-pills">${buttons}</div>
    </div>
  `;
}

/**
 * Render the current flashcard (standard or cloze)
 * Requires: cardSession state, simpleMarkdown, cloze helpers
 */
export function renderCardView(cardSession, renderConfidenceOptionsFn, ctx = {}) {
  const main = document.getElementById('main');
  const { queue, current } = cardSession;
  if (current >= queue.length) {
    main.innerHTML = sessionCompleteHTML(cardSession);
    document.getElementById('restart-session-btn')?.focus();
    return;
  }

  const card = queue[current];
  if (isMalformedCard(card)) {
    main.innerHTML = malformedCardHTML(card, cardSession);
    document.getElementById('skip-card-btn')?.focus();
    return;
  }
  main.innerHTML = renderReviewCardHTML(card, cardSession, {
    settings: ctx.settings,
    meta: ctx.meta,
    confidenceHTML: renderConfidenceOptionsFn('card', card.id, cardSession.confidence),
  });
  (document.getElementById('reveal-btn') ?? document.querySelector('.cloze-input'))?.focus({ preventScroll: true });
  cardSession.shownAt = Date.now();
}

/** True for auto-repeat of a held key, which would otherwise reveal each new card instantly. */
export function isAccidentalReveal(cardSession, ev) {
  return !!ev?.repeat;
}

/**
 * Flip the current card and show rating buttons
 * Handles both standard and cloze cards
 */
export function flipCardLogic(cardSession) {
  revealCard(cardSession);
}

/**
 * Set card confidence level (Low/Medium/High)
 */
export function setCardConfidenceLogic(cardSession, level) {
  cardSession.confidence = level;
  document.querySelectorAll('[data-confidence-scope="card"]').forEach(el => {
    el.classList.toggle('active', el.dataset.confidenceValue === level);
  });
}

/**
 * Rate current card (1=hard, 3=okay, 5=easy) and advance
 * Returns { advance: true, card, correct, confidence } for caller to handle persistence
 */
export function rateCardLogic(cardSession, quality, sm2StepFn) {
  const card   = cardSession.queue[cardSession.current];
  const newSr  = sm2StepFn(card.sr, quality);
  card.sr      = newSr;

  const correct = cardSession.lastCardCorrect ?? quality >= 3;
  const result = {
    advance: true,
    card,
    newSr,
    correct,
    confidence: cardSession.confidence,
    quality,
  };

  cardSession.current++;
  cardSession.confidence = null;
  cardSession.lastCardCorrect = null;
  cardSession.flipped = false;
  cardSession.hintUsed = false;

  return result;
}

/**
 * Render quiz view for a module
 */
export function renderQuizView(moduleId, quiz, bundle, renderQuestionFn) {
  const main = document.getElementById('main');
  const questions = (quiz.questions || []).map((q, i) => renderQuestionFn(q, i + 1)).join('');
  const hasChallenges = (bundle?.codeChallenges?.[moduleId]?.challenges?.length ?? 0) > 0;
  const challengesHint = hasChallenges
    ? `<div style="margin-top:1rem;padding:10px 14px;background:var(--accent-light);border-radius:var(--radius);font-size:13px">
         💻 This module has <strong>code challenges</strong> — find them under <strong>Code challenges</strong> in the sidebar.
       </div>`
    : '';

  main.innerHTML = `
    <h1>${quiz.title}</h1>
    <p class="text-muted">${quiz.questions?.length} questions · Passing: ${quiz.passing_score}%</p>
    ${challengesHint}
    <div style="margin-top:1.5rem">${questions}</div>
    <div class="btn-row">
      <button class="btn btn-primary" onclick="submitQuiz('${moduleId}')">Submit</button>
    </div>
    <div id="quiz-result" style="margin-top:1rem;display:none"></div>
  `;
}

/**
 * Render a single quiz question (MCQ only)
 */
export function renderQuestion(q, i, quizState, renderConfidenceOptionsFn) {
  if (q.type !== 'mcq') {
    console.warn(`renderQuestion: Unsupported question type '${q.type}' for question ${q.id}. Only MCQ questions are supported.`);
    return '';
  }
  
  // Normalize schema: support both 'prompt'/'question' and array/object options
  const questionText = q.question || q.prompt || '';
  
  // Normalize options: convert array to object if needed
  let options = q.options || [];
  if (Array.isArray(options)) {
    // Convert array to object with A, B, C, D keys
    const keys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    options = Object.fromEntries(options.map((text, idx) => [keys[idx], text]));
  }
  
  const opts = Object.entries(options).map(([k,v]) => `
    <div class="option" id="opt-${q.id}-${k}" onclick="selectOption('${q.id}','${k}')">
      <span class="option-key">${k}</span> ${v}
    </div>
  `).join('');
  
  return `
    <div class="question-card" data-question-id="${q.id}">
      <div class="question-text">${i}. ${questionText}</div>
      <div class="option-list">${opts}</div>
      ${renderConfidenceOptionsFn('quiz', q.id, quizState.confidence?.[q.id] ?? null)}
      <div class="explanation" id="exp-${q.id}">${q.explanation || ''}</div>
    </div>
  `;
}

/**
 * Mark an MCQ option as selected
 */
export function selectOptionLogic(quizState, qId, key) {
  quizState.answers[qId] = key;
  document.querySelectorAll(`[id^="opt-${qId}-"]`).forEach(el => el.classList.remove('selected'));
  const sel = document.getElementById(`opt-${qId}-${key}`);
  if (sel) sel.classList.add('selected');
}

/**
 * Set confidence level for a quiz question
 */
export function selectQuizConfidenceLogic(quizState, qId, level) {
  quizState.confidence[qId] = level;
  document.querySelectorAll(`[data-confidence-scope="quiz"][data-confidence-id="${qId}"]`).forEach(el => {
    el.classList.toggle('active', el.dataset.confidenceValue === level);
  });
}

/**
 * Submit quiz and display results
 * Returns { score, passed, mcqResults: [{qId, correct, chosen, confidence}] }
 */
export function submitQuizLogic(quizState, quiz) {
  const mcqs = (quiz.questions || []).filter(q => q.type === 'mcq');
  let correct = 0;
  const mcqResults = [];

  mcqs.forEach(q => {
    const chosen = quizState.answers[q.id];
    
    // Normalize correct answer: convert numeric index to letter key if needed
    let correctAnswer = q.correct;
    if (typeof correctAnswer === 'number') {
      const keys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      correctAnswer = keys[correctAnswer];
    }
    
    const optEls = document.querySelectorAll(`[id^="opt-${q.id}-"]`);
    optEls.forEach(el => {
      const key = el.id.split('-').pop();
      el.classList.remove('selected');
      if (key === correctAnswer) el.classList.add('correct');
      else if (key === chosen && chosen !== correctAnswer) el.classList.add('wrong');
    });
    const exp = document.getElementById('exp-' + q.id);
    if (exp) exp.classList.add('show');
    const isCorrect = chosen === correctAnswer;
    if (isCorrect) correct++;
    
    // Highlight the entire question card based on correctness
    const questionCard = document.querySelector(`.question-card[data-question-id="${q.id}"]`);
    if (questionCard) {
      if (isCorrect) {
        questionCard.classList.add('question-correct');
        questionCard.classList.remove('question-incorrect');
      } else {
        questionCard.classList.add('question-incorrect');
        questionCard.classList.remove('question-correct');
      }
    }

    mcqResults.push({
      qId: q.id,
      correct: isCorrect,
      chosen,
      confidence: quizState.confidence?.[q.id] ?? null,
      question: q,
    });
  });

  const score = mcqs.length ? Math.round((correct / mcqs.length) * 100) : null;
  const passed = score === null || score >= quiz.passing_score;

  // Display result banner
  const result = document.getElementById('quiz-result');
  if (result) {
    result.style.display = 'block';
    result.innerHTML = `
      <div class="card" style="text-align:center;padding:1.5rem">
        ${score !== null ? `<div class="quiz-score">${score}%</div>
        <div class="quiz-score-label">${correct}/${mcqs.length} correct · ${passed ? 'Passed ✓' : 'Not yet — review and retry'}</div>` : ''}
      </div>
    `;
  }

  return { score, passed, mcqResults };
}
