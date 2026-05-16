import { simpleMarkdown }                                       from './modules/markdown.js';
import { sm2Step }                                              from './modules/sm2.js';
import { masteryFromQuiz, masteryFromCard, masteryFromCodeChallenge } from './modules/mastery.js';
import { computeQuizScore }                                     from './modules/quiz.js';
import { isModcheckUnlocked as _isModcheckUnlocked, submitModcheckLogic } from './modules/modcheck.js';
import { moduleProgress as _moduleProgress, isLessonLocked as _isLessonLocked } from './modules/progress-utils.js';
import { computeNextSteps as _computeNextSteps }                from './modules/planner.js';
import { buildCardModuleSummaries, getReviewableCards }         from './modules/cards.js';
import { flattenPracticalApplications, getPracticalApplicationsForModule, summarizePracticalApplications } from './modules/practical-applications.js';
import { mapKeyToCardAction }                                       from './modules/keyboard.js';
import { parseClozeText, renderClozeQuestion, renderClozeAnswer, scoreClozeAnswer } from './modules/cloze.js';
import { saveNote, loadNote, getAllNotes, getNoteCount, groupNotesByModule, formatNotesAsMarkdown, formatNotesAsJson } from './modules/notes.js';
import { initPomodoro, pomodoroStart, pomodoroPause, pomodoroReset, pomodoroSetMode, pomodoroToggleCollapse } from './modules/pomodoro.js';
import { recordConfidenceAttempt, summarizeConfidenceLog }       from './modules/confidence.js';
import { getDueMistakes, recordMistake, resolveMistake, resolveMistakesForItem, summarizeMistakeJournal } from './modules/mistake-journal.js';
import { compileSessionPlan }                                    from './modules/session-compiler.js';
import { saveFeynmanEntry, getFeynmanEntry }                    from './modules/feynman.js';
import { selectSpeedRoundCards, recordSprintResult, computeSprintStats, SPRINT_DURATION_MS } from './modules/speed-round.js';
import { reorderByStruggle }                                    from './modules/adaptive-sequencer.js';
import { saveHighlight, removeHighlight, getHighlights }        from './modules/highlights.js';
import { lookup as glossaryLookup, searchTerms as glossarySearch, listAll as glossaryListAll } from './modules/glossary.js';

// ── STATE ──────────────────────────────────────────────────
let course = null;
let cards = null;
let assessments = {};
let progress = {};
let cardSession = { queue: [], current: 0, flipped: false, moduleId: null, label: '', confidence: null, lastCardCorrect: null };
let quizState = { answers: {}, confidence: {}, submitted: false };
let bundle = null;        // v3 bundle (loaded from bundle.json)
let concepts = { concepts: [] };
let adaptiveRules = {};
let learningPaths = { paths: [] };
let practicalApplications = {};
let glossary = [];
let speedRound = { queue: [], current: 0, results: [], startMs: 0, cardStartMs: 0, timerInterval: null };
let currentLessonId = null;

function saveProgress() {
  if (!course) return;
  localStorage.setItem('grove_progress_' + course.slug, JSON.stringify(progress));
}

function loadProgress() {
  if (!course) return;
  const saved = localStorage.getItem('grove_progress_' + course.slug);
  progress = saved ? JSON.parse(saved) : { lessons: {}, cards: {}, quizzes: {}, codeChallenges: {}, modchecks: {} };
  if (!progress.lessons)         progress.lessons         = {};
  if (!progress.cards)           progress.cards           = {};
  if (!progress.quizzes)         progress.quizzes         = {};
  if (!progress.codeChallenges)  progress.codeChallenges  = {};
  if (!progress.conceptMastery)  progress.conceptMastery  = {};
  if (!progress.modchecks)       progress.modchecks       = {};
  if (!progress.confidenceLog)   progress.confidenceLog   = { entries: [] };
  if (!progress.mistakeJournal)  progress.mistakeJournal  = { entries: [] };
  if (!progress.feynmanStore)    progress.feynmanStore    = {};
  if (!progress.sprintHistory)   progress.sprintHistory   = [];
  if (!progress.highlightStore)  progress.highlightStore  = {};
}

// ── FILE LOADING ───────────────────────────────────────────
function loadCourse(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      // Require v3 bundle (has version + course keys)
      if (data.version && data.course) {
        initFromBundle(data);
      } else {
        alert('⚠️ Plain course.json is not supported.\n\nBuild a bundle first:\n  node build-bundle.mjs <slug>\n\nThen load curriculum/<slug>/bundle.json');
        event.target.value = '';
      }
    } catch(err) {
      alert('Could not parse file: ' + err.message);
    }
  };
  reader.readAsText(file);
}

function initFromBundle(data) {
  bundle = data;
  course = data.course;
  concepts = data.concepts || { concepts: [] };
  adaptiveRules = data.adaptiveRules || {};
  learningPaths = data.learningPaths || { paths: [] };
  practicalApplications = data.practicalApplications || {};
  glossary = data.glossary || [];
  // Pre-populate assessments so no per-module file loading is needed
  Object.assign(assessments, data.quizzes || {});
  loadProgress();
  // Initialize SR on all cards and merge saved state
  cards = (data.cards || []).map(c => {
    const sr = { ease: 2.5, interval: 0, reviews: 0, lapses: 0, next_review: null, ...(c.sr || {}) };
    const saved = progress.cards[c.id];
    if (saved) Object.assign(sr, saved);
    return { ...c, sr };
  });
  cardSession = { queue: [], current: 0, flipped: false, moduleId: null, label: '', confidence: null, lastCardCorrect: null };
  buildSidebar();
  showView('plan');
  document.getElementById('course-meta').style.display = 'block';
  document.getElementById('load-prompt').style.display = 'none';
  const bundleBadge = document.getElementById('bundle-badge');
  if (bundleBadge) bundleBadge.style.display = '';
  const nprog = document.getElementById('nav-progress');
  const npath = document.getElementById('nav-paths');
  const ncode = document.getElementById('nav-code');
  const napps = document.getElementById('nav-applications');
  if (nprog) nprog.style.display = '';
  if (npath) npath.style.display = '';
  const hasChallenges = Object.values(data.codeChallenges || {}).some(m => m.challenges?.length > 0);
  if (ncode) ncode.style.display = hasChallenges ? '' : 'none';
  const hasApplications = Object.values(data.practicalApplications || {}).some(m => m.applications?.length > 0);
  if (napps) napps.style.display = hasApplications ? '' : 'none';
  const nglossary = document.getElementById('nav-glossary');
  if (nglossary) nglossary.style.display = glossary.length > 0 ? '' : 'none';
  const nnotes = document.getElementById('nav-notes');
  if (nnotes) nnotes.style.display = '';
  const nmistakes = document.getElementById('nav-mistakes');
  if (nmistakes) nmistakes.style.display = '';
  updateAdaptiveNavDots();
}

function loadCards(file) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      cards = data.cards || [];
      // Merge saved SR state (initialize SR if not present in source file)
      cards.forEach(c => {
        c.sr = { ease: 2.5, interval: 0, reviews: 0, lapses: 0, next_review: null, ...(c.sr || {}) };
        if (progress.cards[c.id]) Object.assign(c.sr, progress.cards[c.id]);
      });
      cardSession = { queue: [], current: 0, flipped: false, moduleId: null, label: '', confidence: null, lastCardCorrect: null };
      showView('cards');
    } catch(err) { alert('Could not parse cards.json'); }
  };
  reader.readAsText(file);
}

function loadQuiz(file, moduleId) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      assessments[moduleId] = JSON.parse(e.target.result);
      showQuiz(moduleId);
    } catch(err) { alert('Could not parse quiz file'); }
  };
  reader.readAsText(file);
}

// ── STATE-AWARE WRAPPERS (thread global state into pure functions) ────────────
function moduleProgress(m)      { return _moduleProgress(m, progress); }
function isLessonLocked(l)      { return _isLessonLocked(l, progress); }
function isModcheckUnlocked(id) { return _isModcheckUnlocked(id, { course, bundle, progress }); }
function computeNextSteps() {
  const nextSteps = _computeNextSteps({ course, bundle, cards, concepts, adaptiveRules, learningPaths, progress });
  nextSteps.nextLessons = reorderByStruggle(nextSteps.nextLessons, {
    mistakeJournal: progress.mistakeJournal,
    confidenceLog:  progress.confidenceLog,
  });
  return nextSteps;
}

function getLessonContext(lessonId) {
  for (const module of course?.modules || []) {
    const lesson = module.lessons?.find(item => item.id === lessonId);
    if (lesson) return { moduleId: module.id, moduleTitle: module.title, lesson };
  }
  return { moduleId: null, moduleTitle: null, lesson: null };
}

function logConfidenceAttempt(attempt) {
  progress.confidenceLog = recordConfidenceAttempt(progress.confidenceLog, attempt);
}

function logMistake(entry) {
  progress.mistakeJournal = recordMistake(progress.mistakeJournal, entry);
}

function resolveMistakeEntry(fingerprint) {
  progress.mistakeJournal = resolveMistake(progress.mistakeJournal, fingerprint);
  saveProgress();
  updateAdaptiveNavDots();
  renderMistakesView();
}

function resolveMistakesForSuccess(item) {
  progress.mistakeJournal = resolveMistakesForItem(progress.mistakeJournal, item);
}

function updateAdaptiveNavDots() {
  if (!course) return;
  const notesDot = document.getElementById('dot-notes');
  if (notesDot) notesDot.className = 'nav-dot' + (getNoteCount(course.slug) > 0 ? ' current' : '');

  const mistakeSummary = summarizeMistakeJournal(progress.mistakeJournal);
  const mistakesDot = document.getElementById('dot-mistakes');
  if (mistakesDot) mistakesDot.className = 'nav-dot' + (mistakeSummary.openCount > 0 ? ' current' : '');
}

function buildSessionPlan(nextSteps) {
  const nextLessons = (nextSteps.nextLessons || []).map(lesson => ({
    ...lesson,
    ...getLessonContext(lesson.id),
  }));
  return compileSessionPlan({
    learner: bundle?.learner ?? course?.learner ?? {},
    nextLessons,
    reviewQueue: nextSteps.reviewQueue || [],
    weakConcepts: nextSteps.weakConcepts || [],
    unlockedModchecks: nextSteps.unlockedModchecks || [],
    dueMistakes: getDueMistakes(progress.mistakeJournal),
  });
}

function renderConfidenceOptions(scope, id, selected = null) {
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

// ── MASTERY TRACKING ───────────────────────────────────────
function updateConceptMasteryFromQuiz(moduleId) {
  if (!bundle) return;
  const quiz = assessments[moduleId];
  if (!quiz) return;
  if (!progress.conceptMastery) progress.conceptMastery = {};
  progress.conceptMastery = masteryFromQuiz(progress.conceptMastery, quiz.questions, quizState.answers);
}

function updateConceptMasteryFromCard(card, quality) {
  if (!bundle) return;
  if (!progress.conceptMastery) progress.conceptMastery = {};
  progress.conceptMastery = masteryFromCard(
    progress.conceptMastery, card.concepts ?? [], quality, card.weight ?? 0.5
  );
}

function updateConceptMasteryFromCodeChallenge(moduleId, challengeId, testsPassed, testsTotal) {
  if (!bundle?.codeChallenges?.[moduleId]) return;
  const challenge = bundle.codeChallenges[moduleId].challenges?.find(c => c.id === challengeId);
  if (!challenge) return;
  if (!progress.conceptMastery) progress.conceptMastery = {};
  progress.conceptMastery = masteryFromCodeChallenge(
    progress.conceptMastery, challenge.concepts ?? [], testsPassed, testsTotal,
    challenge.pass_criteria ?? 0.70, challenge.weight ?? 1.0
  );
}

// ── ADAPTIVE VIEWS (Phase C) ─────────────────────────────
function renderProgress() {
  const main = document.getElementById('main');
  if (!bundle) {
    main.innerHTML = '<div class="card"><p>Load a bundle.json to see your progress.</p></div>';
    return;
  }

  const mastery      = progress.conceptMastery || {};
  const allLessons   = course.modules.flatMap(m => m.lessons || []);
  const doneLessons  = Object.keys(progress.lessons || {});
  const completedSet = new Set(doneLessons);

  const conceptList = (concepts.concepts || []).map(c => ({
    ...c,
    mastery:    mastery[c.id] ?? 0,
    introduced: (c.introduced_in || []).some(lid => completedSet.has(lid))
  }));
  const introduced  = conceptList.filter(c => c.introduced);
  const avgMastery  = introduced.length
    ? Math.round(introduced.reduce((s, c) => s + c.mastery, 0) / introduced.length * 100)
    : 0;
  const strongCount = introduced.filter(c => c.mastery >= 0.7).length;
  const weakCount   = introduced.filter(c => c.mastery  <  0.5).length;

  const moduleSections = (course.modules || []).map(m => {
    const mConcepts = conceptList.filter(c => (c.introduced_in || []).some(lid => m.lessons?.some(l => l.id === lid)));
    if (!mConcepts.length) return '';
    const items = mConcepts.map(c => {
      const pct   = Math.round(c.mastery * 100);
      const color = c.mastery >= 0.7 ? 'var(--accent)' : c.mastery >= 0.5 ? 'var(--warn)' : 'var(--danger)';
      const cls   = c.introduced ? '' : ' locked';
      return `
        <div class="mastery-card${cls}">
          <div style="font-size:13px;font-weight:500">${c.title}</div>
          <div style="font-size:11px;color:var(--muted);margin:2px 0">${pct}% mastery</div>
          <div class="mastery-bar-wrap">
            <div class="mastery-bar-fill" style="width:${pct}%;background:${color}"></div>
          </div>
        </div>
      `;
    }).join('');
    return `<h3 style="margin-top:1.5rem;margin-bottom:0.75rem">${m.title}</h3><div class="mastery-grid">${items}</div>`;
  }).join('');

  main.innerHTML = `
    <h1>My progress</h1>
    <div class="flex gap-8 items-center mb-4" style="flex-wrap:wrap">
      <span class="badge badge-green">${doneLessons.length}/${allLessons.length} lessons</span>
      <span class="badge badge-amber">${avgMastery}% avg mastery</span>
      <span class="badge badge-green">${strongCount} strong concepts</span>
      ${weakCount > 0 ? `<span class="badge badge-red">${weakCount} weak concepts</span>` : ''}
    </div>
    ${moduleSections}
  `;
}

function renderPaths() {
  const main = document.getElementById('main');
  if (!bundle) {
    main.innerHTML = '<div class="card"><p>Load a bundle.json to see learning paths.</p></div>';
    return;
  }
  const paths = learningPaths.paths || [];
  if (!paths.length) {
    main.innerHTML = '<div class="card"><h1>Learning paths</h1><p>No learning paths defined.</p></div>';
    return;
  }
  const selected = progress.selectedPath || null;
  const pathCards = paths.map(p => {
    const active = p.id === selected;
    return `
      <div class="module-card ${active ? 'path-active' : ''}" onclick="selectPath('${active ? '' : p.id}')">
        <div class="module-header">
          <span class="module-title">${p.title}</span>
          ${active ? `<span class="badge badge-green">Active</span>` : ''}
        </div>
        <div class="module-meta">${p.description || ''}</div>
        <div style="margin-top:8px;font-size:12px;color:var(--muted)">${(p.lessons||[]).length} lessons</div>
      </div>
    `;
  }).join('');
  main.innerHTML = `
    <h1>Learning paths</h1>
    <p class="text-muted">Select a path to focus your study. Click the active path to deselect.</p>
    <div class="module-grid" style="margin-top:1.5rem">
      ${pathCards}
    </div>
  `;
}

function selectPath(pathId) {
  progress.selectedPath = pathId || null;
  saveProgress();
  renderPaths();
}

// ── GLOSSARY ───────────────────────────────────────────────
function renderGlossaryView(query) {
  const main = document.getElementById('main');
  if (!glossary.length) {
    main.innerHTML = '<div class="card"><h1>Glossary</h1><p>No glossary available for this course.</p></div>';
    return;
  }
  const q = (query ?? '').trim();
  const terms = q ? glossarySearch(glossary, q) : glossaryListAll(glossary);

  // Group by first letter for the full (unfiltered) view
  const useGroups = !q;
  let contentHtml;
  if (useGroups) {
    const groups = {};
    for (const entry of terms) {
      const letter = entry.term[0].toUpperCase();
      if (!groups[letter]) groups[letter] = [];
      groups[letter].push(entry);
    }
    contentHtml = Object.keys(groups).sort().map(letter => `
      <div class="glossary-group">
        <div class="glossary-letter" id="glossary-${letter}">${letter}</div>
        ${groups[letter].map(e => `
          <div class="glossary-entry">
            <dt class="glossary-term">${e.term}</dt>
            <dd class="glossary-def">${e.definition}</dd>
          </div>
        `).join('')}
      </div>
    `).join('');
  } else {
    if (!terms.length) {
      contentHtml = `<p class="text-muted" style="margin-top:1rem">No terms match "<strong>${q}</strong>".</p>`;
    } else {
      contentHtml = terms.map(e => `
        <div class="glossary-entry">
          <dt class="glossary-term">${e.term}</dt>
          <dd class="glossary-def">${e.definition}</dd>
        </div>
      `).join('');
    }
  }

  main.innerHTML = `
    <h1>Glossary</h1>
    <p class="text-muted" style="margin-bottom:1rem">Domain vocabulary for this course — ${glossary.length} terms.</p>
    <div style="margin-bottom:1.5rem">
      <input
        id="glossary-search"
        type="search"
        placeholder="Search terms…"
        value="${q.replace(/"/g, '&quot;')}"
        oninput="renderGlossaryView(this.value)"
        style="width:100%;max-width:400px;padding:0.5rem 0.75rem;border:1px solid var(--border);border-radius:6px;font-size:14px;background:var(--surface);color:var(--text)"
        aria-label="Search glossary terms"
      >
    </div>
    <dl class="glossary-list" id="glossary-list">
      ${contentHtml}
    </dl>
  `;
}

// ── SIDEBAR ────────────────────────────────────────────────
function buildSidebar() {
  const nav = document.getElementById('module-nav');
  nav.innerHTML = '';
  (course.modules || []).forEach(m => {
    const done = moduleProgress(m);
    const btn = document.createElement('button');
    btn.className = 'nav-item';
    btn.id = 'nav-m-' + m.id;
    btn.onclick = () => showModule(m.id);
    btn.innerHTML = `<span class="nav-dot ${done === 100 ? 'done' : done > 0 ? 'current' : ''}"></span>${m.title}`;
    nav.appendChild(btn);
  });
}

function updateOverallProgress() {
  if (!course) return;
  const all = course.modules.flatMap(m => m.lessons || []);
  const done = all.filter(l => progress.lessons[l.id]).length;
  const pct = all.length ? Math.round((done / all.length) * 100) : 0;
  document.getElementById('pct').textContent = pct + '%';
  document.getElementById('progress-fill').style.width = pct + '%';
}

// ── VIEWS ──────────────────────────────────────────────────
function showView(view) {
  ['plan','cards','code','applications','notes','mistakes','progress','paths','glossary'].forEach(v => {
    const el = document.getElementById('nav-' + v);
    if (el) el.classList.toggle('active', v === view);
  });
  // Hide lesson-only overlays when navigating away
  const trigger = document.getElementById('notes-panel-trigger');
  if (trigger) trigger.style.display = 'none';
  const panel = document.getElementById('notes-panel');
  if (panel) panel.classList.remove('notes-panel-open');
  if (view === 'plan')     renderPlan();
  if (view === 'cards')    renderCards();
  if (view === 'code')     renderCodeView();
  if (view === 'applications') renderApplicationsView();
  if (view === 'notes')    renderNotesView();
  if (view === 'mistakes') renderMistakesView();
  if (view === 'progress') renderProgress();
  if (view === 'paths')    renderPaths();
  if (view === 'glossary') renderGlossaryView();
}

function showModule(moduleId) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const el = document.getElementById('nav-m-' + moduleId);
  if (el) el.classList.add('active');
  renderModule(moduleId);
}

// ── LEARNING PLAN ──────────────────────────────────────────
function renderPlan() {
  const m = document.getElementById('main');
  const lp = course.learning_plan || {};

  let adaptiveHtml = '';
  let masteryGateHtml = '';
  if (bundle) {
    const nextSteps = computeNextSteps();
    const { nextLessons, weakConcepts, reviewQueue, blockedByMastery, unlockedModchecks } = nextSteps;
    const completedCount = Object.keys(progress.lessons || {}).length;
    const dueMistakes = getDueMistakes(progress.mistakeJournal);
    const mistakeSummary = summarizeMistakeJournal(progress.mistakeJournal);
    const confidenceSummary = summarizeConfidenceLog(progress.confidenceLog);
    const sessionPlan = buildSessionPlan(nextSteps);

    const missionHtml = sessionPlan.blocks.length > 0 ? `
      <div class="card" style="margin-bottom:1rem;background:var(--surface-raised)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:0.75rem">
          <div>
            <h2 style="margin-bottom:0.25rem">Today's mission</h2>
            <p style="margin-bottom:0">${sessionPlan.totalMinutes}/${sessionPlan.budgetMinutes} min planned</p>
          </div>
          <span class="badge badge-gray">${sessionPlan.blocks.length} block${sessionPlan.blocks.length === 1 ? '' : 's'}</span>
        </div>
        <div class="insight-stack">
          ${sessionPlan.blocks.map(block => {
            const action = block.type === 'lesson'
              ? `<button class="btn btn-primary" onclick="showLesson('${block.lessonId}','${block.moduleId}')">Open lesson</button>`
              : block.type === 'card-review'
                ? `<button class="btn btn-primary" onclick="showView('cards')">Review cards</button>`
                : block.type === 'modcheck'
                  ? `<button class="btn btn-primary" onclick="showModcheck('${block.moduleId}')">Start check</button>`
                  : '';
            const detail = block.type === 'mistake-review'
              ? `${block.count} due misconception${block.count === 1 ? '' : 's'}`
              : block.type === 'card-review'
                ? `${block.count} due card${block.count === 1 ? '' : 's'}`
                : block.type === 'modcheck'
                  ? 'Checkpoint recall pass'
                  : 'Focused study block';
            return `
              <div class="insight-card">
                <div>
                  <div style="font-size:14px;font-weight:600">${block.title}</div>
                  <div class="text-muted">${detail}</div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <span class="badge badge-gray">${block.minutes} min</span>
                  ${action}
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>` : '';

    const journalHtml = (mistakeSummary.openCount > 0 || dueMistakes.length > 0) ? `
      <div class="card" style="margin-bottom:1rem;background:var(--danger-light);border-color:var(--danger)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:0.75rem">
          <h2 style="margin-bottom:0;color:var(--danger)">Mistake journal</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="badge badge-red">${mistakeSummary.openCount} open</span>
            ${mistakeSummary.dueCount > 0 ? `<span class="badge badge-amber">${mistakeSummary.dueCount} due now</span>` : ''}
            <button class="btn" onclick="showView('mistakes')" style="font-size:12px;padding:5px 10px">Open journal</button>
          </div>
        </div>
        <div class="insight-stack">
          ${dueMistakes.slice(0, 3).map(entry => `
            <div class="insight-card">
              <div>
                <div style="font-size:14px;font-weight:600">${entry.sourceType === 'challenge' ? 'Code challenge retry' : 'Quiz correction'}</div>
                <div class="text-muted">${escapeHtml((entry.prompt || '').slice(0, 90))}${(entry.prompt || '').length > 90 ? '…' : ''}</div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">
                ${(entry.conceptIds || []).slice(0, 2).map(conceptId => `<span class="badge badge-gray">${conceptId}</span>`).join('')}
              </div>
            </div>
          `).join('')}
          ${mistakeSummary.focusConceptIds.length ? `<div class="text-muted">Focus concepts: ${mistakeSummary.focusConceptIds.slice(0, 4).join(', ')}</div>` : ''}
        </div>
      </div>` : '';

    const calibrationHtml = confidenceSummary.total > 0 ? `
      <div class="card" style="margin-bottom:1rem;background:var(--accent-light);border-color:var(--accent)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:0.75rem">
          <h2 style="margin-bottom:0;color:var(--accent-text)">Confidence calibration</h2>
          <span class="badge badge-green">${confidenceSummary.total} logged</span>
        </div>
        <div class="insight-stack">
          <div class="insight-card">
            <div>
              <div style="font-size:14px;font-weight:600">High-confidence accuracy</div>
              <div class="text-muted">${confidenceSummary.accuracy.high === null ? 'No data yet' : Math.round(confidenceSummary.accuracy.high * 100) + '%'} · ${confidenceSummary.counts.high} attempts</div>
            </div>
            <span class="badge badge-gray">${confidenceSummary.overconfidentCount} overconfident misses</span>
          </div>
          <div class="insight-card">
            <div>
              <div style="font-size:14px;font-weight:600">Low-confidence wins</div>
              <div class="text-muted">${confidenceSummary.accuracy.low === null ? 'No data yet' : Math.round(confidenceSummary.accuracy.low * 100) + '%'} · ${confidenceSummary.counts.low} attempts</div>
            </div>
            <span class="badge badge-gray">${confidenceSummary.underconfidentCount} underconfident wins</span>
          </div>
          <div class="insight-card">
            <div>
              <div style="font-size:14px;font-weight:600">Medium-confidence accuracy</div>
              <div class="text-muted">${confidenceSummary.accuracy.medium === null ? 'No data yet' : Math.round(confidenceSummary.accuracy.medium * 100) + '%'} · ${confidenceSummary.counts.medium} attempts</div>
            </div>
            <span class="badge badge-gray">${confidenceSummary.overconfidentConceptIds.length ? confidenceSummary.overconfidentConceptIds.slice(0, 2).join(', ') : 'No hot spots yet'}</span>
          </div>
        </div>
      </div>` : '';

    // Recommended next — prefer unlocked modchecks over new lessons
    let nextHtml = '';
    if (unlockedModchecks.length > 0) {
      const mc = unlockedModchecks[0];
      nextHtml = `
        <div style="margin-bottom:${reviewQueue.length || weakConcepts.length ? '12px' : '0'}">
          <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px">Recommended next</div>
          <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--warn-light);border:1px solid var(--warn);border-radius:var(--radius);cursor:pointer" onclick="showModcheck('${mc.moduleId}')">
            <div style="width:32px;height:32px;border-radius:50%;background:var(--warn);color:white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;flex-shrink:0">✓?</div>
            <div style="flex:1">
              <div style="font-size:14px;font-weight:500;color:var(--text)">Module Check — ${mc.moduleTitle}</div>
              <div class="text-muted">${mc.modcheck.questions?.length ?? 0} recall questions · self-graded</div>
            </div>
            <span style="color:var(--warn)">&#8594;</span>
          </div>
        </div>`;
    } else if (nextLessons.length > 0) {
      const next = nextLessons[0];
      const mod  = course.modules.find(mod => mod.lessons?.some(l => l.id === next.id));
      nextHtml = `
        <div style="margin-bottom:${reviewQueue.length || weakConcepts.length ? '12px' : '0'}">
          <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px">Recommended next</div>
          <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--surface);border-radius:var(--radius);cursor:pointer" onclick="showLesson('${next.id}','${mod?.id || ''}')">
            <div style="width:32px;height:32px;border-radius:50%;background:var(--accent);color:white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;flex-shrink:0">${next.id}</div>
            <div style="flex:1">
              <div style="font-size:14px;font-weight:500;color:var(--text)">${next.title}</div>
              <div class="text-muted">${next.estimated_minutes}m &middot; difficulty ${next.difficulty ?? '&mdash;'}</div>
            </div>
            <span style="color:var(--accent)">&#8594;</span>
          </div>
        </div>`;
    } else if (completedCount === 0) {
      nextHtml = `<div style="margin-bottom:${reviewQueue.length || weakConcepts.length ? '12px' : '0'};padding:10px 12px;background:var(--surface);border-radius:var(--radius);font-size:14px;color:var(--muted)">Complete your first lesson to unlock personalized recommendations.</div>`;
    } else {
      nextHtml = `<div style="padding:10px 12px;background:var(--surface);border-radius:var(--radius);font-size:14px;font-weight:500;color:var(--accent-text)">All available lessons unlocked!</div>`;
    }

    const reviewHtml = reviewQueue.length > 0 ? `
      <div style="margin-bottom:${weakConcepts.length ? '12px' : '0'}">
        <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px">Cards due for review</div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--surface);border-radius:var(--radius)">
          <span style="font-size:14px;color:var(--text)">${reviewQueue.length} card${reviewQueue.length !== 1 ? 's' : ''} due today</span>
          <button class="btn btn-primary" onclick="showView('cards')" style="padding:6px 12px;font-size:13px">Review</button>
        </div>
      </div>` : '';
    const weakHtml = weakConcepts.length > 0 ? `
      <div>
        <div class="text-muted" style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px">Weak areas</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">${weakConcepts.slice(0, 6).map(c => `<span class="badge badge-amber" title="${Math.round((c.mastery||0)*100)}% mastery">${c.title}</span>`).join('')}</div>
      </div>` : '';
    masteryGateHtml = blockedByMastery.length > 0 ? `
      <div class="card" style="margin-bottom:1.5rem;background:var(--warn-light);border-color:var(--warn)">
        <h2 style="margin-bottom:12px;color:var(--warn)">Milestone gate</h2>
        ${blockedByMastery.map(l => `
        <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--surface);border-radius:var(--radius);margin-bottom:8px">
          <div style="width:32px;height:32px;border-radius:50%;background:var(--warn);color:white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;flex-shrink:0">&#128274;</div>
          <div style="flex:1">
            <div style="font-size:14px;font-weight:500;color:var(--text)">${l.title}</div>
            <div class="text-muted">Avg mastery ${Math.round(l.avgMastery*100)}% &mdash; need ${Math.round(l.threshold*100)}%</div>
          </div>
        </div>
        <p style="font-size:13px;color:var(--warn);margin:4px 0 0">Take the ${l.moduleName} quiz or review flashcards to unlock this milestone.</p>`).join('')}
      </div>` : '';
    adaptiveHtml = `${missionHtml}${journalHtml}${calibrationHtml}<div class="card" style="margin-bottom:1.5rem;background:var(--accent-light);border-color:var(--accent)">
      <h2 style="margin-bottom:12px;color:var(--accent-text)">What's next?</h2>
      ${nextHtml}${reviewHtml}${weakHtml}
    </div>`;
  }

  const flashcardRow = bundle ? '' : `
    <div class="card" style="margin-top:1rem">
      <div class="flex justify-between items-center">
        <div>
          <h3>Flashcard deck</h3>
          <p style="margin:0">Review all key concepts with spaced repetition</p>
        </div>
        <div>
          <button class="btn" onclick="document.getElementById('cards-input').click()">Load cards.json</button>
          <input type="file" id="cards-input" accept=".json" onchange="loadCards(this.files[0])" style="display:none">
        </div>
      </div>
    </div>`;

  m.innerHTML = `
    <h1>${course.topic}</h1>
    <p style="margin-bottom:1.5rem">${course.summary || ''}</p>
    <div class="flex gap-8 items-center mb-4" style="flex-wrap:wrap">
      <span class="badge badge-green">${course.total_lessons} lessons</span>
      <span class="badge badge-gray">${Math.round((course.total_estimated_hours || 0) * 60)} min total</span>
      <span class="badge badge-amber">${lp.suggested_schedule || ''}</span>
    </div>
    ${adaptiveHtml}${masteryGateHtml}
    <div class="module-grid">
      ${(course.modules || []).map(renderModuleCard).join('')}
    </div>
    ${flashcardRow}
  `;
  updateOverallProgress();
}

function renderModuleCard(m) {
  const pct = moduleProgress(m);
  const lessons = (m.lessons || []).map(l => {
    const locked  = isLessonLocked(l);
    const done    = !!progress.lessons[l.id];
    const handler = locked ? '' : `onclick="showLesson('${l.id}','${m.id}')"`;
    const lockIcon = locked
      ? `<span title="Complete prerequisites first" style="margin-left:auto;font-size:13px;opacity:0.5">🔒</span>`
      : `<span class="text-muted" style="margin-left:auto">${l.estimated_minutes}m</span>`;
    return `
    <li class="lesson-item${locked ? ' locked' : ''}" ${handler} style="${locked ? 'opacity:0.45;cursor:default;' : ''}">
      <div class="lesson-check ${done ? 'done' : ''}">
        ${done ? '✓' : ''}
      </div>
      <span>${l.title}</span>
      ${lockIcon}
    </li>
  `;
  }).join('');

  // Module check row — shown only when all lessons are complete
  const mc = bundle?.modchecks?.[m.id];
  const mcUnlocked = isModcheckUnlocked(m.id);
  const mcDone = !!progress.modchecks?.[m.id]?.done;
  const modcheckRow = mc && mcUnlocked ? `
    <li class="lesson-item modcheck-item" onclick="showModcheck('${m.id}')">
      <div class="lesson-check ${mcDone ? 'done' : ''}" style="border-color:var(--warn);${mcDone ? 'background:var(--accent);border-color:var(--accent)' : ''}">
        ${mcDone ? '✓' : ''}
      </div>
      <span>Module Check</span>
      <span style="margin-left:auto;font-size:12px;color:var(--warn)">${mcDone ? 'Done' : mc.questions?.length + 'Q'}</span>
    </li>` : '';

  return `
    <div class="module-card" onclick="toggleModule('${m.id}')">
      <div class="module-header">
        <span class="module-title">${m.id} · ${m.title}</span>
        <span class="badge ${pct===100?'badge-green':pct>0?'badge-amber':'badge-gray'}">${pct}%</span>
      </div>
      <div class="module-meta">${(m.lessons||[]).length} lessons · ${m.description || ''}</div>
      <ul class="lesson-list open" id="ll-${m.id}">${lessons}${modcheckRow}</ul>
    </div>
  `;
}

function toggleModule(id) {
  const el = document.getElementById('ll-' + id);
  if (el) el.classList.toggle('open');
}

function renderModule(moduleId) {
  const m = course.modules.find(x => x.id === moduleId);
  if (!m) return;
  const main = document.getElementById('main');
  const mc = bundle?.modchecks?.[moduleId];
  const mcUnlocked = isModcheckUnlocked(moduleId);
  const mcDone = !!progress.modchecks?.[moduleId]?.done;
  const cardSummary = buildCardModuleSummaries({ course, cards, progress }).find(summary => summary.moduleId === moduleId) || null;
  const moduleApplications = getPracticalApplicationsForModule(practicalApplications, moduleId);

  const flashcardSection = cardSummary ? `
    <div class="card card-sm flex justify-between items-center" style="margin-top:8px;${cardSummary.isReached ? '' : 'opacity:0.55;'}">
      <div>
        <div style="font-size:14px;font-weight:500">Module flashcards${cardSummary.isReached ? '' : ' 🔒'}</div>
        <div class="text-muted">${cardSummary.isReached
          ? `${cardSummary.dueCount} due now · ${cardSummary.totalCount} total · ${cardSummary.reviewedCount} reviewed`
          : 'Reach this module in the learning flow to unlock its deck'}</div>
      </div>
      ${cardSummary.isReached
        ? `<button class="btn ${cardSummary.dueCount > 0 ? 'btn-primary' : ''}" onclick="startCardSession('${moduleId}','${cardSummary.dueCount > 0 ? 'due' : 'all'}')">
            ${cardSummary.dueCount > 0 ? `Review ${cardSummary.dueCount} due` : 'Review module'}
          </button>`
        : ''}
    </div>`
    : '';

  const applicationsSection = moduleApplications.length ? `
    <div class="card card-sm flex justify-between items-center" style="margin-top:8px;cursor:pointer" onclick="renderApplicationsView('${moduleId}')">
      <div>
        <div style="font-size:14px;font-weight:500">Practical applications</div>
        <div class="text-muted">${moduleApplications.length} project idea${moduleApplications.length === 1 ? '' : 's'} for putting this module to work</div>
      </div>
      <button class="btn btn-primary" onclick="event.stopPropagation();renderApplicationsView('${moduleId}')">Open ideas</button>
    </div>` : '';

  const modcheckSection = mc ? `
    <div class="card card-sm flex justify-between items-center" style="${mcUnlocked ? 'cursor:pointer;' : 'opacity:0.45;'}" ${mcUnlocked ? `onclick="showModcheck('${moduleId}')"` : ''}>
      <div>
        <div style="font-size:14px;font-weight:500">Module Check ${mcUnlocked ? '' : '🔒'}</div>
        <div class="text-muted">${mcUnlocked
          ? (mcDone ? 'Completed ✓' : mc.questions?.length + ' recall questions · self-graded')
          : 'Complete all lessons to unlock'}</div>
      </div>
      ${mcUnlocked ? `<button class="btn ${mcDone ? '' : 'btn-primary'}" onclick="event.stopPropagation();showModcheck('${moduleId}')">
        ${mcDone ? 'Review' : 'Start'}
      </button>` : ''}
    </div>` : '';

  main.innerHTML = `
    <div class="flex items-center gap-8 mb-4">
      <h1>${m.title}</h1>
      <span class="badge badge-gray">${moduleProgress(m)}%</span>
    </div>
    <p>${m.description}</p>
    <h2 style="margin-top:1.5rem">Learning objectives</h2>
    <ul style="padding-left:1.4rem;margin-bottom:1.5rem">
      ${(m.objectives||[]).map(o => `<li style="font-size:14px;margin-bottom:4px">${o}</li>`).join('')}
    </ul>
    <h2>Lessons</h2>
    <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:1.5rem">
      ${(m.lessons||[]).map(l => {
        const locked = isLessonLocked(l);
        const done   = !!progress.lessons[l.id];
        return `
        <div class="card card-sm flex justify-between items-center" style="${locked ? 'opacity:0.45;cursor:default;' : 'cursor:pointer;'}" ${locked ? '' : `onclick="showLesson('${l.id}','${m.id}')"`}>
          <div class="flex items-center gap-8">
            <div class="lesson-check ${done?'done':''}">${done?'✓':''}</div>
            <div>
              <div style="font-size:14px;font-weight:500">${l.title}</div>
              <div class="text-muted">${l.type} · ${l.estimated_minutes} min${locked ? ' · 🔒 locked' : ''}</div>
            </div>
          </div>
          <span>${locked ? '' : '→'}</span>
        </div>
      `;
      }).join('')}
    </div>
    ${flashcardSection}
    ${applicationsSection}
    ${modcheckSection}
    ${m.has_assessment ? `
      <div class="card card-sm flex justify-between items-center" style="margin-top:8px">
        <div>
          <div style="font-size:14px;font-weight:500">Module assessment</div>
          <div class="text-muted">${progress.quizzes[moduleId] ? 'Score: ' + progress.quizzes[moduleId].score + '%' : 'Not yet taken'}</div>
        </div>
        <div>
          <button class="btn btn-primary" onclick="promptQuiz('${moduleId}')">
            ${progress.quizzes[moduleId] ? 'Retake' : 'Take quiz'}
          </button>
        </div>
      </div>
    ` : ''}
  `;
}

function renderApplicationsView(moduleId = null) {
  const main = document.getElementById('main');
  if (!bundle) {
    main.innerHTML = '<div class="card"><p>Load a bundle.json to see practical applications.</p></div>';
    return;
  }

  const summaries = summarizePracticalApplications(course, practicalApplications);
  const scopedSummaries = moduleId ? summaries.filter(summary => summary.moduleId === moduleId) : summaries;
  const scopedApplications = moduleId && practicalApplications[moduleId]
    ? { [moduleId]: practicalApplications[moduleId] }
    : practicalApplications;

  if (!scopedSummaries.length) {
    main.innerHTML = '<div class="card"><h1>Practical applications</h1><p class="text-muted">No practical application ideas found in this bundle.</p></div>';
    return;
  }

  const rows = flattenPracticalApplications(course, scopedApplications);

  const cardsHtml = rows.map(({ moduleId: applicationModuleId, moduleTitle, application }) => `
    <div class="module-card" onclick="showPracticalApplication('${applicationModuleId}','${application.id}')" style="cursor:pointer">
      <div class="module-header">
        <span class="module-title" style="font-size:14px">${application.title}</span>
        <span class="badge badge-${application.type === 'project' || application.type === 'implementation' ? 'green' : 'amber'}">${application.type}</span>
      </div>
      <div class="module-meta">${moduleTitle} · ${application.estimated_minutes} min · difficulty ${application.difficulty}</div>
      <p style="margin:10px 0 0">${application.summary}</p>
    </div>
  `).join('');

  main.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:0.75rem">
      <div>
        <h1>Practical applications</h1>
        <p class="text-muted">Move from understanding to shipping something concrete: tools, workflows, artifacts, or small standalone projects.</p>
      </div>
      ${moduleId ? `<button class="btn" onclick="showModule('${moduleId}')">← Back to module</button>` : ''}
    </div>
    <div class="flex gap-8 items-center mb-4" style="flex-wrap:wrap">
      <span class="badge badge-green">${rows.length} ideas</span>
      <span class="badge badge-gray">${scopedSummaries.length} module${scopedSummaries.length === 1 ? '' : 's'}</span>
    </div>
    <div class="module-grid" style="margin-top:1.5rem">${cardsHtml}</div>
  `;
}

function renderNotesView() {
  const main = document.getElementById('main');
  if (!bundle || !course) {
    main.innerHTML = '<div class="card"><p>Load a bundle.json to see your notes.</p></div>';
    return;
  }

  const allNotes = getAllNotes(course.slug);

  if (!allNotes.length) {
    main.innerHTML = `
      <div class="card" style="text-align:center;padding:2.5rem">
        <h1 style="margin-bottom:0.5rem">My notes</h1>
        <p class="text-muted">You haven't taken any notes yet. Open a lesson and start writing in the notes area below the content.</p>
      </div>
    `;
    return;
  }

  // Build a lookup of lessonId → {lesson, module}
  const lessonIndex = {};
  course.modules.forEach(m => {
    (m.lessons || []).forEach(l => { lessonIndex[l.id] = { lesson: l, module: m }; });
  });

  // Group notes by module
  const byModule = {};
  allNotes.forEach(note => {
    const entry = lessonIndex[note.lessonId];
    const moduleId = entry?.module?.id || '__unknown__';
    const moduleTitle = entry?.module?.title || 'Unknown module';
    if (!byModule[moduleId]) byModule[moduleId] = { moduleTitle, notes: [] };
    byModule[moduleId].notes.push({ ...note, lessonTitle: entry?.lesson?.title || note.lessonId });
  });

  const formatDate = iso => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  const groupsHtml = Object.entries(byModule).map(([moduleId, group]) => `
    <div style="margin-bottom:2rem">
      <h3 style="font-size:14px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:0.75rem">${group.moduleTitle}</h3>
      ${group.notes.map(n => `
        <div class="card" style="margin-bottom:1rem">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:0.5rem">
            <button class="btn" style="font-size:12px;padding:4px 10px" onclick="showLesson('${n.lessonId}','${moduleId}')">${n.lessonTitle}</button>
            <span style="font-size:12px;color:var(--muted)">${formatDate(n.savedAt)}</span>
          </div>
          <div id="notes-view-text-${n.lessonId}" class="notes-rendered">${renderMarkdownNote(n.text)}</div>
        </div>
      `).join('')}
    </div>
  `).join('');

  main.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:1rem">
      <div>
        <h1>My notes</h1>
        <p class="text-muted">${allNotes.length} note${allNotes.length === 1 ? '' : 's'} across ${Object.keys(byModule).length} module${Object.keys(byModule).length === 1 ? '' : 's'}</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <input id="notes-filter" type="search" placeholder="Filter notes…"
          style="padding:6px 10px;border:1px solid var(--border);border-radius:6px;font-size:13px;background:var(--surface);color:var(--text);width:180px"
          oninput="filterNotes(this.value)">
        <button class="btn" style="font-size:12px;padding:5px 10px" onclick="exportNotes('md')">Export .md</button>
        <button class="btn" style="font-size:12px;padding:5px 10px" onclick="exportNotes('json')">Export .json</button>
      </div>
    </div>
    <div id="notes-groups">${groupsHtml}</div>
  `;
}

function renderMistakesView() {
  const main = document.getElementById('main');
  if (!bundle || !course) {
    main.innerHTML = '<div class="card"><p>Load a bundle.json to see the mistake journal.</p></div>';
    return;
  }

  const entries = [...(progress.mistakeJournal?.entries || [])];
  const openEntries = entries.filter(entry => entry.status !== 'resolved');
  const resolvedEntries = entries.filter(entry => entry.status === 'resolved').slice(-5).reverse();
  const summary = summarizeMistakeJournal(progress.mistakeJournal);

  if (!entries.length) {
    main.innerHTML = `
      <div class="card" style="text-align:center;padding:2.5rem">
        <h1 style="margin-bottom:0.5rem">Mistake journal</h1>
        <p class="text-muted">No mistakes logged yet. Wrong quiz answers, hard flashcards, and failed code challenge submissions will appear here.</p>
      </div>
    `;
    return;
  }

  const openHtml = openEntries.length ? openEntries.map(entry => `
    <div class="card" style="margin-bottom:1rem">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:0.75rem">
        <div>
          <h3 style="margin-bottom:0.25rem">${entry.sourceType === 'challenge' ? 'Code challenge retry' : entry.sourceType === 'card' ? 'Flashcard review' : 'Quiz correction'}</h3>
          <div class="text-muted">${entry.moduleId || 'General'} · ${entry.itemId}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <span class="badge badge-red">${entry.attempts} attempt${entry.attempts === 1 ? '' : 's'}</span>
          <span class="badge badge-amber">Due ${new Date(entry.dueAt).toLocaleDateString()}</span>
        </div>
      </div>
      <p style="margin-bottom:0.5rem;color:var(--text)">${escapeHtml(entry.prompt || '')}</p>
      <div class="insight-stack" style="margin-bottom:0.75rem">
        <div class="insight-card">
          <div>
            <div style="font-size:13px;font-weight:600">Your last answer</div>
            <div class="text-muted">${escapeHtml(entry.learnerAnswer || 'No answer')}</div>
          </div>
        </div>
        <div class="insight-card">
          <div>
            <div style="font-size:13px;font-weight:600">Correct answer</div>
            <div class="text-muted">${escapeHtml(entry.correctAnswer || 'See source')}</div>
          </div>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${(entry.conceptIds || []).map(conceptId => `<span class="badge badge-gray">${conceptId}</span>`).join('')}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn" onclick="openMistakeSource('${entry.fingerprint}')">Open source</button>
          <button class="btn btn-primary" onclick="resolveMistakeEntry('${entry.fingerprint}')">Mark resolved</button>
        </div>
      </div>
    </div>
  `).join('') : '<p class="text-muted">No open mistakes.</p>';

  const resolvedHtml = resolvedEntries.length ? resolvedEntries.map(entry => `
    <div class="insight-card">
      <div>
        <div style="font-size:13px;font-weight:600">${entry.itemId}</div>
        <div class="text-muted">Resolved ${entry.resolvedAt ? new Date(entry.resolvedAt).toLocaleDateString() : ''}</div>
      </div>
      <span class="badge badge-green">resolved</span>
    </div>
  `).join('') : '<p class="text-muted">No resolved items yet.</p>';

  main.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:1rem">
      <div>
        <h1>Mistake journal</h1>
        <p class="text-muted">A running list of misconceptions and failed attempts that still need reinforcement.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <span class="badge badge-red">${summary.openCount} open</span>
        <span class="badge badge-amber">${summary.dueCount} due now</span>
      </div>
    </div>
    <div class="card" style="margin-bottom:1rem;background:var(--surface-raised)">
      <h2 style="margin-bottom:0.5rem">Focus concepts</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${summary.focusConceptIds.length ? summary.focusConceptIds.slice(0, 6).map(conceptId => `<span class="badge badge-gray">${conceptId}</span>`).join('') : '<span class="text-muted">No concept tags yet.</span>'}
      </div>
    </div>
    ${openHtml}
    <div class="card">
      <h2 style="margin-bottom:0.75rem">Recently resolved</h2>
      <div class="insight-stack">${resolvedHtml}</div>
    </div>
  `;
}

function openMistakeSource(fingerprint) {
  const entry = progress.mistakeJournal?.entries?.find(item => item.fingerprint === fingerprint);
  if (!entry) return;
  if (entry.sourceType === 'challenge') {
    showChallenge(entry.moduleId, entry.itemId);
    return;
  }
  if (entry.sourceType === 'card') {
    startCardSession(entry.moduleId, 'all');
    return;
  }
  showQuiz(entry.moduleId);
}

function exportNotes(format) {
  if (!course) return;
  const allNotes = getAllNotes(course.slug);
  if (!allNotes.length) return;

  const groups = groupNotesByModule(course, allNotes);
  let content, filename, mime;

  if (format === 'md') {
    content = formatNotesAsMarkdown(course.title, course.slug, groups);
    filename = `${course.slug}-notes.md`;
    mime = 'text/markdown';
  } else {
    content = formatNotesAsJson(course.slug, allNotes, groups);
    filename = `${course.slug}-notes.json`;
    mime = 'application/json';
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

function filterNotes(query) {
  const q = query.toLowerCase();
  document.querySelectorAll('[id^="notes-view-text-"]').forEach(el => {
    const card = el.closest('.card');
    if (!card) return;
    const text = el.textContent.toLowerCase();
    const lessonLabel = card.querySelector('button')?.textContent?.toLowerCase() || '';
    card.style.display = (text.includes(q) || lessonLabel.includes(q)) ? '' : 'none';
  });
  // Hide empty module groups
  document.querySelectorAll('#notes-groups > div').forEach(group => {
    const visible = [...group.querySelectorAll('.card')].some(c => c.style.display !== 'none');
    group.style.display = visible ? '' : 'none';
  });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showPracticalApplication(moduleId, applicationId) {
  const summary = summarizePracticalApplications(course, practicalApplications).find(item => item.moduleId === moduleId);
  const application = summary?.applications.find(item => item.id === applicationId);
  if (!summary || !application) return;

  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const navApplications = document.getElementById('nav-applications');
  if (navApplications) navApplications.classList.add('active');

  const list = items => (items?.length
    ? `<ul style="padding-left:1.4rem;margin-top:0.75rem">${items.map(item => `<li style="font-size:14px;margin-bottom:6px">${item}</li>`).join('')}</ul>`
    : '<p class="text-muted" style="margin-top:0.75rem">None listed.</p>');

  const lessonLinks = (application.lesson_refs ?? []).map(lessonId => {
    const module = course.modules.find(courseModule => courseModule.lessons?.some(lesson => lesson.id === lessonId));
    const lesson = module?.lessons?.find(item => item.id === lessonId);
    if (!lesson || !module) return lessonId;
    return `<button class="btn" style="font-size:12px;padding:5px 10px" onclick="showLesson('${lessonId}','${module.id}')">${lesson.title}</button>`;
  }).join('');

  const main = document.getElementById('main');
  main.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:0.5rem">
      <button class="btn" onclick="renderApplicationsView('${moduleId}')" style="font-size:12px;padding:5px 10px">← Back to applications</button>
      <span class="badge badge-${application.type === 'project' || application.type === 'implementation' ? 'green' : 'amber'}">${application.type}</span>
    </div>
    <div class="flex items-center gap-8 mb-4" style="flex-wrap:wrap">
      <h1>${application.title}</h1>
      <span class="badge badge-gray">${summary.moduleTitle}</span>
      <span class="badge badge-gray">${application.estimated_minutes} min</span>
      <span class="badge badge-gray">difficulty ${application.difficulty}</span>
    </div>
    <p>${application.summary}</p>
    <div class="card">
      <h2>Build brief</h2>
      <p>${application.prompt}</p>
      <h3>Deliverable</h3>
      <p>${application.deliverable}</p>
      ${(application.tools ?? []).length ? `<h3>Suggested tools</h3><div style="display:flex;gap:8px;flex-wrap:wrap">${application.tools.map(tool => `<span class="badge badge-gray">${tool}</span>`).join('')}</div>` : ''}
      ${(application.lesson_refs ?? []).length ? `<h3 style="margin-top:1rem">Anchor lessons</h3><div style="display:flex;gap:8px;flex-wrap:wrap">${lessonLinks}</div>` : ''}
    </div>
    <div class="card">
      <h2>Suggested steps</h2>
      ${list(application.steps)}
    </div>
    <div class="card">
      <h2>Success criteria</h2>
      ${list(application.success_criteria)}
    </div>
    ${(application.extension_ideas ?? []).length ? `
      <div class="card">
        <h2>Extension ideas</h2>
        ${list(application.extension_ideas)}
      </div>` : ''}
  `;
}

// ── LESSON READER ──────────────────────────────────────────
function showLesson(lessonId, moduleId) {
  const m = course.modules.find(x => x.id === moduleId);
  const l = m?.lessons.find(x => x.id === lessonId);
  if (!l) return;
  if (isLessonLocked(l)) {
    const prereqTitles = (l.prerequisites || []).map(pid => {
      for (const mod of course.modules) {
        const found = mod.lessons?.find(x => x.id === pid);
        if (found) return found.title;
      }
      return pid;
    }).join(', ');
    alert(`🔒 This lesson is locked.\n\nComplete first: ${prereqTitles}`);
    return;
  }

  const allLessons = course.modules.flatMap(mod => mod.lessons || []);
  const idx = allLessons.findIndex(x => x.id === lessonId);
  const prev = idx > 0 ? allLessons[idx-1] : null;
  const next = idx < allLessons.length-1 ? allLessons[idx+1] : null;

  // Feynman data — computed before innerHTML so we can embed in template
  const teachedConceptTitles = (l.teaches_concepts ?? []).map(cid => {
    const c = concepts.concepts.find(x => x.id === cid);
    return c?.title ?? cid;
  });
  const feynmanEntry = getFeynmanEntry(progress.feynmanStore, { slug: course.slug, lessonId });
  const feynmanText  = feynmanEntry?.text ?? '';

  const main = document.getElementById('main');
  main.innerHTML = `
    <div class="flex items-center gap-8 mb-4" style="flex-wrap:wrap">
      <span class="badge badge-gray">${m.title}</span>
      <span class="badge badge-gray">${l.type}</span>
      <span class="text-muted">${l.estimated_minutes} min</span>
    </div>
    <h1 style="margin-bottom:1rem">${l.title}</h1>

    <div id="lesson-body" class="card lesson-content">
      ${(bundle?.lessons?.[lessonId]) ? simpleMarkdown(bundle.lessons[lessonId]) : `
      <div style="text-align:center;color:var(--muted);padding:2rem">
        <p>Load the lesson file to read it.</p>
        <button class="btn mt-4" onclick="document.getElementById('lesson-file-input').click()">
          Load ${lessonId}.md
        </button>
        <input type="file" id="lesson-file-input" accept=".md" onchange="loadLessonFile(event,'${lessonId}','${moduleId}')" style="display:none">
      </div>`}
    </div>

    <div class="lesson-note-section">
      <div class="lesson-note-header">
        <span class="lesson-note-label">Notes</span>
        <span class="lesson-note-saved" id="note-saved-indicator"></span>
      </div>
      ${noteToolbarHTML('lesson-note-area')}
      <textarea
        id="lesson-note-area"
        class="lesson-note-area"
        placeholder="Write notes for this lesson…"
        rows="5"
      ></textarea>
    </div>

    <div class="lesson-nav">
      <div>${prev ? `<button class="btn" onclick="showLesson('${prev.id}','${getModuleForLesson(prev.id)}')">← ${prev.title}</button>` : ''}</div>
      <div class="flex gap-8">
        ${!progress.lessons[lessonId] ? `<button class="btn btn-primary" onclick="markDone('${lessonId}','${moduleId}')">Mark complete ✓</button>` : `<span class="badge badge-green">Completed ✓</span>`}
        ${next ? `<button class="btn" onclick="showLesson('${next.id}','${getModuleForLesson(next.id)}')">Next →</button>` : ''}
      </div>
    </div>

    <div class="feynman-section" id="feynman-section">
      <div class="feynman-header">
        <h3>Feynman test</h3>
        <p class="text-muted">Explain this lesson in your own words — without looking back.</p>
        <span id="feynman-saved" class="lesson-note-saved"></span>
      </div>
      <textarea id="feynman-area" class="feynman-textarea" placeholder="Teach this lesson from memory…" rows="6"></textarea>
      <div class="feynman-actions">
        <button class="btn" onclick="saveFeynmanText('${lessonId}')">Save explanation</button>
        ${teachedConceptTitles.length ? `<button class="btn" onclick="feynmanReveal('${lessonId}','${moduleId}')">Reveal key concepts</button>` : ''}
      </div>
      <div id="feynman-reveal" style="display:none" class="feynman-reveal"></div>
    </div>
  `;
  if (bundle?.lessons?.[lessonId]) highlightLessonCode();
  currentLessonId = lessonId;
  reapplyHighlights(lessonId);
  // Show the sticky notes panel trigger
  const trigger = document.getElementById('notes-panel-trigger');
  if (trigger) trigger.style.display = 'flex';
  // Wire note textarea (must happen after innerHTML is set)
  const noteArea = document.getElementById('lesson-note-area');
  const noteIndicator = document.getElementById('note-saved-indicator');
  if (noteArea) {
    noteArea.value = loadNote(course.slug, lessonId);
    let _saveTimer;
    noteArea.addEventListener('input', () => {
      saveNote(course.slug, lessonId, noteArea.value);
      if (noteIndicator) {
        noteIndicator.textContent = 'Saved';
        clearTimeout(_saveTimer);
        _saveTimer = setTimeout(() => { noteIndicator.textContent = ''; }, 1500);
      }
      // Refresh notes nav dot if notes view has been visited
      const nnotes = document.getElementById('nav-notes');
      if (nnotes) nnotes.style.display = '';
      updateAdaptiveNavDots();
    });
  }

  // Wire sticky notes panel textarea to the same storage as the lesson note area
  const panelArea = document.getElementById('notes-panel-area');
  if (panelArea) {
    panelArea.value = loadNote(course.slug, lessonId);
    panelArea.addEventListener('input', () => {
      saveNote(course.slug, lessonId, panelArea.value);
      if (noteArea) noteArea.value = panelArea.value;
      if (noteIndicator) {
        noteIndicator.textContent = 'Saved';
        setTimeout(() => { noteIndicator.textContent = ''; }, 1500);
      }
      updateAdaptiveNavDots();
    });
  }

  // Restore previously saved Feynman explanation
  const feynmanArea = document.getElementById('feynman-area');
  if (feynmanArea && feynmanText) feynmanArea.value = feynmanText;
}

function loadLessonFile(event, lessonId, moduleId) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const body = document.getElementById('lesson-body');
    if (body) {
      body.innerHTML = simpleMarkdown(e.target.result);
      highlightLessonCode();
    }
  };
  reader.readAsText(file);
}

function getModuleForLesson(lessonId) {
  const m = course.modules.find(mod => mod.lessons?.some(l => l.id === lessonId));
  return m?.id || '';
}

function markDone(lessonId, moduleId) {
  progress.lessons[lessonId] = { date: new Date().toISOString() };
  saveProgress();
  buildSidebar();
  updateOverallProgress();
  showLesson(lessonId, moduleId);
}

// ── MODULE CHECK ───────────────────────────────────────────
function showModcheck(moduleId) {
  const mc = bundle?.modchecks?.[moduleId];
  if (!mc) return;
  if (!isModcheckUnlocked(moduleId)) {
    alert('Complete all lessons in this module first.');
    return;
  }

  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const navM = document.getElementById('nav-m-' + moduleId);
  if (navM) navM.classList.add('active');

  const main = document.getElementById('main');
  const done = !!progress.modchecks?.[moduleId]?.done;
  const hasMCQ = mc.questions.some(q => q.type === 'mcq');
  const subtitle = hasMCQ
    ? `${mc.questions.length} questions · Multiple choice auto-scored; short-answer keyword-checked.`
    : `${mc.questions.length} recall questions · Type your answer, then submit to check it.`;

  const rows = mc.questions.map((q, i) => {
    const qText   = q.question ?? q.q ?? '';
    const qAnswer = q.answer ?? q.a ?? '';

    if (q.type === 'mcq' && q.options) {
      const opts = Object.entries(q.options).map(([k, v]) => `
        <div class="option" id="mcopt-${moduleId}-${q.id}-${k}"
          onclick="selectModcheckOption('${moduleId}','${q.id}','${k}','${q.correct}')">
          <span class="option-key">${k}</span> ${v}
        </div>`).join('');
      return `
    <div class="modcheck-q" id="mcq-${moduleId}-${q.id}">
      <div class="question-text">${i + 1}. ${qText}</div>
      <div class="option-list">${opts}</div>
      <div class="explanation" id="mcexp-${moduleId}-${q.id}">${q.explanation || ''}</div>
    </div>`;
    }

    // Open-ended (keyword-checked)
    return `
    <div class="modcheck-q" id="mcq-${moduleId}-${q.id}">
      <div class="question-text">${i + 1}. ${qText}</div>
      <textarea class="modcheck-textarea" id="mcta-${moduleId}-${q.id}" placeholder="Type your answer here…" rows="3"></textarea>
      <div class="modcheck-self-score" id="mcs-${moduleId}-${q.id}">
        <button class="btn btn-primary" style="font-size:12px;padding:5px 12px" onclick="checkModcheckAnswer('${moduleId}','${q.id}')">Check answer</button>
      </div>
      <div class="modcheck-feedback" id="mcfb-${moduleId}-${q.id}"></div>
      <div class="modcheck-answer" id="mca-${moduleId}-${q.id}">
        <strong>Answer:</strong> ${qAnswer}
      </div>
    </div>`;
  }).join('');

  main.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem">
      <button class="btn" onclick="showModule('${moduleId}')" style="font-size:12px;padding:5px 10px">← Back to module</button>
      ${done ? `<div style="display:flex;gap:8px;align-items:center"><span class="badge badge-green">Previously completed ✓</span><button class="btn" style="font-size:12px;padding:5px 10px" onclick="retakeModcheck('${moduleId}')">↺ Retake</button></div>` : ''}
    </div>
    <h1>${mc.title}</h1>
    <p class="text-muted">${subtitle}</p>
    <div style="margin-top:1.5rem">${rows}</div>
    <div class="btn-row">
      <button class="btn btn-primary" id="mc-submit-btn" onclick="submitModcheck('${moduleId}')">Mark complete</button>
    </div>
    <div id="mc-result-${moduleId}" style="margin-top:1rem;display:none"></div>
  `;

  // Restore scores already saved in this session
  const saved = progress.modchecks?.[moduleId]?.scores || {};
  Object.entries(saved).forEach(([qId, correct]) => {
    const q = mc.questions.find(x => x.id === qId);
    if (q?.type === 'mcq') {
      // Re-apply MCQ highlight — we don't know which option was picked, just mark border
      applyModcheckScore(moduleId, qId, correct, false);
    } else {
      applyModcheckScore(moduleId, qId, correct, false);
    }
  });
}

function selectModcheckOption(moduleId, qId, selected, correct) {
  const isCorrect = selected === correct;
  scoreModcheckQ(moduleId, qId, isCorrect);

  // Highlight all options: green for correct, red for wrong selection
  const q = bundle?.modchecks?.[moduleId]?.questions.find(x => x.id === qId);
  Object.keys(q?.options ?? {}).forEach(k => {
    const el = document.getElementById(`mcopt-${moduleId}-${qId}-${k}`);
    if (!el) return;
    el.style.pointerEvents = 'none';
    if (k === correct) {
      el.style.borderColor = 'var(--accent)';
      el.style.background  = 'var(--accent-light, #e8f5e9)';
    } else if (k === selected) {
      el.style.borderColor = 'var(--danger)';
      el.style.background  = 'var(--danger-light, #fdecea)';
    }
  });

  // Show explanation
  const expEl = document.getElementById(`mcexp-${moduleId}-${qId}`);
  if (expEl && q?.explanation) expEl.classList.add('show');
}

function toggleModcheckAnswer(moduleId, qId) {
  const el = document.getElementById(`mca-${moduleId}-${qId}`);
  if (el) el.classList.toggle('show');
}

function checkModcheckAnswer(moduleId, qId) {
  const q = bundle?.modchecks?.[moduleId]?.questions.find(x => x.id === qId);
  if (!q) return;

  const textarea = document.getElementById(`mcta-${moduleId}-${qId}`);
  const userText = textarea?.value?.trim() ?? '';
  if (!userText) { alert('Please write an answer first.'); return; }

  const isCorrect = scoreOpenAnswer(userText, q.answer ?? q.a ?? '');

  if (textarea) textarea.disabled = true;

  const scoreEl = document.getElementById(`mcs-${moduleId}-${qId}`);
  if (scoreEl) {
    scoreEl.dataset.restored = '1';
    scoreEl.innerHTML = `
      <span style="font-size:12px;color:var(--text-muted)">Override:</span>
      <button class="btn" style="font-size:12px;padding:4px 10px;border-color:var(--accent);color:var(--accent-text)" onclick="overrideModcheckScore('${moduleId}','${qId}',true)">✓ Got it</button>
      <button class="btn" style="font-size:12px;padding:4px 10px;border-color:var(--danger);color:var(--danger)" onclick="overrideModcheckScore('${moduleId}','${qId}',false)">✗ Missed</button>
    `;
  }

  const fbEl = document.getElementById(`mcfb-${moduleId}-${qId}`);
  if (fbEl) {
    fbEl.textContent = isCorrect ? '✓ Looks right — good answer!' : '✗ Not quite — review the full answer';
    fbEl.style.color = isCorrect ? 'var(--accent)' : 'var(--danger)';
    fbEl.classList.add('show');
  }

  const ansEl = document.getElementById(`mca-${moduleId}-${qId}`);
  if (ansEl) ansEl.classList.add('show');

  scoreModcheckQ(moduleId, qId, isCorrect);
}

function scoreOpenAnswer(userText, correctAnswer) {
  const STOP = new Set([
    'a','an','the','is','are','was','were','be','been','being','have','has','had',
    'do','does','did','will','would','could','should','may','might','must','shall',
    'can','it','its','this','that','these','those','i','we','you','he','she','they',
    'me','us','him','her','them','my','our','your','his','their','what','which','who',
    'when','where','why','how','all','each','every','both','few','more','most','other',
    'some','such','no','nor','not','only','same','so','than','too','very','just','but',
    'and','or','for','of','to','in','on','at','by','with','from','as','into','through',
    'about','between','after','before','up','out','if','then','because','while',
    'although','however','therefore','also','any','use','used','using'
  ]);
  const tokenize = (str) => str.toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2 && !STOP.has(w));

  const answerTokens = tokenize(correctAnswer);
  if (answerTokens.length === 0) return true;

  const userTokenSet = new Set(tokenize(userText));
  const matched = answerTokens.filter(t => userTokenSet.has(t)).length;
  return matched >= 2 || (matched / answerTokens.length) >= 0.30;
}

function overrideModcheckScore(moduleId, qId, correct) {
  scoreModcheckQ(moduleId, qId, correct);
  const fbEl = document.getElementById(`mcfb-${moduleId}-${qId}`);
  if (fbEl) {
    fbEl.textContent = correct ? '✓ Marked correct' : '✗ Marked missed';
    fbEl.style.color = correct ? 'var(--accent)' : 'var(--danger)';
    fbEl.classList.add('show');
  }
}

function scoreModcheckQ(moduleId, qId, correct) {
  if (!progress.modchecks) progress.modchecks = {};
  if (!progress.modchecks[moduleId]) progress.modchecks[moduleId] = { scores: {}, done: false };
  progress.modchecks[moduleId].scores[qId] = correct;
  saveProgress();
  applyModcheckScore(moduleId, qId, correct, true);
}

function applyModcheckScore(moduleId, qId, correct, revealAnswer) {
  const card = document.getElementById(`mcq-${moduleId}-${qId}`);
  if (!card) return;
  card.style.borderColor = correct ? 'var(--accent)' : 'var(--danger)';

  // For open-ended questions, restore the submitted state
  const q = bundle?.modchecks?.[moduleId]?.questions.find(x => x.id === qId);
  if (q?.type !== 'mcq') {
    const textarea = document.getElementById(`mcta-${moduleId}-${qId}`);
    if (textarea) textarea.disabled = true;

    const scoreEl = document.getElementById(`mcs-${moduleId}-${qId}`);
    if (scoreEl && !scoreEl.dataset.restored) {
      scoreEl.dataset.restored = '1';
      scoreEl.innerHTML = `
        <span style="font-size:12px;color:var(--text-muted)">Override:</span>
        <button class="btn" style="font-size:12px;padding:4px 10px;border-color:var(--accent);color:var(--accent-text)" onclick="overrideModcheckScore('${moduleId}','${qId}',true)">✓ Got it</button>
        <button class="btn" style="font-size:12px;padding:4px 10px;border-color:var(--danger);color:var(--danger)" onclick="overrideModcheckScore('${moduleId}','${qId}',false)">✗ Missed</button>
      `;
    }

    const fbEl = document.getElementById(`mcfb-${moduleId}-${qId}`);
    if (fbEl && !fbEl.classList.contains('show')) {
      fbEl.textContent = correct ? '✓ Looks right — good answer!' : '✗ Not quite — review the full answer';
      fbEl.style.color = correct ? 'var(--accent)' : 'var(--danger)';
      fbEl.classList.add('show');
    }

    const ans = document.getElementById(`mca-${moduleId}-${qId}`);
    if (ans) ans.classList.add('show');
    return;
  }

  if (revealAnswer) {
    const ans = document.getElementById(`mca-${moduleId}-${qId}`);
    if (ans) ans.classList.add('show');
  }
}

function submitModcheck(moduleId) {
  const mc = bundle?.modchecks?.[moduleId];
  if (!mc) return;
  if (!progress.modchecks) progress.modchecks = {};
  if (!progress.modchecks[moduleId]) progress.modchecks[moduleId] = { scores: {}, done: false };

  const scores = progress.modchecks[moduleId].scores || {};
  const total = mc.questions.length;
  const correct = Object.values(scores).filter(Boolean).length;

  progress.modchecks[moduleId].done = true;
  progress.modchecks[moduleId].date = new Date().toISOString();
  progress.modchecks[moduleId].score = total > 0 ? Math.round((correct / total) * 100) : null;
  saveProgress();
  buildSidebar();

  const result = document.getElementById(`mc-result-${moduleId}`);
  if (result) {
    result.style.display = 'block';
    result.innerHTML = `
      <div class="card" style="text-align:center;padding:1.5rem">
        <div class="quiz-score">${correct}/${total}</div>
        <div class="quiz-score-label">self-assessed correct</div>
        <p style="margin-top:0.75rem">Review any missed questions, then move on to the next module.</p>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:0.75rem">
          <button class="btn btn-primary" onclick="renderPlan()">Back to learning plan</button>
          <button class="btn" onclick="retakeModcheck('${moduleId}')">↺ Retake</button>
        </div>
      </div>
    `;
  }
  const btn = document.getElementById('mc-submit-btn');
  if (btn) btn.disabled = true;
}

function retakeModcheck(moduleId) {
  if (!progress.modchecks?.[moduleId]) return;
  progress.modchecks[moduleId] = { scores: {}, done: false };
  saveProgress();
  buildSidebar();
  showModcheck(moduleId);
}

// ── FLASHCARDS (SM-2) ──────────────────────────────────────
function renderCards() {
  const main = document.getElementById('main');
  if (!cards) {
    main.innerHTML = `
      <h1>Flashcards</h1>
      <div class="drop-zone" onclick="document.getElementById('fc-input').click()">
        <p>Load your cards.json file to start reviewing</p>
        <button class="btn mt-4">Load cards.json</button>
        <input type="file" id="fc-input" accept=".json" onchange="loadCards(this.files[0])" style="display:none">
      </div>
    `;
    return;
  }

  if (cardSession.queue.length) {
    renderCard();
    return;
  }

  const summaries = buildCardModuleSummaries({ course, cards, progress });
  const reachedSummaries = summaries.filter(summary => summary.isReached);
  const reachedDue = reachedSummaries.reduce((sum, summary) => sum + summary.dueCount, 0);
  const totalCards = summaries.reduce((sum, summary) => sum + summary.totalCount, 0);

  if (!summaries.length) {
    main.innerHTML = `
      <h1>Flashcards</h1>
      <div class="card" style="text-align:center;padding:2.5rem">
        <h2>No flashcards found</h2>
        <p>This course does not currently expose any module flashcard decks.</p>
      </div>
    `;
    return;
  }

  const statusBadge = summary => {
    if (summary.status === 'completed') return '<span class="badge badge-green">Completed</span>';
    if (summary.status === 'in-progress') return '<span class="badge badge-amber">In progress</span>';
    if (summary.status === 'current') return '<span class="badge badge-amber">Current module</span>';
    if (summary.status === 'available') return '<span class="badge badge-gray">Available</span>';
    return '<span class="badge badge-gray">Locked</span>';
  };

  const moduleCards = summaries.map(summary => {
    const action = summary.isReached && summary.dueCount > 0
      ? `<button class="btn btn-primary" onclick="startCardSession('${summary.moduleId}')">Review ${summary.dueCount} due</button>`
      : summary.isReached
        ? `<span class="badge badge-gray">All caught up</span>`
        : `<span class="badge badge-gray">Reach this module first</span>`;

    const bodyText = summary.isReached
      ? `${summary.totalCount} cards total · ${summary.reviewedCount} reviewed`
      : `${summary.totalCount} cards waiting once you reach this module`;

    return `
      <div class="module-card${summary.isReached ? '' : ' locked'}" style="cursor:${summary.isReached && summary.dueCount > 0 ? 'pointer' : 'default'}" ${summary.isReached && summary.dueCount > 0 ? `onclick="startCardSession('${summary.moduleId}')"` : ''}>
        <div class="module-header">
          <span class="module-title">${summary.moduleId} — ${summary.title}</span>
          ${statusBadge(summary)}
        </div>
        <div class="module-meta">${bodyText}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:8px;flex-wrap:wrap">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="badge badge-gray">${summary.dueCount} due</span>
            <span class="badge badge-gray">${summary.totalCount} total</span>
          </div>
          ${action}
        </div>
      </div>
    `;
  }).join('');

  // Speed Round banner data — compute before innerHTML
  const sprintStats = computeSprintStats(progress.sprintHistory);
  const sprintStatsSummary = (progress.sprintHistory ?? []).length
    ? `<span class="badge badge-gray">Last sprint: ${sprintStats.correct}/${sprintStats.total} correct</span>`
    : `<span class="text-muted" style="font-size:0.85rem">No sprints yet</span>`;

  main.innerHTML = `
    <h1>Flashcards</h1>
    <div class="card">
      <h2>Study by module</h2>
      <p>Flashcards are organized by module so you can review the part of the course you are actually working through.</p>
      <div class="flex gap-8 items-center mb-4" style="flex-wrap:wrap">
        <span class="badge badge-green">${reachedSummaries.length} reached modules</span>
        <span class="badge badge-amber">${reachedDue} due now</span>
        <span class="badge badge-gray">${totalCards} cards total</span>
      </div>
    </div>
    <div class="card speed-round-banner">
      <div class="flex items-center" style="justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div>
          <h3 style="margin:0 0 4px">⚡ Speed Round</h3>
          <p class="text-muted" style="margin:0 0 6px">10 cards · 2 minutes · weak concepts first</p>
          ${sprintStatsSummary}
        </div>
        <button class="btn btn-primary" onclick="startSpeedRound()">Start sprint →</button>
      </div>
    </div>
    <div class="module-grid">${moduleCards}</div>
  `;
}

function startCardSession(moduleId, scope = 'due') {
  const summary = buildCardModuleSummaries({ course, cards, progress }).find(item => item.moduleId === moduleId);
  const dueQueue = getReviewableCards({ course, cards, progress, moduleId });
  const queue = scope === 'all'
    ? (cards ?? []).filter(card => card.module === moduleId)
    : dueQueue;
  if (!summary || !queue.length) {
    cardSession = { queue: [], current: 0, flipped: false, moduleId: null, label: '', confidence: null, lastCardCorrect: null };
    renderCards();
    return;
  }

  cardSession = {
    queue: [...queue].sort(() => Math.random() - 0.5),
    current: 0,
    flipped: false,
    moduleId,
    label: `${summary.moduleId} — ${summary.title}${scope === 'all' ? ' · full deck' : ''}`,
    confidence: null,
    lastCardCorrect: null,
  };
  renderCard();
}

function resetCardSession() {
  cardSession = { queue: [], current: 0, flipped: false, moduleId: null, label: '', confidence: null, lastCardCorrect: null };
  renderCards();
}

function restartCardSession() {
  if (!cardSession.moduleId) {
    resetCardSession();
    return;
  }
  startCardSession(cardSession.moduleId);
}

function renderCard() {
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
      ${renderConfidenceOptions('card', card.id, cardSession.confidence)}
      <div class="flashcard-wrap">
        <div class="flashcard" id="fc" style="cursor:default">
          <div class="fc-face" style="display:flex">
            <div class="fc-label">Fill in the blank${blanks.length !== 1 ? 's' : ''}</div>
            <div class="fc-text">${renderClozeQuestion(card.front)}</div>
            <div class="cloze-inputs" style="margin-top:1rem;display:flex;flex-direction:column;gap:8px">${inputs}</div>
            <div class="fc-source">${card.module} · cloze</div>
          </div>
        </div>
      </div>
      <div class="rating-row" style="margin-top:0.75rem">
        <button class="btn btn-primary" id="cloze-check-btn" onclick="flipCard()">Check answers · Space</button>
      </div>
      <div id="rating-row" style="display:none" class="rating-row">
        <button class="rating-btn hard" onclick="rateCard(1)">Hard</button>
        <button class="rating-btn okay" onclick="rateCard(3)">Okay</button>
        <button class="rating-btn easy" onclick="rateCard(5)">Easy</button>
      </div>
    `;
    // Focus first input
    requestAnimationFrame(() => document.getElementById('cloze-input-0')?.focus());
    return;
  }

  main.innerHTML = `
    <h1>Flashcards</h1>
    <p class="text-muted" style="margin-bottom:0.75rem">${cardSession.label}</p>
    <div class="fc-progress">${current + 1} of ${queue.length} due in this module</div>
    ${renderConfidenceOptions('card', card.id, cardSession.confidence)}
    <div class="flashcard-wrap">
      <div class="flashcard" id="fc" onclick="flipCard()">
        <div class="fc-face">
          <div class="fc-label">Question · click to reveal</div>
          <div class="fc-text">${card.front}</div>
          <div class="fc-source">${card.module} · ${card.type}</div>
        </div>
        <div class="fc-face fc-back">
          <div class="fc-label">Answer</div>
          <div class="fc-text">${card.back}</div>
          <div class="fc-source">${card.source_ref}</div>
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

function flipCard() {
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

function setCardConfidence(level) {
  cardSession.confidence = level;
  document.querySelectorAll('[data-confidence-scope="card"]').forEach(el => {
    el.classList.toggle('active', el.dataset.confidenceValue === level);
  });
}

function rateCard(quality) {
  const card   = cardSession.queue[cardSession.current];
  const newSr  = sm2Step(card.sr, quality);
  card.sr      = newSr;

  const correct = cardSession.lastCardCorrect ?? quality >= 3;
  if (cardSession.confidence) {
    logConfidenceAttempt({
      sourceType: 'card',
      sourceId: card.id,
      itemId: card.id,
      moduleId: card.module,
      confidence: cardSession.confidence,
      correct,
      conceptIds: card.concepts ?? [],
      answeredAt: new Date().toISOString(),
    });
  }
  if (!correct || quality === 1) {
    logMistake({
      sourceType: 'card',
      sourceId: card.id,
      itemId: card.id,
      moduleId: card.module,
      prompt: card.front,
      learnerAnswer: quality === 1 ? 'Marked hard' : 'Incorrect recall',
      correctAnswer: card.back,
      conceptIds: card.concepts ?? [],
      createdAt: new Date().toISOString(),
    });
  } else {
    resolveMistakesForSuccess({ sourceType: 'card', sourceId: card.id, itemId: card.id });
  }

  updateConceptMasteryFromCard(card, quality);
  progress.cards[card.id] = { ...newSr };
  saveProgress();
  updateAdaptiveNavDots();

  cardSession.current++;
  cardSession.confidence = null;
  cardSession.lastCardCorrect = null;
  cardSession.flipped = false;
  renderCard();
}

// ── CODE CHALLENGES VIEW ───────────────────────────────────
function renderCodeView() {
  const main = document.getElementById('main');
  if (!bundle) {
    main.innerHTML = '<div class="card"><p>Load a bundle.json to see code challenges.</p></div>';
    return;
  }

  const allChallenges = [];
  for (const mod of course.modules || []) {
    const set = bundle.codeChallenges?.[mod.id];
    if (!set?.challenges?.length) continue;
    for (const c of set.challenges) {
      const saved = progress.codeChallenges?.[mod.id]?.[c.id];
      allChallenges.push({ moduleId: mod.id, moduleTitle: mod.title, challenge: c, done: saved?.passed ?? false, testsPassed: saved?.testsPassed, testsTotal: saved?.testsTotal });
    }
  }

  if (!allChallenges.length) {
    main.innerHTML = '<div class="card"><h1>Code Challenges</h1><p class="text-muted">No code challenges found in this bundle.</p></div>';
    return;
  }

  const totalDone = allChallenges.filter(x => x.done).length;
  const langBadge = lang => `<span class="badge ${lang === 'python' ? 'badge-green' : lang === 'rust' ? 'badge-orange' : 'badge-amber'}">${lang}</span>`;

  const challengeCards = allChallenges.map(({ moduleId, moduleTitle, challenge, done, testsPassed, testsTotal }) => {
    const statusIcon = done ? '✓' : '○';
    const statusStyle = done ? 'color:var(--accent);font-weight:600' : 'color:var(--muted)';
    const sub = (testsPassed !== undefined)
      ? `<span class="text-muted" style="font-size:12px">${testsPassed}/${testsTotal} tests passed</span>`
      : `<span class="text-muted" style="font-size:12px">${challenge.test_cases?.length ?? 0} test cases</span>`;
    return `
      <div class="module-card" onclick="showChallenge('${moduleId}','${challenge.id}')" style="cursor:pointer">
        <div class="module-header">
          <span class="module-title" style="font-size:14px">${challenge.id} — ${challenge.prompt.slice(0, 60)}${challenge.prompt.length > 60 ? '…' : ''}</span>
          <span style="${statusStyle}">${statusIcon}</span>
        </div>
        <div style="display:flex;gap:8px;align-items:center;margin-top:4px">
          ${langBadge(challenge.language)}
          <span class="text-muted" style="font-size:12px">${moduleTitle}</span>
          ${sub}
        </div>
      </div>
    `;
  }).join('');

  main.innerHTML = `
    <h1>Code Challenges</h1>
    <p class="text-muted">${totalDone} of ${allChallenges.length} completed</p>
    <div class="progress-wrap" style="margin:1rem 0">
      <div class="progress-bar"><div class="progress-fill" style="width:${allChallenges.length ? Math.round(totalDone/allChallenges.length*100) : 0}%"></div></div>
    </div>
    <div class="module-grid" style="margin-top:1.5rem">${challengeCards}</div>
  `;
}

function showChallenge(moduleId, challengeId) {
  const main = document.getElementById('main');
  const set = bundle?.codeChallenges?.[moduleId];
  const challenge = set?.challenges?.find(c => c.id === challengeId);
  if (!challenge) return;

  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const ncode = document.getElementById('nav-code');
  if (ncode) ncode.classList.add('active');

  const saved = progress.codeChallenges?.[moduleId]?.[challengeId];
  const savedCode = quizState.answers?.[challengeId]?.code || challenge.starter_code || '';
  const visibleTests = challenge.test_cases.filter(t => t.visibility === 'visible');
  const hiddenCount  = challenge.test_cases.filter(t => t.visibility === 'hidden').length;

  const testsList = visibleTests.map(t => `
    <div class="test-case">
      <div class="test-case-name">📋 ${t.name}</div>
      <div class="test-case-info"><strong>Expected:</strong> ${t.expected_output}</div>
    </div>
  `).join('');

  const statusBanner = saved?.passed
    ? `<div style="padding:10px 14px;background:var(--accent-light);border:1px solid var(--accent);border-radius:var(--radius);font-size:13px;color:var(--accent-text);margin-bottom:1rem">✓ Completed — ${saved.testsPassed}/${saved.testsTotal} tests passed</div>`
    : '';

  main.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem">
      <button class="btn" onclick="renderCodeView()" style="font-size:12px;padding:5px 10px">← All challenges</button>
      <span class="badge badge-${challenge.language === 'python' ? 'green' : challenge.language === 'rust' ? 'orange' : 'amber'}">${challenge.language}</span>
    </div>
    <h1 style="font-size:20px;margin-bottom:0.5rem">${challengeId}</h1>
    ${statusBanner}
    <div class="card card-sm" style="margin-bottom:1rem">
      <div class="question-text" style="font-size:15px">${simpleMarkdown(challenge.prompt)}</div>
      <p class="text-muted" style="margin-top:8px;margin-bottom:0">Pass threshold: ${Math.round((challenge.pass_criteria ?? 0.70) * 100)}% · ${challenge.test_cases.length} tests (${hiddenCount} hidden)</p>
    </div>
    <div class="code-editor">
      <textarea id="code-${challengeId}" placeholder="Write your solution…" data-challenge="${challengeId}">${savedCode}</textarea>
    </div>
    <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
      <button class="run-tests-btn" onclick="runChallengeTests('${moduleId}','${challengeId}')">Run visible tests</button>
      <button class="run-tests-btn" style="background:var(--text)" onclick="submitChallenge('${moduleId}','${challengeId}')">Submit all tests</button>
    </div>
    <div class="test-cases-visible" style="margin-top:1rem">
      <strong style="display:block;margin-bottom:8px">Visible test cases:</strong>
      ${testsList || '<em>No visible test cases</em>'}
    </div>
    <div class="test-results" id="tests-${challengeId}" style="display:none"></div>
  `;
  initCodeEditor(challengeId, challenge.language, savedCode);
}

async function initCodeEditor(challengeId, language, code) {
  if (window._cmEditors[challengeId]) {
    window._cmEditors[challengeId].toTextArea();
    delete window._cmEditors[challengeId];
  }
  try {
    const CM = await loadCodeMirror();
    const el = document.getElementById(`code-${challengeId}`);
    if (!el) return;
    el.style.display = '';
    const cm = CM.fromTextArea(el, {
      mode: language === 'python' ? 'python' : language === 'rust' ? 'rust' : 'javascript',
      lineNumbers: true,
      indentUnit: language === 'python' ? 4 : 4,
      tabSize:    language === 'python' ? 4 : 4,
      indentWithTabs: false,
      lineWrapping: false,
      autofocus: true,
      extraKeys: {
        Tab:          cm => cm.execCommand('indentMore'),
        'Shift-Tab':  cm => cm.execCommand('indentLess'),
      }
    });
    cm.setValue(code);
    window._cmEditors[challengeId] = cm;
  } catch (err) {
    console.warn('CodeMirror unavailable, using plain textarea:', err);
    const el = document.getElementById(`code-${challengeId}`);
    if (el) el.style.display = '';
  }
}

function getEditorCode(challengeId) {
  const cm = window._cmEditors?.[challengeId];
  if (cm) return cm.getValue();
  const el = document.getElementById(`code-${challengeId}`);
  return el ? el.value : '';
}

async function runChallengeTests(moduleId, challengeId) {
  const challenge = bundle?.codeChallenges?.[moduleId]?.challenges?.find(c => c.id === challengeId);
  const resultsEl = document.getElementById(`tests-${challengeId}`);
  const btn       = document.querySelector(`button[onclick="runChallengeTests('${moduleId}','${challengeId}')"]`);
  if (!challenge || !resultsEl) return;

  const code = getEditorCode(challengeId).trim();
  if (!code) { alert('Please enter some code first.'); return; }

  const fnName = detectFunctionName(code, challenge.language);
  if (!fnName) {
    resultsEl.style.display = 'block';
    resultsEl.innerHTML = `<div class="test-result failed">✗ Could not detect a function. Define one like: <code>def solution(...):</code></div>`;
    return;
  }

  resultsEl.style.display = 'block';
  const langLabel = challenge.language === 'python' ? 'Python (loading WASM…)' : challenge.language === 'rust' ? 'Rust (via Playground API…)' : 'JavaScript';
  resultsEl.innerHTML = `<div style="color:var(--muted);font-size:13px">⏳ Running ${langLabel} tests…</div>`;
  if (btn) btn.disabled = true;

  try {
    const visibleTests = challenge.test_cases.filter(t => t.visibility === 'visible');
    const results = challenge.language === 'python'
      ? await evalPython(code, visibleTests, fnName)
      : challenge.language === 'rust'
        ? await evalRust(code, visibleTests, fnName)
        : await evalJavaScript(code, visibleTests, fnName);
    resultsEl.innerHTML = renderTestResults(results, challengeId);
    quizState.answers[challengeId] = { code, language: challenge.language, fnName };
  } catch (err) {
    resultsEl.innerHTML = `<div class="test-result failed">✗ ${err.message}</div>`;
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function submitChallenge(moduleId, challengeId) {
  const challenge = bundle?.codeChallenges?.[moduleId]?.challenges?.find(c => c.id === challengeId);
  const resultsEl = document.getElementById(`tests-${challengeId}`);
  const btn       = document.querySelector(`button[onclick="submitChallenge('${moduleId}','${challengeId}')"]`);
  if (!challenge) return;

  const code = getEditorCode(challengeId).trim();
  if (!code) { alert('Please enter some code first.'); return; }

  const fnName = detectFunctionName(code, challenge.language);
  if (!fnName) {
    if (resultsEl) { resultsEl.style.display = 'block'; resultsEl.innerHTML = `<div class="test-result failed">✗ Could not detect a function.</div>`; }
    return;
  }

  if (resultsEl) { resultsEl.style.display = 'block'; resultsEl.innerHTML = `<div style="color:var(--muted);font-size:13px">⏳ Running all tests…</div>`; }
  if (btn) btn.disabled = true;

  try {
    const results = challenge.language === 'python'
      ? await evalPython(code, challenge.test_cases, fnName)
      : challenge.language === 'rust'
        ? await evalRust(code, challenge.test_cases, fnName)
        : await evalJavaScript(code, challenge.test_cases, fnName);

    if (resultsEl) resultsEl.innerHTML = renderTestResults(results, challengeId);

    const testsPassed = results.filter(r => r.passed).length;
    const passed = testsPassed >= challenge.test_cases.length * (challenge.pass_criteria ?? 0.70);
    updateConceptMasteryFromCodeChallenge(moduleId, challengeId, testsPassed, challenge.test_cases.length);

    if (!passed) {
      logMistake({
        sourceType: 'challenge',
        sourceId: challengeId,
        itemId: challengeId,
        moduleId,
        prompt: challenge.prompt,
        learnerAnswer: `${testsPassed}/${challenge.test_cases.length} tests passed`,
        correctAnswer: `Meet ${Math.round((challenge.pass_criteria ?? 0.70) * 100)}% pass threshold`,
        conceptIds: challenge.concepts ?? [],
        createdAt: new Date().toISOString(),
      });
    } else {
      resolveMistakesForSuccess({ sourceType: 'challenge', sourceId: challengeId, itemId: challengeId });
    }

    if (!progress.codeChallenges)              progress.codeChallenges = {};
    if (!progress.codeChallenges[moduleId])    progress.codeChallenges[moduleId] = {};
    progress.codeChallenges[moduleId][challengeId] = { passed, testsPassed, testsTotal: challenge.test_cases.length, date: new Date().toISOString() };
    saveProgress();
    updateAdaptiveNavDots();

    const dotCode = document.getElementById('dot-code');
    if (dotCode) {
      const allDone = Object.values(bundle.codeChallenges || {})
        .flatMap(m => m.challenges || [])
        .every(c => progress.codeChallenges?.[moduleId]?.[c.id]?.passed);
      dotCode.className = 'nav-dot' + (allDone ? ' done' : ' current');
    }
  } catch (err) {
    if (resultsEl) resultsEl.innerHTML = `<div class="test-result failed">✗ ${err.message}</div>`;
  } finally {
    if (btn) btn.disabled = false;
  }
}

// ── ASSESSMENT ─────────────────────────────────────────────
function promptQuiz(moduleId) {
  if (assessments[moduleId]) { showQuiz(moduleId); return; }
  const main = document.getElementById('main');
  const m = course.modules.find(x => x.id === moduleId);
  main.innerHTML += `
    <div class="card mt-4">
      <h3>Load quiz file</h3>
      <p>Load the quiz JSON file for this module.</p>
      <button class="btn" onclick="document.getElementById('quiz-input-${moduleId}').click()">
        Load quiz-${moduleId}.json
      </button>
      <input type="file" id="quiz-input-${moduleId}" accept=".json"
        onchange="loadQuiz(this.files[0],'${moduleId}')" style="display:none">
    </div>
  `;
}

function showQuiz(moduleId) {
  const quiz = assessments[moduleId];
  if (!quiz) return;
  quizState = { answers: {}, confidence: {}, submitted: false };

  const main = document.getElementById('main');
  const questions = (quiz.questions || []).map((q, i) => renderQuestion(q, i + 1)).join('');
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

function renderQuestion(q, i) {
  if (q.type === 'mcq') {
    const opts = Object.entries(q.options || {}).map(([k,v]) => `
      <div class="option" id="opt-${q.id}-${k}" onclick="selectOption('${q.id}','${k}')">
        <span class="option-key">${k}</span> ${v}
      </div>
    `).join('');
    return `
      <div class="question-card">
        <div class="question-text">${i}. ${q.question}</div>
        <div class="option-list">${opts}</div>
        ${renderConfidenceOptions('quiz', q.id, quizState.confidence?.[q.id] ?? null)}
        <div class="explanation" id="exp-${q.id}">${q.explanation || ''}</div>
      </div>
    `;
  }
  if (q.type === 'short_answer') {
    return `
      <div class="question-card">
        <div class="question-text">${i}. ${q.question}</div>
        <div class="short-answer">
          <textarea id="sa-${q.id}" placeholder="Your answer..."></textarea>
        </div>
        <div class="answer-key" id="ak-${q.id}">
          <strong>Answer key:</strong><br>
          ${(q.answer_key?.required_points || []).map(p => '• ' + p).join('<br>')}
          ${q.answer_key?.full_credit ? '<br><br><strong>Full credit:</strong> ' + q.answer_key.full_credit : ''}
        </div>
      </div>
    `;
  }
  if (q.type === 'essay') {
    return `
      <div class="question-card">
        <div class="question-text">${i}. ${q.prompt}</div>
        <div class="short-answer">
          <textarea id="sa-${q.id}" placeholder="Your essay response..." style="min-height:120px"></textarea>
        </div>
        <div class="answer-key" id="ak-${q.id}">
          <strong>Guidance:</strong> ${q.guidance || ''}<br><br>
          <strong>Rubric:</strong><br>
          ${Object.entries(q.rubric || {}).map(([g,d]) => `<strong>${g}:</strong> ${d}`).join('<br>')}
        </div>
      </div>
    `;
  }
  return '';
}

function selectOption(qId, key) {
  quizState.answers[qId] = key;
  document.querySelectorAll(`[id^="opt-${qId}-"]`).forEach(el => el.classList.remove('selected'));
  const sel = document.getElementById(`opt-${qId}-${key}`);
  if (sel) sel.classList.add('selected');
}

function selectQuizConfidence(qId, level) {
  quizState.confidence[qId] = level;
  document.querySelectorAll(`[data-confidence-scope="quiz"][data-confidence-id="${qId}"]`).forEach(el => {
    el.classList.toggle('active', el.dataset.confidenceValue === level);
  });
}

function submitQuiz(moduleId) {
  const quiz = assessments[moduleId];
  const mcqs = (quiz.questions || []).filter(q => q.type === 'mcq');
  let correct = 0;

  mcqs.forEach(q => {
    const chosen = quizState.answers[q.id];
    const optEls = document.querySelectorAll(`[id^="opt-${q.id}-"]`);
    optEls.forEach(el => {
      const key = el.id.split('-').pop();
      el.classList.remove('selected');
      if (key === q.correct) el.classList.add('correct');
      else if (key === chosen && chosen !== q.correct) el.classList.add('wrong');
    });
    const exp = document.getElementById('exp-' + q.id);
    if (exp) exp.classList.add('show');
    const isCorrect = chosen === q.correct;
    if (isCorrect) correct++;

    if (quizState.confidence?.[q.id]) {
      logConfidenceAttempt({
        sourceType: 'quiz',
        sourceId: moduleId,
        itemId: q.id,
        moduleId,
        confidence: quizState.confidence[q.id],
        correct: isCorrect,
        conceptIds: q.concepts ?? [],
        answeredAt: new Date().toISOString(),
      });
    }

    if (!isCorrect) {
      logMistake({
        sourceType: 'quiz',
        sourceId: moduleId,
        itemId: q.id,
        moduleId,
        prompt: q.question,
        learnerAnswer: chosen ? (q.options?.[chosen] ?? chosen) : 'No answer',
        correctAnswer: q.options?.[q.correct] ?? q.correct,
        conceptIds: q.concepts ?? [],
        createdAt: new Date().toISOString(),
      });
    } else {
      resolveMistakesForSuccess({ sourceType: 'quiz', sourceId: moduleId, itemId: q.id });
    }
  });

  quiz.questions.filter(q => q.type !== 'mcq').forEach(q => {
    const ak = document.getElementById('ak-' + q.id);
    if (ak) ak.classList.add('show');
  });

  const score = mcqs.length ? Math.round((correct / mcqs.length) * 100) : null;
  const passed = score === null || score >= quiz.passing_score;

  progress.quizzes[moduleId] = { score, date: new Date().toISOString(), passed };
  updateConceptMasteryFromQuiz(moduleId);

  saveProgress();
  updateAdaptiveNavDots();
  const result = document.getElementById('quiz-result');
  if (result) {
    result.style.display = 'block';
    result.innerHTML = `
      <div class="card" style="text-align:center;padding:1.5rem">
        ${score !== null ? `<div class="quiz-score">${score}%</div>
        <div class="quiz-score-label">${correct}/${mcqs.length} correct · ${passed ? 'Passed ✓' : 'Not yet — review and retry'}</div>` : ''}
        <p style="margin-top:0.75rem">Short answer questions revealed above — review and self-assess.</p>
      </div>
    `;
  }
}

// ── CODE EXECUTION ENGINE ──────────────────────────────────
function detectFunctionName(code, language) {
  const pattern = language === 'python'
    ? /^def\s+([a-zA-Z_]\w*)\s*\(/m
    : language === 'rust'
      ? /^(?:pub\s+)?fn\s+([a-zA-Z_]\w*)\s*\(/m
      : /^(?:function\s+([a-zA-Z_]\w*)|(?:const|let|var)\s+([a-zA-Z_]\w*)\s*=\s*(?:function|\())/m;
  const m = code.match(pattern);
  return m ? (m[1] || m[2]) : null;
}

async function evalJavaScript(code, testCases, fnName) {
  const results = [];
  for (const tc of testCases) {
    try {
      const runner = new Function(`${code}\nreturn String(${fnName}(${tc.input}));`);
      const actual = runner();
      const passed = actual.trim() === String(tc.expected_output).trim();
      results.push({ name: tc.name, passed, actual, expected: tc.expected_output, visibility: tc.visibility });
    } catch (err) {
      results.push({ name: tc.name, passed: false, actual: `Error: ${err.message}`, expected: tc.expected_output, visibility: tc.visibility });
    }
  }
  return results;
}

async function evalPython(code, testCases, fnName) {
  const results = [];
  let pyodide;
  try {
    pyodide = await loadPyodide();
  } catch (e) {
    return testCases.map(tc => ({ name: tc.name, passed: false, actual: 'Pyodide failed to load (check internet for first-time setup)', expected: tc.expected_output, visibility: tc.visibility }));
  }
  for (const tc of testCases) {
    try {
      const script = `${code}\nstr(${fnName}(${tc.input}))`;
      const actual = pyodide.runPython(script);
      const passed = String(actual).trim() === String(tc.expected_output).trim();
      results.push({ name: tc.name, passed, actual: String(actual), expected: tc.expected_output, visibility: tc.visibility });
    } catch (err) {
      const msg = err.message?.split('\n').pop() || err.message;
      results.push({ name: tc.name, passed: false, actual: `Error: ${msg}`, expected: tc.expected_output, visibility: tc.visibility });
    }
  }
  return results;
}

async function evalRust(code, testCases, fnName) {
  // Build a main() that calls the function for each test case and prints the result.
  // Each output lands on its own line so we can match by index.
  const testCalls = testCases
    .map(tc => `println!("{}", ${fnName}(${tc.input}));`)
    .join('\n    ');
  const wrapped = `${code}\n\nfn main() {\n    ${testCalls}\n}`;

  let stdout;
  try {
    const resp = await fetch('https://play.rust-lang.org/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: 'stable',
        edition: '2021',
        mode: 'debug',
        crateType: 'bin',
        tests: false,
        code: wrapped,
      }),
    });
    if (!resp.ok) throw new Error(`Playground returned HTTP ${resp.status}`);
    const json = await resp.json();
    if (!json.success) {
      // Surface the last compiler error line to keep the message readable
      const errLine = (json.stderr ?? '')
        .split('\nerror')
        .pop()
        ?.trim()
        .split('\n')[0] ?? json.stderr ?? 'Compile error';
      return testCases.map(tc => ({
        name: tc.name, passed: false,
        actual: `Compile error: ${errLine}`,
        expected: tc.expected_output, visibility: tc.visibility,
      }));
    }
    stdout = json.stdout ?? '';
  } catch (e) {
    return testCases.map(tc => ({
      name: tc.name, passed: false,
      actual: `Network error: ${e.message}`,
      expected: tc.expected_output, visibility: tc.visibility,
    }));
  }

  const lines = stdout.trimEnd().split('\n');
  return testCases.map((tc, i) => {
    const actual = (lines[i] ?? '').trim();
    const passed = actual === String(tc.expected_output).trim();
    return { name: tc.name, passed, actual, expected: tc.expected_output, visibility: tc.visibility };
  });
}

function renderTestResults(results, challengeId) {
  const passed = results.filter(r => r.passed).length;
  const total  = results.length;
  const allPassed = passed === total;
  const summaryClass = allPassed ? 'all-passed' : 'some-failed';
  const summaryIcon  = allPassed ? '✓' : '✗';

  const rows = results.map(r => {
    const icon = r.passed ? '✓' : '✗';
    const cls  = r.passed ? 'passed' : 'failed';
    const hidden = r.visibility === 'hidden' ? ' <span style="font-size:11px;opacity:0.6">(hidden)</span>' : '';
    const detail = r.passed ? '' : `<div style="font-size:11px;margin-top:2px;color:var(--muted)">Got: <code>${r.actual}</code> · Expected: <code>${r.expected}</code></div>`;
    return `<div class="test-result ${cls}">${icon} ${r.name}${hidden}${detail}</div>`;
  }).join('');

  return `
    <div class="test-result-summary ${summaryClass}">${summaryIcon} ${passed}/${total} tests passed</div>
    ${rows}
  `;
}

// ── FEYNMAN MODE ───────────────────────────────────────────
function saveFeynmanText(lessonId) {
  const area = document.getElementById('feynman-area');
  if (!area) return;
  progress.feynmanStore = saveFeynmanEntry(progress.feynmanStore, {
    slug: course.slug,
    lessonId,
    text: area.value,
  });
  saveProgress();
  const indicator = document.getElementById('feynman-saved');
  if (indicator) {
    indicator.textContent = 'Saved';
    setTimeout(() => { indicator.textContent = ''; }, 1500);
  }
}

function feynmanReveal(lessonId, moduleId) {
  saveFeynmanText(lessonId);
  const m = course.modules.find(x => x.id === moduleId);
  const l = m?.lessons.find(x => x.id === lessonId);
  const revealDiv = document.getElementById('feynman-reveal');
  if (!revealDiv || !l) return;

  const conceptTitles = (l.teaches_concepts ?? []).map(cid => {
    const c = concepts.concepts.find(x => x.id === cid);
    return c?.title ?? cid;
  });

  revealDiv.innerHTML = conceptTitles.length
    ? `<p class="feynman-reveal-label">Key concepts this lesson introduces:</p>
       <ul class="feynman-concept-list">${conceptTitles.map(t => `<li>${t}</li>`).join('')}</ul>`
    : `<p class="text-muted">No key concepts tagged for this lesson yet.</p>`;
  revealDiv.style.display = '';
}

// ── SPEED ROUND ────────────────────────────────────────────
function startSpeedRound() {
  const nextSteps = computeNextSteps();
  const weakConceptIds = nextSteps.weakConcepts ?? [];
  const allCards = Array.isArray(cards) ? cards : [];

  if (!allCards.length) {
    alert('No flashcards available yet. Complete some lessons first!');
    return;
  }

  const selectedCards = selectSpeedRoundCards(allCards, progress, weakConceptIds);
  speedRound = {
    queue: [...selectedCards].sort(() => Math.random() - 0.5),
    current: 0,
    results: [],
    startMs: Date.now(),
    cardStartMs: Date.now(),
    timerInterval: null,
  };

  renderSpeedRoundCard();
}

function renderSpeedRoundCard() {
  const main = document.getElementById('main');
  const { queue, current } = speedRound;

  const elapsed = Date.now() - speedRound.startMs;
  const remaining = Math.max(0, SPRINT_DURATION_MS - elapsed);

  if (current >= queue.length || remaining === 0) {
    renderSpeedRoundResult();
    return;
  }

  speedRound.cardStartMs = Date.now();
  const card = queue[current];
  const remSecs = Math.ceil(remaining / 1000);
  const timerText = `${Math.floor(remSecs / 60)}:${(remSecs % 60).toString().padStart(2, '0')}`;

  main.innerHTML = `
    <div class="speed-round-header">
      <div class="speed-round-progress">Card ${current + 1} of ${queue.length}</div>
      <div class="speed-round-timer" id="speed-timer">${timerText}</div>
    </div>
    <div class="card speed-round-question">
      <p class="speed-round-prompt">What does this mean?</p>
      <h2 style="margin:0">${card.front ?? card.term ?? ''}</h2>
    </div>
    <div class="speed-round-actions">
      <button class="btn btn-danger" onclick="rateSpeedCard(false)">✗ Missed</button>
      <button class="btn btn-success" onclick="rateSpeedCard(true)">✓ Got it</button>
    </div>
  `;

  if (speedRound.timerInterval) clearInterval(speedRound.timerInterval);
  speedRound.timerInterval = setInterval(() => {
    const el = document.getElementById('speed-timer');
    if (!el) { clearInterval(speedRound.timerInterval); return; }
    const rem = Math.max(0, SPRINT_DURATION_MS - (Date.now() - speedRound.startMs));
    if (rem === 0) {
      clearInterval(speedRound.timerInterval);
      renderSpeedRoundResult();
      return;
    }
    const s = Math.ceil(rem / 1000);
    el.textContent = `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  }, 1000);
}

function rateSpeedCard(correct) {
  const card = speedRound.queue[speedRound.current];
  if (!card) return;
  speedRound.results.push({ cardId: card.id, correct, timeMs: Date.now() - speedRound.cardStartMs });
  speedRound.current++;
  const outOfTime = Date.now() - speedRound.startMs >= SPRINT_DURATION_MS;
  if (speedRound.current >= speedRound.queue.length || outOfTime) {
    if (speedRound.timerInterval) clearInterval(speedRound.timerInterval);
    renderSpeedRoundResult();
  } else {
    renderSpeedRoundCard();
  }
}

function renderSpeedRoundResult() {
  if (speedRound.timerInterval) clearInterval(speedRound.timerInterval);
  progress.sprintHistory = recordSprintResult(progress.sprintHistory, {
    cards: speedRound.results,
    completedAt: new Date().toISOString(),
    totalMs: Date.now() - speedRound.startMs,
  });
  saveProgress();

  const stats = computeSprintStats(progress.sprintHistory);
  const accuracy = Math.round((stats.correct / Math.max(stats.total, 1)) * 100);
  const improvHtml = stats.improvement === null
    ? `<span class="text-muted">First sprint — nothing to compare yet</span>`
    : stats.improvement > 0
      ? `<span style="color:var(--green,#22c55e)">+${stats.improvement} correct vs last sprint 🎯</span>`
      : stats.improvement < 0
        ? `<span style="color:var(--red,#ef4444)">${stats.improvement} correct vs last sprint</span>`
        : `<span class="text-muted">Same score as last sprint</span>`;

  const main = document.getElementById('main');
  main.innerHTML = `
    <h1>Speed Round complete!</h1>
    <div class="card">
      <div class="sprint-stats">
        <div class="sprint-stat">
          <div class="sprint-stat-value">${stats.correct}/${stats.total}</div>
          <div class="sprint-stat-label">Correct</div>
        </div>
        <div class="sprint-stat">
          <div class="sprint-stat-value">${(stats.avgTimeMs / 1000).toFixed(1)}s</div>
          <div class="sprint-stat-label">Avg per card</div>
        </div>
        <div class="sprint-stat">
          <div class="sprint-stat-value">${accuracy}%</div>
          <div class="sprint-stat-label">Accuracy</div>
        </div>
      </div>
      <div class="sprint-improvement mt-4">${improvHtml}</div>
    </div>
    <div class="flex gap-8 mt-4">
      <button class="btn btn-primary" onclick="startSpeedRound()">Go again →</button>
      <button class="btn" onclick="renderCards()">Back to cards</button>
    </div>
  `;
}

// ── HIGHLIGHTS ─────────────────────────────────────────────

/**
 * Walk text nodes inside `root` and wrap the first occurrence of `quote`
 * with a <mark> element for the given highlight color/id.
 */
function highlightTextInNode(root, quote, color, id) {
  if (!quote || !quote.trim()) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    // Skip text nodes already inside a <mark> (avoid double-wrapping)
    if (node.parentElement?.tagName === 'MARK') continue;
    const idx = node.textContent.indexOf(quote);
    if (idx === -1) continue;
    const before = node.textContent.slice(0, idx);
    const after  = node.textContent.slice(idx + quote.length);
    const mark = document.createElement('mark');
    mark.className = `hl-mark hl-${color}`;
    mark.dataset.hlId = id;
    mark.textContent = quote;
    mark.title = 'Click to remove highlight';
    mark.addEventListener('click', () => removeHighlightClick(currentLessonId, id));
    const parent = node.parentNode;
    if (!parent) continue;
    if (before) parent.insertBefore(document.createTextNode(before), node);
    parent.insertBefore(mark, node);
    if (after) parent.insertBefore(document.createTextNode(after), node);
    parent.removeChild(node);
    return; // only first match per highlight
  }
}

/** Re-apply all stored highlights for a lesson into #lesson-body DOM. */
function reapplyHighlights(lessonId) {
  const container = document.getElementById('lesson-body');
  if (!container || !course) return;
  const highlights = getHighlights(progress.highlightStore, { slug: course.slug, lessonId });
  highlights.forEach(h => highlightTextInNode(container, h.quote, h.color, h.id));
}

/** Called from the floating highlight toolbar — saves and applies a new highlight. */
function applyHighlight(color) {
  if (!currentLessonId || !course) return;
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed) return;
  const quote = sel.toString().trim();
  if (!quote) return;
  const body = document.getElementById('lesson-body');
  if (!body) return;
  // Clone range BEFORE clearing selection — we need it for DOM wrapping
  const range = sel.getRangeAt(0).cloneRange();
  if (!body.contains(range.commonAncestorContainer)) return;

  progress.highlightStore = saveHighlight(progress.highlightStore, {
    slug: course.slug, lessonId: currentLessonId, quote, color
  });
  saveProgress();

  const newEntry = getHighlights(progress.highlightStore, { slug: course.slug, lessonId: currentLessonId }).at(-1);

  // Apply via Range directly — handles cross-element selections correctly
  applyRangeHighlight(range, color, newEntry.id);

  sel.removeAllRanges();
  hideHighlightToolbar();
}

/**
 * Wrap a Range in a <mark> element. Uses surroundContents() for simple
 * (single-element) selections; falls back to per-text-node wrapping when
 * the range crosses element boundaries (e.g. selection over <code>, <strong>).
 */
function applyRangeHighlight(range, color, id) {
  function makeMarkEl() {
    const m = document.createElement('mark');
    m.className = `hl-mark hl-${color}`;
    m.dataset.hlId = id;
    m.title = 'Click to remove highlight';
    m.addEventListener('click', () => removeHighlightClick(currentLessonId, id));
    return m;
  }
  try {
    range.surroundContents(makeMarkEl());
  } catch {
    // Range crosses element boundaries — wrap each constituent text node individually
    wrapTextNodesInRange(range, makeMarkEl);
  }
}

/**
 * Walk all text nodes that intersect `range` and wrap each one in a fresh
 * <mark> returned by `makeMarkEl()`. Used as fallback when the selection
 * spans across inline elements like <code> or <strong>.
 */
function wrapTextNodesInRange(range, makeMarkEl) {
  const walker = document.createTreeWalker(range.commonAncestorContainer, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (range.intersectsNode(node)) textNodes.push(node);
  }
  textNodes.forEach(textNode => {
    const nr = document.createRange();
    nr.selectNode(textNode);
    if (textNode === range.startContainer) nr.setStart(textNode, range.startOffset);
    if (textNode === range.endContainer)   nr.setEnd(textNode,   range.endOffset);
    if (!nr.toString().trim()) return; // skip whitespace-only nodes
    try { nr.surroundContents(makeMarkEl()); } catch { /* already inside a mark */ }
  });
}

/** Remove a highlight by id — called when user clicks a <mark> element. */
function removeHighlightClick(lessonId, id) {
  if (!course) return;
  progress.highlightStore = removeHighlight(progress.highlightStore, { slug: course.slug, lessonId, id });
  saveProgress();
  // querySelectorAll handles cross-element highlights that produced multiple <mark> nodes
  document.querySelectorAll(`mark[data-hl-id="${id}"]`).forEach(mark => {
    mark.parentNode.replaceChild(document.createTextNode(mark.textContent), mark);
  });
}

/** Show the floating highlight toolbar near the current selection. */
function showHighlightToolbar() {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.toString().trim()) return;
  const body = document.getElementById('lesson-body');
  if (!body) return;
  const range = sel.getRangeAt(0);
  if (!body.contains(range.commonAncestorContainer)) return;
  const rect = range.getBoundingClientRect();
  const toolbar = document.getElementById('hl-toolbar');
  if (!toolbar) return;
  // Show first so offsetHeight/Width reflect actual rendered size
  toolbar.style.display = 'flex';
  // position: fixed — coordinates are relative to viewport, no scroll offset needed
  const idealTop  = rect.top - toolbar.offsetHeight - 8;
  const idealLeft = rect.left + rect.width / 2 - toolbar.offsetWidth / 2;
  toolbar.style.top  = `${Math.max(4, idealTop)}px`;
  toolbar.style.left = `${Math.max(4, Math.min(window.innerWidth - toolbar.offsetWidth - 4, idealLeft))}px`;
}

function hideHighlightToolbar() {
  const t = document.getElementById('hl-toolbar');
  if (t) t.style.display = 'none';
}

// Show toolbar on text selection within the lesson body
document.addEventListener('mouseup', e => {
  const toolbar = document.getElementById('hl-toolbar');
  // Toolbar click: keep it visible so onclick fires
  if (toolbar && toolbar.contains(e.target)) return;
  // Defer so the selection is finalised before we read it
  setTimeout(() => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.toString().trim()) {
      hideHighlightToolbar();
      return;
    }
    const body = document.getElementById('lesson-body');
    if (!body) return;
    try {
      const range = sel.getRangeAt(0);
      if (body.contains(range.commonAncestorContainer)) {
        showHighlightToolbar();
      } else {
        hideHighlightToolbar();
      }
    } catch { hideHighlightToolbar(); }
  }, 0);
});

document.addEventListener('keyup', e => {
  const body = document.getElementById('lesson-body');
  if (body && body.contains(e.target)) setTimeout(showHighlightToolbar, 0);
});

// ── STICKY NOTES PANEL ─────────────────────────────────────

function toggleNotesPanel() {
  const panel = document.getElementById('notes-panel');
  if (!panel) return;
  const isOpen = panel.classList.toggle('notes-panel-open');
  if (isOpen && currentLessonId) {
    // Sync the panel textarea with the lesson note area value
    const panelArea = document.getElementById('notes-panel-area');
    const mainArea  = document.getElementById('lesson-note-area');
    if (panelArea && mainArea) panelArea.value = mainArea.value;
  }
}

// ── DRAGGABLE NOTES PANEL ──────────────────────────────────
(function setupNotesDrag() {
  let dragging = false;
  let startX = 0, startY = 0, panelX = 0, panelY = 0;

  document.addEventListener('mousedown', e => {
    const header = e.target.closest('.notes-panel-header');
    if (!header) return;
    const panel = document.getElementById('notes-panel');
    // Only drag when the panel is floating (undocked)
    if (!panel || !panel.classList.contains('notes-panel-floating')) return;
    const rect = panel.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    panelX = rect.left;
    panelY = rect.top;
    dragging = true;
    e.preventDefault();
  });

  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    const panel = document.getElementById('notes-panel');
    if (!panel) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const maxX = window.innerWidth  - panel.offsetWidth  - 4;
    const maxY = window.innerHeight - panel.offsetHeight - 4;
    panel.style.left = Math.max(4, Math.min(maxX, panelX + dx)) + 'px';
    panel.style.top  = Math.max(4, Math.min(maxY, panelY + dy)) + 'px';
  });

  document.addEventListener('mouseup', () => { dragging = false; });
})();

/** Toggle the panel between docked (fixed corner) and floating (draggable anywhere). */
function toggleNotesDock() {
  const panel = document.getElementById('notes-panel');
  const btn   = document.getElementById('notes-dock-btn');
  if (!panel) return;

  const SVG_UNDOCK = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 1h4v4"/><path d="M11 1L6 6"/><path d="M5 11H1V7"/><path d="M1 11l5-5"/></svg>';
  const SVG_DOCK   = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5H7V1"/><path d="M7 5L12 0"/><path d="M1 7h4v4"/><path d="M5 7L0 12"/></svg>';

  const isNowFloating = panel.classList.toggle('notes-panel-floating');
  if (isNowFloating) {
    // Undock: switch from bottom/left CSS to absolute top/left at current position
    const rect = panel.getBoundingClientRect();
    panel.style.bottom = 'auto';
    panel.style.left   = rect.left + 'px';
    panel.style.top    = rect.top  + 'px';
    if (btn) { btn.innerHTML = SVG_DOCK;   btn.title = 'Dock panel';   btn.setAttribute('aria-label', 'Dock notes panel'); }
  } else {
    // Dock: clear inline position overrides — CSS rules snap it back to bottom-left
    panel.style.bottom = '';
    panel.style.left   = '';
    panel.style.top    = '';
    if (btn) { btn.innerHTML = SVG_UNDOCK; btn.title = 'Float panel';  btn.setAttribute('aria-label', 'Undock notes panel'); }
  }
}


// ── NOTE FORMATTING TOOLBAR ────────────────────────────────

/**
 * Insert or toggle markdown formatting at the cursor in a textarea.
 * Block types (h1, h2, h3, ul, ol) prefix each selected line.
 * Inline types (bold, italic, code) wrap/unwrap the selection.
 */
function insertNoteFormat(type, targetId) {
  const ta = document.getElementById(targetId);
  if (!ta) return;
  const start = ta.selectionStart;
  const end   = ta.selectionEnd;
  const val   = ta.value;
  const sel   = val.slice(start, end);
  let newVal, newStart, newEnd;

  if (['h1','h2','h3','ul','ol'].includes(type)) {
    const prefix = { h1: '# ', h2: '## ', h3: '### ', ul: '- ', ol: '1. ' }[type];
    const lineStart  = val.lastIndexOf('\n', start - 1) + 1;
    const lineEndIdx = val.indexOf('\n', end);
    const lineEnd    = lineEndIdx === -1 ? val.length : lineEndIdx;
    const prefixed   = val.slice(lineStart, lineEnd).split('\n').map(line =>
      line.startsWith(prefix) ? line.slice(prefix.length) : prefix + line
    ).join('\n');
    newVal   = val.slice(0, lineStart) + prefixed + val.slice(lineEnd);
    newStart = lineStart;
    newEnd   = lineStart + prefixed.length;
  } else {
    const markers = { bold: '**', italic: '_', code: '`' };
    const m = markers[type];
    if (!m) return;
    if (sel.startsWith(m) && sel.endsWith(m) && sel.length >= m.length * 2) {
      newVal   = val.slice(0, start) + sel.slice(m.length, -m.length) + val.slice(end);
      newStart = start;
      newEnd   = end - m.length * 2;
    } else {
      newVal   = val.slice(0, start) + m + sel + m + val.slice(end);
      newStart = start + m.length;
      newEnd   = end + m.length;
    }
  }

  ta.value = newVal;
  ta.setSelectionRange(newStart, newEnd);
  ta.focus();
  ta.dispatchEvent(new Event('input', { bubbles: true }));
}

/** Returns the HTML string for a formatting toolbar targeting a given textarea id. */
function noteToolbarHTML(targetId) {
  return `<div class="note-toolbar" role="toolbar" aria-label="Note formatting">
    <button class="note-tb-btn" title="Heading 1" onmousedown="event.preventDefault()" onclick="insertNoteFormat('h1','${targetId}')">H1</button>
    <button class="note-tb-btn" title="Heading 2" onmousedown="event.preventDefault()" onclick="insertNoteFormat('h2','${targetId}')">H2</button>
    <span class="note-tb-sep"></span>
    <button class="note-tb-btn note-tb-b" title="Bold" onmousedown="event.preventDefault()" onclick="insertNoteFormat('bold','${targetId}')"><strong>B</strong></button>
    <button class="note-tb-btn note-tb-i" title="Italic" onmousedown="event.preventDefault()" onclick="insertNoteFormat('italic','${targetId}')"><em>I</em></button>
    <button class="note-tb-btn" title="Inline code" onmousedown="event.preventDefault()" onclick="insertNoteFormat('code','${targetId}')" style="font-family:monospace;letter-spacing:-1px">\`\`</button>
    <span class="note-tb-sep"></span>
    <button class="note-tb-btn" title="Bullet list" onmousedown="event.preventDefault()" onclick="insertNoteFormat('ul','${targetId}')">• List</button>
    <button class="note-tb-btn" title="Numbered list" onmousedown="event.preventDefault()" onclick="insertNoteFormat('ol','${targetId}')">1. List</button>
  </div>`;
}

/** Tiny safe markdown renderer for displaying saved notes. XSS-safe via early HTML escaping. */
function renderMarkdownNote(text) {
  if (!text?.trim()) return '';
  const esc    = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const inline = s => s
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/_([^_\n]+)_/g, '<em>$1</em>')
    .replace(/`([^`\n]+)`/g, '<code>$1</code>');
  const lines = text.split('\n');
  const out = [];
  let inUl = false, inOl = false;
  const closeList = () => {
    if (inUl) { out.push('</ul>'); inUl = false; }
    if (inOl) { out.push('</ol>'); inOl = false; }
  };
  for (const raw of lines) {
    const line = esc(raw);
    const h3 = line.match(/^### (.+)/);
    const h2 = line.match(/^## (.+)/);
    const h1 = line.match(/^# (.+)/);
    const ul = line.match(/^- (.+)/);
    const ol = line.match(/^\d+\. (.+)/);
    if (!ul && inUl) { out.push('</ul>'); inUl = false; }
    if (!ol && inOl) { out.push('</ol>'); inOl = false; }
    if (h3)        { closeList(); out.push(`<h3>${inline(h3[1])}</h3>`); }
    else if (h2)   { closeList(); out.push(`<h2>${inline(h2[1])}</h2>`); }
    else if (h1)   { closeList(); out.push(`<h1>${inline(h1[1])}</h1>`); }
    else if (ul)   { if (!inUl) { out.push('<ul>'); inUl = true; } out.push(`<li>${inline(ul[1])}</li>`); }
    else if (ol)   { if (!inOl) { out.push('<ol>'); inOl = true; } out.push(`<li>${inline(ol[1])}</li>`); }
    else if (!line.trim()) out.push('<div class="note-blank-line"></div>');
    else           out.push(`<p>${inline(line)}</p>`);
  }
  closeList();
  return out.join('\n');
}

// ── GLOBAL BINDINGS (expose functions used in inline HTML onclick attributes) ──
Object.assign(window, {
  loadCourse, showView, showModule, toggleModule,
  showLesson, markDone, showModcheck, toggleModcheckAnswer,
  checkModcheckAnswer, overrideModcheckScore, retakeModcheck,
  scoreModcheckQ, selectModcheckOption, submitModcheck, renderPlan, promptQuiz,
  submitQuiz, selectOption, renderCodeView, showChallenge,
  renderApplicationsView, showPracticalApplication,
  runChallengeTests, submitChallenge, renderCards, startCardSession,
  resetCardSession, restartCardSession, flipCard,
  rateCard, setCardConfidence, selectQuizConfidence, selectPath, loadCards, loadQuiz, loadLessonFile,
  exportNotes, filterNotes, renderMistakesView, openMistakeSource, resolveMistakeEntry,
  pomodoroStart, pomodoroPause, pomodoroReset, pomodoroSetMode, pomodoroToggleCollapse,
  saveFeynmanText, feynmanReveal,
  startSpeedRound, renderSpeedRoundCard, rateSpeedCard, renderSpeedRoundResult,
  applyHighlight, removeHighlightClick, toggleNotesPanel, toggleNotesDock,
  insertNoteFormat,
});

// ── KEYBOARD SHORTCUTS ───────────────────────────────────────
document.addEventListener('keydown', e => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable) return;
  const inCardsView = document.getElementById('nav-cards')?.classList.contains('active');
  const view = inCardsView ? 'cards' : 'other';
  const action = mapKeyToCardAction(e.key, { view, flipped: cardSession.flipped });
  if (!action) return;
  e.preventDefault();
  if (action === 'flip') flipCard();
  else if (action === 'rate-hard') rateCard(1);
  else if (action === 'rate-okay') rateCard(3);
  else if (action === 'rate-easy') rateCard(5);
});

// ── STARTUP: auto-load from home page ─────────────────────
initPomodoro();
(function autoLoad() {
  const params = new URLSearchParams(window.location.search);
  const slug   = params.get('course');
  if (!slug) return;

  const pendingKey  = 'grove_pending_bundle_' + slug;
  const pendingJson = sessionStorage.getItem(pendingKey);
  if (pendingJson) {
    sessionStorage.removeItem(pendingKey);
    try {
      initFromBundle(JSON.parse(pendingJson));
    } catch (e) {
      alert('Could not load bundle: ' + e.message);
    }
    return;
  }

  const bundleUrl = new URL(`../curriculum/${slug}/bundle.json`, window.location.href);

  fetch(bundleUrl)
    .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status} fetching bundle`); return r.json(); })
    .then(data => initFromBundle(data))
    .catch(err => {
      console.error('[Grove] Auto-load failed for slug:', slug, err);
      const el = document.getElementById('main');
      if (el) el.innerHTML = `<div style="padding:2rem;color:var(--muted)">
        <p style="margin-bottom:0.5rem">Could not load course <strong>${slug}</strong>.</p>
        <p style="font-size:13px">Make sure the server is running from the <code>grove/</code> folder and the bundle exists at <code>curriculum/${slug}/bundle.json</code>.</p>
      </div>`;
    });
})();
