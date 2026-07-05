/**
 * review-views.js
 * Card and quiz review rendering (confidence pills, feedback, ratings)
 * Extracted from app.js Phase 3
 */

import { simpleMarkdown } from '../markdown.js';
import { sm2Step } from '../sm2.js';
import { parseClozeText, renderClozeQuestion, renderClozeAnswer, scoreClozeAnswer } from '../cloze.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatCardText(value) {
  return escapeHtml(value).replace(/\r\n|\r|\n/g, '<br>');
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
export function renderCardView(cardSession, renderConfidenceOptionsFn) {
  const main = document.getElementById('main');
  const { queue, current } = cardSession;
  if (current >= queue.length) {
    main.innerHTML = `
      <h1>Session complete</h1>
      <div class="card" style="text-align:center;padding:2.5rem">
        <h2>Well done!</h2>
        <p>Reviewed ${queue.length} cards from ${cardSession.label || 'this module'}.</p>
        <div class="btn-row" style="justify-content:center">
          <button class="btn btn-primary mt-4" onclick="restartCardSession()">Review module again</button>
          <button class="btn mt-4" onclick="resetCardSession()">Choose another module</button>
        </div>
      </div>
    `;
    return;
  }

  const card = queue[current];

  if (card.type === 'cloze') {
    const blanks = parseClozeText(card.front);
    const inputs = blanks.map((_, i) =>
      `<input id="cloze-input-${i}" class="cloze-input" placeholder="blank ${i + 1}" autocomplete="off" spellcheck="false">`
    ).join('');
    main.innerHTML = `
      <h1>Flashcards</h1>
      <p class="text-muted" style="margin-bottom:0.75rem">${cardSession.label}</p>
      <div class="fc-progress">${current + 1} of ${queue.length} due in this module</div>
      ${renderConfidenceOptionsFn('card', card.id, cardSession.confidence)}
      <div class="flashcard-wrap">
        <div class="flashcard" id="fc" style="cursor:default">
          <div class="fc-face" style="display:flex">
            <div class="fc-label">Fill in the blank${blanks.length !== 1 ? 's' : ''}</div>
            <div class="fc-text">${renderClozeQuestion(card.front)}</div>
            <div class="fc-source">${card.module} · cloze</div>
          </div>
        </div>
      </div>
      <div style="display:flex;justify-content:center;gap:8px;margin-top:1rem" class="rating-row">
        <button class="btn btn-primary" id="cloze-check-btn" onclick="flipCard()">Check answer</button>
      </div>
      <div id="rating-row" style="display:none" class="rating-row">
        <button class="rating-btn hard" onclick="rateCard(1)">Hard</button>
        <button class="rating-btn okay" onclick="rateCard(3)">Okay</button>
        <button class="rating-btn easy" onclick="rateCard(5)">Easy</button>
      </div>
    `;
    return;
  }

  // Standard card
  main.innerHTML = `
    <h1>Flashcards</h1>
    <p class="text-muted" style="margin-bottom:0.75rem">${cardSession.label}</p>
    <div class="fc-progress">${current + 1} of ${queue.length} due in this module</div>
    ${renderConfidenceOptionsFn('card', card.id, cardSession.confidence)}
    <div class="flashcard-wrap">
      <div class="flashcard" id="fc" onclick="flipCard()">
        <div class="fc-face">
          <div class="fc-label">Question · click to reveal</div>
          <div class="fc-text">${formatCardText(card.front)}</div>
          <div class="fc-source">${escapeHtml(card.module)} · ${escapeHtml(card.type)}</div>
        </div>
        <div class="fc-face fc-back">
          <div class="fc-label">Answer</div>
          <div class="fc-text">${formatCardText(card.back)}</div>
          <div class="fc-source">${escapeHtml(card.source_ref)}</div>
        </div>
      </div>
    </div>
    <div id="rating-row" style="display:none" class="rating-row">
      <button class="rating-btn hard" onclick="rateCard(1)">Hard</button>
      <button class="rating-btn okay" onclick="rateCard(3)">Okay</button>
      <button class="rating-btn easy" onclick="rateCard(5)">Easy</button>
    </div>
  `;
}

/**
 * Flip the current card and show rating buttons
 * Handles both standard and cloze cards
 */
export function flipCardLogic(cardSession) {
  const card = cardSession.queue[cardSession.current];

  // Cloze: score inputs, replace UI with answer feedback
  if (card?.type === 'cloze') {
    if (cardSession.flipped) return; // already scored
    const blanks = parseClozeText(card.front);
    const userAnswers = blanks.map((_, i) => {
      const el = document.getElementById(`cloze-input-${i}`);
      return el ? el.value : '';
    });
    const results = blanks.map((expected, i) => scoreClozeAnswer(userAnswers[i], expected));
    const allCorrect = results.every(Boolean);

    // Replace card face with scored answer view
    const fc = document.getElementById('fc');
    if (fc) {
      const answered = renderClozeAnswer(card.front).replace(/\[\[([^\]]*)\]\]/g, (_, ans, offset, full) => {
        const idx = (full.slice(0, offset).match(/\[\[/g) || []).length;
        const ok = results[idx] ?? false;
        return `<span style="color:${ok ? 'var(--accent)' : 'var(--danger)'}">[[${ans}]]</span>`;
      });
      fc.innerHTML = `
        <div class="fc-face fc-back" style="display:flex">
          <div class="fc-label">${allCorrect ? '✓ All correct' : 'Review the blanks'}</div>
          <div class="fc-text">${answered}</div>
          <div class="fc-source">${card.source_ref}</div>
        </div>
      `;
    }

    // Hide check button, show rating row
    const checkBtn = document.getElementById('cloze-check-btn');
    if (checkBtn) checkBtn.closest('.rating-row').style.display = 'none';
    const rr = document.getElementById('rating-row');
    if (rr) rr.style.display = 'flex';
    cardSession.flipped = true;
    cardSession.lastCardCorrect = allCorrect;
    return;
  }

  // Standard card flip
  const fc = document.getElementById('fc');
  const rr = document.getElementById('rating-row');
  if (fc) fc.classList.toggle('flipped');
  if (rr) rr.style.display = 'flex';
  cardSession.flipped = true;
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
