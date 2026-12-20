import { simpleMarkdown }                                       from './modules/markdown.js';
import { sm2Step }                                              from './modules/sm2.js';
import { getJSON, setJSON }                                     from './modules/storage.js';
import { masteryFromQuiz, masteryFromCard, masteryFromCodeChallenge } from './modules/mastery.js';
import { computeQuizScore, assessmentEntries }                  from './modules/quiz.js';
import { isModcheckUnlocked as _isModcheckUnlocked, submitModcheckLogic } from './modules/modcheck.js';
import { moduleProgress as _moduleProgress, isLessonLocked as _isLessonLocked } from './modules/progress-utils.js';
import { computeNextSteps as _computeNextSteps }                from './modules/planner.js';
import { buildCardModuleSummaries, getReachedModuleIds, getReviewableCards } from './modules/cards.js';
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
import { renderProjectView, saveProjectState, loadProjectState, addProjectFile, deleteProjectFile, runProjectTests } from './modules/projects.js';
import { saveHighlight, removeHighlight, getHighlights }        from './modules/highlights.js';
import { lookup as glossaryLookup, searchTerms as glossarySearch, listAll as glossaryListAll } from './modules/glossary.js';
import { insertNoteFormat, noteToolbarHTML, renderMarkdownNote } from './modules/note-formatting.js';
import { detectFunctionName, evalJavaScript, evalPython, evalRust, renderTestResults } from './modules/code-execution.js';
import { toggleNotesPanel as toggleNotesPanelModule, toggleNotesDock as toggleNotesDockModule, initNotesPanelDrag } from './modules/notes-panel.js';
import { renderProgressHTML, renderPathsHTML }                  from './modules/views/progress-view.js';
import { renderGlossaryHTML, renderApplicationsHTML, renderNotesHTML, renderMistakesHTML } from './modules/views/panel-views.js';
import { renderModuleCardHTML, renderModuleHTML }               from './modules/views/lesson-views.js';
import { renderPlanHTML }                                       from './modules/views/plan-view.js';
import { initTheme, setTheme }                                  from './modules/theme-manager.js';
import { initShell }                                           from './modules/views/shell-nav.js';
import { mountCoursePicker }                                   from './modules/views/course-picker-view.js';
import { cardsDueStatusHTML, getClozeSource }                from './modules/views/card-review-view.js';
import { createLearningController }                              from './modules/learning-controller.js';
import { gradeCard, effectiveQuality }                           from './modules/grading.js';
import { renderSandboxView, saveVersion, loadVersion, listVersions, exportCode, importCode, clearSandbox } from './modules/sandbox.js';
import {
  renderConfidenceOptions,
  renderCardView,
  flipCardLogic,
  isAccidentalReveal,
  setCardConfidenceLogic,
  rateCardLogic,
  renderQuizView,
  renderQuestion,
  selectOptionLogic,
  selectQuizConfidenceLogic,
  submitQuizLogic,
} from './modules/views/review-views.js';

// ── THEME INITIALIZATION ───────────────────────────────────
// Initialize theme as early as possible to avoid flash of unstyled content
initTheme();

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

const learning = createLearningController({
  getState: () => ({ course, cards, progress, bundle, cardSession, concepts }),
  save: saveProgress,
  rerenderCards: renderCards,
  renderCard,
  renderPlan,
});

function countMojibakeMarkers(text) {
  if (!text) return 0;
  const matches = String(text).match(/Ã.|Â.|â.|â€|â€™|â€œ|â€�|â€“|â€”|â€¦|â†’|â‰¤|â‰¥/g);
  return matches ? matches.length : 0;
}

function repairLikelyMojibake(value) {
  if (typeof value !== 'string' || !value) return value;
  
  // Replace mojibake patterns using String.fromCharCode to avoid encoding issues in this file
  // Pattern: â€" (U+00E2 U+20AC U+201D) → em-dash (U+2014)
  const patterns = [
    { bad: String.fromCharCode(0x00E2, 0x20AC, 0x201D), good: String.fromCharCode(0x2014) },  // em-dash
    { bad: String.fromCharCode(0x00E2, 0x20AC, 0x201C), good: String.fromCharCode(0x2013) },  // en-dash
    { bad: String.fromCharCode(0x00E2, 0x20AC, 0x2122), good: String.fromCharCode(0x2019) },  // right single quote
    { bad: String.fromCharCode(0x00E2, 0x20AC, 0x0153), good: String.fromCharCode(0x201C) },  // left double quote
    { bad: String.fromCharCode(0x00E2, 0x20AC, 0xFFFD), good: String.fromCharCode(0x201D) },  // right double quote
    { bad: String.fromCharCode(0x00E2, 0x20AC, 0x00A6), good: String.fromCharCode(0x2026) },  // ellipsis
    { bad: String.fromCharCode(0x00E2, 0x2020, 0x2019), good: String.fromCharCode(0x2192) },  // right arrow
    { bad: String.fromCharCode(0x00E2, 0x2030, 0x00A4), good: String.fromCharCode(0x2264) },  // less-than or equal
    { bad: String.fromCharCode(0x00E2, 0x2030, 0x00A5), good: String.fromCharCode(0x2265) },  // greater-than or equal
  ];
  
  let result = value;
  for (const {bad, good} of patterns) {
    result = result.split(bad).join(good);
  }
  return result;
}

function normalizeCardTextFields(card) {
  return {
    ...card,
    front: repairLikelyMojibake(card.front),
    back: repairLikelyMojibake(card.back),
    source_ref: repairLikelyMojibake(card.source_ref),
  };
}

function saveProgress() {
  if (!course) return;
  setJSON('grove_progress_' + course.slug, progress);
}

function loadProgress() {
  if (!course) return;
  progress = getJSON('grove_progress_' + course.slug, { lessons: {}, cards: {}, quizzes: {}, codeChallenges: {}, modchecks: {} });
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
  assessments = { ...data.quizzes };
  loadProgress();
  // Initialize SR on all cards and merge saved state
  cards = (data.cards || []).map(rawCard => {
    const c = normalizeCardTextFields(rawCard);
    const sr = { ease: 2.5, interval: 0, reviews: 0, lapses: 0, next_review: null, ...(c.sr || {}) };
    const saved = progress.cards[c.id];
    if (saved) Object.assign(sr, saved);
    return { ...c, sr };
  });
  cardSession = { queue: [], current: 0, flipped: false, moduleId: null, label: '', confidence: null, lastCardCorrect: null };
  buildSidebar();
  showView('plan');
  document.dispatchEvent(new CustomEvent('grove:course', { detail: { title: course?.title ?? '' } }));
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
  const nassessments = document.getElementById('nav-assessments');
  const hasAssessments = assessmentEntries(course, data.quizzes).length > 0;
  if (nassessments) nassessments.style.display = hasAssessments ? '' : 'none';

  // Academic mode nav
  const isAcademic = (data.learner?.course_mode === 'academic');
  const nsyllabus = document.getElementById('nav-syllabus');
  const nreflections = document.getElementById('nav-reflections');
  const hasSyllabus = !!data.syllabus;
  const hasReflections = Object.keys(data.reflections || {}).length > 0 || !!data.finalEssay;
  if (nsyllabus) nsyllabus.style.display = (isAcademic && hasSyllabus) ? '' : 'none';
  if (nreflections) nreflections.style.display = hasReflections ? '' : 'none';

  updateAdaptiveNavDots();
}

function loadCards(file) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      cards = (data.cards || []).map(normalizeCardTextFields);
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
    pretest:        progress.pretest,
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
  main.innerHTML = renderProgressHTML(bundle, progress, concepts);
  main.querySelector('.flex')?.insertAdjacentHTML('afterend', learning.outcomesHTML());
}

function renderPaths() {
  const main = document.getElementById('main');
  main.innerHTML = renderPathsHTML(bundle, progress, learningPaths);
}

function selectPath(pathId) {
  progress.selectedPath = pathId || null;
  saveProgress();
  renderPaths();
}

// ── GLOSSARY ───────────────────────────────────────────────
function renderGlossaryView(query) {
  const main = document.getElementById('main');
  main.innerHTML = renderGlossaryHTML(glossary, query, {
    search: glossarySearch,
    listAll: glossaryListAll
  });
}

// ── SANDBOX ────────────────────────────────────────────────
function renderSandbox() {
  const main = document.getElementById('main');
  main.innerHTML = renderSandboxView();
  initSandboxInteractivity();
}

function initSandboxInteractivity() {
  const editor = document.getElementById('sandbox-editor');
  const languageSelector = document.getElementById('sandbox-language-selector');
  const versionHistory = document.getElementById('sandbox-version-history');
  const exportBtn = document.getElementById('sandbox-export-btn');
  const importBtn = document.getElementById('sandbox-import-btn');
  const importInput = document.getElementById('sandbox-import-input');
  const promptBuilderBtn = document.getElementById('sandbox-prompt-builder-btn');
  const clearBtn = document.getElementById('sandbox-clear-btn');
  const previewPanel = document.getElementById('sandbox-preview-panel');
  const runPreviewBtn = document.getElementById('sandbox-run-preview-btn');
  const previewIframe = document.getElementById('sandbox-preview');
  const promptDialog = document.getElementById('sandbox-prompt-dialog');
  const problemDescription = document.getElementById('sandbox-problem-description');
  const copyPromptBtn = document.getElementById('sandbox-copy-prompt-btn');
  const closePromptDialogBtn = document.getElementById('sandbox-close-prompt-dialog-btn');

  let currentLanguage = 'javascript';
  let currentCode = '';
  
  // Load saved state
  const savedState = JSON.parse(localStorage.getItem('grove:sandbox_current') || '{}');
  if (savedState.code) {
    editor.value = savedState.code;
    currentCode = savedState.code;
  }
  if (savedState.language) {
    languageSelector.value = savedState.language;
    currentLanguage = savedState.language;
  }

  // Update preview panel visibility
  function updatePreviewVisibility() {
    previewPanel.style.display = currentLanguage === 'html' ? 'block' : 'none';
  }
  updatePreviewVisibility();

  // Load version history
  function refreshVersionHistory() {
    const versions = listVersions();
    versionHistory.innerHTML = '<option value="">Current (unsaved)</option>';
    versions.forEach(v => {
      const date = new Date(v.timestamp);
      const label = `${date.toLocaleDateString()} ${date.toLocaleTimeString()} - ${v.language}`;
      const option = document.createElement('option');
      option.value = v.id;
      option.textContent = label;
      versionHistory.appendChild(option);
    });
  }
  refreshVersionHistory();

  // Language selector change
  languageSelector.addEventListener('change', () => {
    currentLanguage = languageSelector.value;
    updatePreviewVisibility();
    saveCurrent();
  });

  // Code editor change
  editor.addEventListener('input', () => {
    currentCode = editor.value;
  });

  // Version history selection
  versionHistory.addEventListener('change', () => {
    const versionId = versionHistory.value;
    if (!versionId) return;
    
    const version = loadVersion(versionId);
    if (version) {
      editor.value = version.code;
      currentCode = version.code;
      languageSelector.value = version.language;
      currentLanguage = version.language;
      updatePreviewVisibility();
    }
  });

  // Save current state
  function saveCurrent() {
    localStorage.setItem('grove:sandbox_current', JSON.stringify({
      code: currentCode,
      language: currentLanguage,
      timestamp: Date.now()
    }));
  }

  // Keyboard shortcuts
  editor.addEventListener('keydown', (e) => {
    // Ctrl+S or Cmd+S: Save version
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      const versionId = saveVersion(currentCode, currentLanguage);
      refreshVersionHistory();
      saveCurrent();
      
      // Show brief confirmation
      const msg = document.createElement('div');
      msg.textContent = 'Version saved!';
      msg.style.cssText = 'position:fixed;top:20px;right:20px;background:var(--accent);color:white;padding:8px 16px;border-radius:4px;z-index:9999';
      document.body.appendChild(msg);
      setTimeout(() => msg.remove(), 2000);
    }
    
    // Ctrl+Enter: Run code (for HTML mode)
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (currentLanguage === 'html') {
        runPreview();
      }
    }
  });

  // Export button
  exportBtn.addEventListener('click', () => {
    const code = editor.value || '';
    const extensions = { javascript: 'js', python: 'py', html: 'html' };
    const ext = extensions[currentLanguage] || 'txt';
    const filename = `sandbox-${Date.now()}.${ext}`;
    
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Import button
  importBtn.addEventListener('click', () => {
    importInput.click();
  });

  importInput.addEventListener('change', () => {
    const file = importInput.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      editor.value = content;
      currentCode = content;
      saveCurrent();
      
      // Try to detect language from file extension
      const ext = file.name.split('.').pop().toLowerCase();
      const langMap = { js: 'javascript', py: 'python', html: 'html', htm: 'html' };
      if (langMap[ext]) {
        languageSelector.value = langMap[ext];
        currentLanguage = langMap[ext];
        updatePreviewVisibility();
      }
    };
    reader.readAsText(file);
    importInput.value = ''; // Reset for next import
  });

  // Prompt builder button
  promptBuilderBtn.addEventListener('click', () => {
    promptDialog.style.display = 'flex';
    problemDescription.focus();
  });

  // Copy prompt button
  copyPromptBtn.addEventListener('click', async () => {
    const problem = problemDescription.value.trim();
    if (!problem) {
      problemDescription.focus();
      return;
    }
    
    const code = editor.value || '';
    const prompt = `I'm working on ${problem}. Here's my current ${currentLanguage} code:\n\n${code}\n\nCan you help me with this?`;
    
    try {
      await navigator.clipboard.writeText(prompt);
      
      // Show confirmation
      copyPromptBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyPromptBtn.textContent = 'Copy Prompt';
        promptDialog.style.display = 'none';
        problemDescription.value = '';
      }, 1000);
    } catch (err) {
      console.error('Failed to copy:', err);
      alert('Failed to copy to clipboard. Please copy manually.');
    }
  });

  // Close prompt dialog button
  closePromptDialogBtn.addEventListener('click', () => {
    promptDialog.style.display = 'none';
    problemDescription.value = '';
  });

  // Run preview button (HTML mode only)
  function runPreview() {
    const code = editor.value || '';
    previewIframe.srcdoc = code;
  }
  
  if (runPreviewBtn) {
    runPreviewBtn.addEventListener('click', runPreview);
  }

  // Clear button
  clearBtn.addEventListener('click', () => {
    if (!confirm('Are you sure you want to clear all saved versions? This cannot be undone.')) {
      return;
    }
    clearSandbox();
    refreshVersionHistory();
    
    // Show confirmation
    const msg = document.createElement('div');
    msg.textContent = 'All versions cleared!';
    msg.style.cssText = 'position:fixed;top:20px;right:20px;background:var(--danger);color:white;padding:8px 16px;border-radius:4px;z-index:9999';
    document.body.appendChild(msg);
    setTimeout(() => msg.remove(), 2000);
  });

  // Auto-save on blur
  editor.addEventListener('blur', saveCurrent);
}

// ── ASSESSMENTS ────────────────────────────────────────────
function renderAssessments() {
  const main = document.getElementById('main');
  
  const modulesWithAssessments = assessmentEntries(course, bundle?.quizzes);
  
  let html = '<h1>Assessments</h1>';
  
  if (modulesWithAssessments.length === 0) {
    html += '<p class="text-muted">No assessments available in this course.</p>';
  } else {
    modulesWithAssessments.forEach(m => {
      const quizProgress = progress.quizzes[m.id];
      const status = quizProgress ? `Score: ${quizProgress.score}%` : 'Not yet taken';
      
      html += `
        <div class="card" style="margin-bottom: 1rem">
          <h3>${escapeHtml(m.title)}</h3>
          <div class="text-muted" style="margin-bottom: 0.5rem">${status}</div>
          <button class="btn btn-primary" onclick="promptQuiz('${m.id}')">
            ${quizProgress ? 'Retake' : 'Take quiz'}
          </button>
        </div>
      `;
    });
  }
  
  main.innerHTML = html;
}


// ── SYLLABUS (academic mode) ───────────────────────────────
function renderSyllabus() {
  const main = document.getElementById('main');
  if (!bundle?.syllabus) {
    main.innerHTML = '<div class="card"><h1>Syllabus</h1><p class="text-muted">No syllabus file found in this bundle.</p></div>';
    return;
  }
  main.innerHTML = `
    <div class="lesson-body card" style="max-width:800px;margin:0 auto">
      ${simpleMarkdown(bundle.syllabus)}
    </div>
  `;
}

// ── REFLECTIONS & FINAL ESSAY (all modes) ─────────────────
function renderReflectionsView(moduleId = null) {
  const main = document.getElementById('main');
  const reflections = bundle?.reflections ?? {};
  const finalEssay  = bundle?.finalEssay ?? null;
  const modules = course?.modules ?? [];

  let html = '<h1>Reflections &amp; synthesis essay</h1>';
  html += '<p class="text-muted" style="margin-bottom:1.5rem">Short-answer reflections and the synthesis essay deepen retention by requiring you to generate answers from memory — more effective than re-reading.</p>';

  // Module reflections
  const modulesWithReflections = modules.filter(m => reflections[m.id]);
  if (modulesWithReflections.length) {
    html += '<h2>Module reflections</h2>';
    modulesWithReflections.forEach(m => {
      const isOpen = moduleId === m.id;
      html += `
        <div class="card" style="margin-bottom:1rem">
          <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer"
               onclick="toggleReflection('${m.id}')">
            <div>
              <div style="font-weight:500">${m.id} · ${m.title}</div>
              <div class="text-muted" style="font-size:12px">Short-answer reflection</div>
            </div>
            <span id="rf-chevron-${m.id}" style="font-size:18px">${isOpen ? '▲' : '▼'}</span>
          </div>
          <div id="rf-body-${m.id}" style="display:${isOpen ? 'block' : 'none'};margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border)">
            <div class="lesson-body">${simpleMarkdown(reflections[m.id])}</div>
          </div>
        </div>
      `;
    });
  } else {
    html += '<p class="text-muted">No module reflections found in this bundle.</p>';
  }

  // Final synthesis essay
  if (finalEssay) {
    html += `
      <h2 style="margin-top:2rem">Final synthesis essay</h2>
      <div class="card">
        <div class="lesson-body">${simpleMarkdown(finalEssay)}</div>
      </div>
    `;
  }

  main.innerHTML = html;
}

function toggleReflection(moduleId) {
  const body = document.getElementById('rf-body-' + moduleId);
  const chevron = document.getElementById('rf-chevron-' + moduleId);
  if (!body) return;
  const isOpen = body.style.display !== 'none';
  body.style.display = isOpen ? 'none' : 'block';
  if (chevron) chevron.textContent = isOpen ? '▼' : '▲';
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
  ['plan','cards','code','applications','notes','mistakes','progress','paths','glossary','assessments','syllabus','reflections','sandbox','projects'].forEach(v => {
    const el = document.getElementById('nav-' + v);
    if (el) el.classList.toggle('active', v === view);
  });
  // Hide lesson-only overlays when navigating away
  const trigger = document.getElementById('notes-panel-trigger');
  if (trigger) trigger.style.display = 'none';
  const panel = document.getElementById('notes-panel');
  if (panel) panel.classList.remove('notes-panel-open');
  if (view === 'plan')        renderPlan();
  if (view === 'cards')       renderCards();
  if (view === 'code')        renderCodeView();
  if (view === 'applications') renderApplicationsView();
  if (view === 'notes')       renderNotesView();
  if (view === 'mistakes')    renderMistakesView();
  if (view === 'progress')    renderProgress();
  if (view === 'paths')       renderPaths();
  if (view === 'glossary')    renderGlossaryView();
  if (view === 'assessments') renderAssessments();
  if (view === 'syllabus')    renderSyllabus();
  if (view === 'reflections') renderReflectionsView();
  if (view === 'sandbox')  renderSandbox();
  if (view === 'projects') renderProjectsView();
}

function showModule(moduleId) {
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const el = document.getElementById('nav-m-' + moduleId);
  if (el) el.classList.add('active');
  renderModule(moduleId);
}

// ── GUIDED PROJECTS ────────────────────────────────────────
let currentProject = null;

function renderProjectsView() {
  const main = document.getElementById('main');
  const projects = bundle.projects || [];
  
  if (projects.length === 0) {
    main.innerHTML = `
      <div class="empty-state">
        <h1>No Projects Available</h1>
        <p>Projects will appear here once added to the course bundle.</p>
      </div>
    `;
    return;
  }
  
  main.innerHTML = `
    <div class="projects-list-container">
      <h1>Guided Projects</h1>
      <p class="projects-intro">Build real-world applications step-by-step with AI-powered guidance.</p>
      
      <div class="projects-grid">
        ${projects.map(p => {
          const savedState = loadProjectState(p.id);
          const completedMilestones = savedState?.milestones?.filter(m => m.completed).length || 0;
          const totalMilestones = p.milestones.length;
          const progress = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;
          const isStarted = !!savedState;
          
          return `
            <div class="project-card" onclick="renderProject('${p.id}')">
              <h3>${p.title}</h3>
              <p class="project-card-description">${p.description || ''}</p>
              <div class="project-card-meta">
                <span>${totalMilestones} milestones</span>
                ${isStarted ? `<span class="project-progress-badge">${progress}% complete</span>` : ''}
              </div>
              <button class="btn-primary">
                ${isStarted ? 'Continue' : 'Start'} Project →
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderProject(projectId) {
  const main = document.getElementById('main');
  const project = loadProjectState(projectId) || bundle.projects?.find(p => p.id === projectId);
  
  if (!project) {
    main.innerHTML = '<p>Project not found</p>';
    return;
  }
  
  currentProject = project;
  main.innerHTML = renderProjectView(project);
  initProjectInteractivity();
}

function initProjectInteractivity() {
  if (!currentProject) return;
  
  const editor = document.getElementById('project-editor');
  if (!editor) return;
  
  // Auto-save on edit
  let saveTimeout;
  editor.addEventListener('input', () => {
    const activeFile = currentProject.files.find(f => f.name === currentProject.activeFile) 
      || currentProject.files[0];
    if (activeFile) {
      activeFile.content = editor.value;
    }
    
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      saveProjectState(currentProject);
    }, 1000);
  });
  
  // Auto-save on blur
  editor.addEventListener('blur', () => {
    saveProjectState(currentProject);
  });
}

// Project global functions (called from HTML onclick)
window.toggleMilestone = function(projectId, milestoneId) {
  if (!currentProject || currentProject.id !== projectId) return;
  
  const milestone = currentProject.milestones.find(m => m.id === milestoneId);
  if (milestone) {
    milestone.completed = !milestone.completed;
    saveProjectState(currentProject);
    renderProject(projectId);
  }
};

window.switchProjectFile = function(projectId, fileName) {
  if (!currentProject || currentProject.id !== projectId) return;
  
  currentProject.activeFile = fileName;
  saveProjectState(currentProject);
  renderProject(projectId);
};

window.promptAddFile = function(projectId) {
  if (!currentProject || currentProject.id !== projectId) return;
  
  const fileName = prompt('Enter file name (e.g., utils.js, styles.css):');
  if (!fileName) return;
  
  const ext = fileName.split('.').pop();
  const languageMap = {
    'js': 'javascript',
    'ts': 'typescript',
    'py': 'python',
    'html': 'html',
    'css': 'css',
    'json': 'json'
  };
  const language = languageMap[ext] || 'javascript';
  
  addProjectFile(currentProject, fileName, language);
  currentProject.activeFile = fileName;
  saveProjectState(currentProject);
  renderProject(projectId);
};

window.runProjectCode = function(projectId) {
  // Placeholder - integrate with code-execution.js
  const output = document.getElementById('project-output');
  if (output) {
    output.innerHTML = '<p>Code execution coming soon...</p>';
  }
};

window.runProjectTests = function(projectId) {
  if (!currentProject || currentProject.id !== projectId) return;
  
  const results = runProjectTests(currentProject);
  const output = document.getElementById('project-output');
  if (output) {
    output.innerHTML = `
      <div class="test-results">
        <p><strong>Tests Complete:</strong></p>
        <p>✓ Passed: ${results.passed}</p>
        <p>✗ Failed: ${results.failed}</p>
      </div>
    `;
  }
};

window.showAIGuidance = function(projectId) {
  if (!currentProject || currentProject.id !== projectId) return;
  
  const nextMilestone = currentProject.milestones.find(m => !m.completed);
  const prompt = `I'm working on: ${currentProject.title}

Current milestone: ${nextMilestone ? nextMilestone.title : 'All milestones complete!'}

${currentProject.description}

Can you help me with the next step?`;
  
  if (navigator.clipboard) {
    navigator.clipboard.writeText(prompt);
    alert('AI guidance prompt copied to clipboard! Paste it into your AI assistant.');
  } else {
    alert(prompt);
  }
};

window.exportProject = function(projectId) {
  if (!currentProject || currentProject.id !== projectId) return;
  
  const blob = new Blob([JSON.stringify(currentProject, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${projectId}-export.json`;
  a.click();
  URL.revokeObjectURL(url);
};

// ── LEARNING PLAN ──────────────────────────────────────────
function renderPlan() {
  const m = document.getElementById('main');
  const nextSteps = computeNextSteps();
  const dueMistakes = getDueMistakes(progress.mistakeJournal);
  const mistakeSummary = summarizeMistakeJournal(progress.mistakeJournal);
  const confidenceSummary = summarizeConfidenceLog(progress.confidenceLog);
  const sessionPlan = buildSessionPlan(nextSteps);

  m.innerHTML = learning.planExtrasHTML() + renderPlanHTML(course, progress, bundle, sessionPlan, nextSteps, mistakeSummary, dueMistakes, confidenceSummary, renderModuleCard);
  updateOverallProgress();
}

function renderModuleCard(m) {
  return renderModuleCardHTML(m, progress, bundle, {
    moduleProgress,
    isLessonLocked,
    isModcheckUnlocked
  });
}

function toggleModule(id) {
  const el = document.getElementById('ll-' + id);
  if (el) el.classList.toggle('open');
}

function renderModule(moduleId) {
  const m = course.modules.find(x => x.id === moduleId);
  if (!m) return;
  const main = document.getElementById('main');
  const cardSummary = buildCardModuleSummaries({ course, cards, progress }).find(summary => summary.moduleId === moduleId) || null;
  const moduleApplications = getPracticalApplicationsForModule(practicalApplications, moduleId);

  main.innerHTML = renderModuleHTML(m, progress, bundle, cardSummary, moduleApplications, {
    moduleProgress,
    isLessonLocked,
    isModcheckUnlocked
  });
  learning.decorateModule(m);
}

function renderApplicationsView(moduleId = null) {
  const main = document.getElementById('main');
  main.innerHTML = renderApplicationsHTML(bundle, practicalApplications, moduleId, {
    summarize: summarizePracticalApplications,
    flatten: flattenPracticalApplications
  });
}

function renderNotesView() {
  const main = document.getElementById('main');
  const allNotes = getAllNotes(course?.slug || '');
  main.innerHTML = renderNotesHTML(bundle, course, allNotes, renderMarkdownNote);
}

function renderMistakesView() {
  const main = document.getElementById('main');
  main.innerHTML = renderMistakesHTML(bundle, course, progress, summarizeMistakeJournal);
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

function escapeForAnkiField(value) {
  // Cards are already repaired during load, just escape for Anki format
  return String(value ?? '')
    .replace(/\r\n|\r|\n/g, '<br>')
    .replace(/\t/g, '    ');
}

function buildAnkiRows(scope = 'all') {
  if (!course || !cards?.length) return [];

  const reached = getReachedModuleIds(course, progress);
  const selectedCards = scope === 'reached'
    ? cards.filter(card => reached.has(card.module))
    : cards;

  const moduleTitleById = new Map((course.modules || []).map(module => [module.id, module.title || module.id]));
  return selectedCards.map(card => {
    const baseTags = Array.isArray(card.tags) ? card.tags : [];
    const normalizedTags = [
      ...baseTags,
      card.module ? `module-${card.module}` : '',
      card.lesson ? `lesson-${card.lesson}` : '',
      card.type ? `type-${card.type}` : '',
    ].filter(Boolean);

    const moduleTitle = moduleTitleById.get(card.module) || card.module || 'General';
    const courseName = course.slug || 'grove';
    const deck = `${courseName}::${moduleTitle}`;

    return [
      escapeForAnkiField(card.front),
      escapeForAnkiField(card.back),
      escapeForAnkiField(normalizedTags.join(' ')),
      escapeForAnkiField(deck),
    ].join('\t');
  });
}

function exportCardsForAnki(scope = 'all') {
  const rows = buildAnkiRows(scope);
  if (!rows.length) {
    alert('No cards available to export.');
    return;
  }

  const header = [
    '#separator:tab',
    '#html:true',
    '#notetype:Basic',
    '#tags column:3',
    '#deck column:4',
  ].join('\n');

  const content = `${header}\n${rows.join('\n')}\n`;
  const fileScope = scope === 'reached' ? 'reached' : 'all';
  const filename = `${course.slug || 'grove'}-anki-${fileScope}.txt`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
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
  if (bundle?.lessons?.[lessonId]) { highlightLessonCode(); learning.decorateLesson(); }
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
  learning.markStudied();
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
      // Normalize options: convert array to object if needed
      let options = q.options;
      if (Array.isArray(options)) {
        const keys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        options = Object.fromEntries(options.map((text, idx) => [keys[idx], text]));
      }
      
      // Normalize correct answer: convert numeric index to letter key if needed
      let correctAnswer = q.correct;
      if (typeof correctAnswer === 'number') {
        const keys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        correctAnswer = keys[correctAnswer];
      }
      
      const opts = Object.entries(options).map(([k, v]) => `
        <div class="option" id="mcopt-${moduleId}-${q.id}-${k}"
          onclick="selectModcheckOption('${moduleId}','${q.id}','${k}','${correctAnswer}')">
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
      <div class="flex gap-8 items-center" style="flex-wrap:wrap">
        <button class="btn" onclick="exportCardsForAnki('all')">Export all for Anki</button>
        <button class="btn" onclick="exportCardsForAnki('reached')">Export reached for Anki</button>
        <span class="text-muted" style="font-size:12px">Exports tab-separated file with front, back, tags, and deck columns.</span>
      </div>
    </div>
    ${learning.cardToolsHTML()}
    ${cardsDueStatusHTML(reachedDue, cards)}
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
  const queue = learning.buildSessionQueue(scope === 'all'
    ? (cards ?? []).filter(card => card.module === moduleId)
    : dueQueue, { applyLimits: scope !== 'all' });
  if (!summary || !queue.length) {
    cardSession = { queue: [], current: 0, flipped: false, moduleId: null, label: '', confidence: null, lastCardCorrect: null };
    renderCards();
    return;
  }

  cardSession = {
    queue,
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
  renderCardView(cardSession, renderConfidenceOptions, learning.cardViewContext());
}

function skipCard() {
  cardSession.current += 1;
  cardSession.flipped = false;
  renderCard();
}

function flipCard(ev) {
  if (isAccidentalReveal(cardSession, ev)) return;
  flipCardLogic(cardSession);
}

function setCardConfidence(level) {
  setCardConfidenceLogic(cardSession, level);
}

function rateCard(grade) {
  const hintUsed = !!cardSession.hintUsed;
  const quality = effectiveQuality(grade, hintUsed);
  const wasNew = (cardSession.queue[cardSession.current]?.sr?.reviews ?? 0) === 0;
  const result = rateCardLogic(cardSession, quality, (sr, q) => gradeCard(sr, q, { hintUsed }).sr);
  learning.afterCardRated(wasNew);
  
  // Additional app-specific logic not in the extracted module
  const card = cardSession.queue[result.advance ? cardSession.current - 1 : cardSession.current];
  if (result.confidence) {
    logConfidenceAttempt({
      sourceType: 'card',
      sourceId: card.id,
      itemId: card.id,
      moduleId: card.module,
      confidence: result.confidence,
      correct: result.correct,
      conceptIds: card.concepts ?? [],
      answeredAt: new Date().toISOString(),
    });
  }
  if (!result.correct) {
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
  progress.cards[card.id] = { ...card.sr };
  saveProgress();
  updateAdaptiveNavDots();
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
  
  // Bind quizState and renderConfidenceOptions to renderQuestion
  const boundRenderQuestion = (q, i) => renderQuestion(q, i, quizState, renderConfidenceOptions);
  
  renderQuizView(moduleId, quiz, bundle, boundRenderQuestion);
}

function selectOption(qId, key) {
  selectOptionLogic(quizState, qId, key);
}

function selectQuizConfidence(qId, level) {
  selectQuizConfidenceLogic(quizState, qId, level);
}

function submitQuiz(moduleId) {
  const quiz = assessments[moduleId];
  const result = submitQuizLogic(quizState, quiz);
  
  // Additional app-specific logic not in the extracted module
  result.mcqResults.forEach((mcqResult, i) => {
    const q = quiz.questions.filter(q => q.type === 'mcq')[i];
    
    // Normalize options and correct answer for display
    let options = q.options || [];
    let correctAnswer = q.correct;
    
    if (Array.isArray(options)) {
      const keys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      options = Object.fromEntries(options.map((text, idx) => [keys[idx], text]));
      if (typeof correctAnswer === 'number') {
        correctAnswer = keys[correctAnswer];
      }
    } else if (typeof correctAnswer === 'number') {
      const keys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      correctAnswer = keys[correctAnswer];
    }
    
    if (quizState.confidence?.[q.id]) {
      logConfidenceAttempt({
        sourceType: 'quiz',
        sourceId: moduleId,
        itemId: q.id,
        moduleId,
        confidence: quizState.confidence[q.id],
        correct: mcqResult.correct,
        conceptIds: q.concepts ?? [],
        answeredAt: new Date().toISOString(),
      });
    }

    if (!mcqResult.correct) {
      logMistake({
        sourceType: 'quiz',
        sourceId: moduleId,
        itemId: q.id,
        moduleId,
        prompt: q.question || q.prompt,
        learnerAnswer: mcqResult.chosen ? (options?.[mcqResult.chosen] ?? mcqResult.chosen) : 'No answer',
        correctAnswer: options?.[correctAnswer] ?? correctAnswer,
        conceptIds: q.concepts ?? [],
        createdAt: new Date().toISOString(),
      });
    } else {
      resolveMistakesForSuccess({ sourceType: 'quiz', sourceId: moduleId, itemId: q.id });
    }
  });

  progress.quizzes[moduleId] = { score: result.score, date: new Date().toISOString(), passed: result.passed };
  updateConceptMasteryFromQuiz(moduleId);
  saveProgress();
  updateAdaptiveNavDots();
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

  const cloze = getClozeSource(card);
  const questionHtml = cloze ? renderClozeQuestion(escapeHtml(cloze)) : (card.front ?? card.term ?? '');
  const answerHtml = cloze
    ? renderClozeAnswer(escapeHtml(cloze)).replace(/\[\[([^\]]*)\]\]/g, '<strong class="cloze-reveal">$1</strong>')
    : (card.back ?? card.definition ?? '');

  main.innerHTML = `
    <div class="speed-round-header">
      <div class="speed-round-progress">Card ${current + 1} of ${queue.length}</div>
      <div class="speed-round-timer" id="speed-timer">${timerText}</div>
    </div>
    <div class="card speed-round-question">
      <p class="speed-round-prompt">Question</p>
      <h2 style="margin:0">${questionHtml}</h2>
    </div>
    <div class="card speed-round-answer" id="speed-answer" tabindex="-1" hidden style="margin-top:1rem;background:var(--card-bg);border:1px solid var(--border);padding:1rem;border-radius:8px">
      <p class="speed-round-prompt">Answer</p>
      <div style="margin-top:0.5rem">${answerHtml}</div>
    </div>
    <div class="speed-round-actions" id="speed-reveal-row">
      <button class="btn btn-primary" id="speed-reveal-btn" onclick="revealSpeedCard()">Show answer</button>
    </div>
    <div class="speed-round-actions" id="speed-grade-row" hidden>
      <button class="btn btn-danger" onclick="rateSpeedCard(false)">✗ Missed</button>
      <button class="btn btn-success" onclick="rateSpeedCard(true)">✓ Got it</button>
    </div>
  `;
  document.getElementById('speed-reveal-btn')?.focus({ preventScroll: true });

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

function revealSpeedCard() {
  document.getElementById('speed-reveal-row')?.setAttribute('hidden', '');
  document.getElementById('speed-answer')?.removeAttribute('hidden');
  document.getElementById('speed-grade-row')?.removeAttribute('hidden');
  document.getElementById('speed-answer')?.focus({ preventScroll: true });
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
  toggleNotesPanelModule({ getCurrentLessonId: () => currentLessonId });
}

/** Toggle the panel between docked (fixed corner) and floating (draggable anywhere). */
function toggleNotesDock() {
  toggleNotesDockModule();
}


// ── GLOBAL BINDINGS (expose functions used in inline HTML onclick attributes) ──
Object.assign(window, {
  loadCourse, initFromBundle, showView, showModule, toggleModule,
  showLesson, markDone, showModcheck, toggleModcheckAnswer,
  checkModcheckAnswer, overrideModcheckScore, retakeModcheck,
  scoreModcheckQ, selectModcheckOption, submitModcheck, renderPlan, promptQuiz,
  submitQuiz, selectOption, renderCodeView, showChallenge,
  renderApplicationsView, showPracticalApplication,
  runChallengeTests, submitChallenge, renderCards, startCardSession, exportCardsForAnki,
  resetCardSession, restartCardSession, flipCard, skipCard,
  rateCard, setCardConfidence, selectQuizConfidence, selectPath, loadCards, loadQuiz, loadLessonFile,
  exportNotes, filterNotes, renderMistakesView, openMistakeSource, resolveMistakeEntry,
  pomodoroStart, pomodoroPause, pomodoroReset, pomodoroSetMode, pomodoroToggleCollapse,
  saveFeynmanText, feynmanReveal,
  startSpeedRound, renderSpeedRoundCard, rateSpeedCard, revealSpeedCard, renderSpeedRoundResult,
  applyHighlight, removeHighlightClick, toggleNotesPanel, toggleNotesDock,
  insertNoteFormat,
  toggleReflection,
  handleThemeChange: setTheme,  // Theme switcher
  ...learning,
});

// ── KEYBOARD SHORTCUTS ───────────────────────────────────────
document.addEventListener('keydown', e => {
  const reviewing = document.getElementById('fc') && document.getElementById('nav-cards')?.classList.contains('active');
  if (reviewing && e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('#tools-menu:not([hidden])')) {
    const t = e.target;
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) {
      t.blur();
      const m = document.getElementById('main');
      if (m) { m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); }
      return;
    }
    e.preventDefault();
    resetCardSession();
    return;
  }
  if (reviewing && e.key === 'Enter' && e.target.classList?.contains('cloze-input') && !cardSession.flipped) {
    e.preventDefault();
    flipCard(e);
    return;
  }
  if (e.repeat && e.target?.id === 'reveal-btn') { e.preventDefault(); return; }
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable) return;
  const inCardsView = document.getElementById('nav-cards')?.classList.contains('active');
  const view = inCardsView ? 'cards' : 'other';
  const action = mapKeyToCardAction(e.key, { view, flipped: cardSession.flipped, fourButton: true });
  if (!action) return;
  e.preventDefault();
  if (action === 'flip') flipCard(e);
  else if (action === 'rate-hard') rateCard(1);
  else if (action === 'rate-okay') rateCard(3);
  else if (action === 'rate-easy') rateCard(5);
  else if (action.startsWith('grade-')) rateCard(action.slice(6));
});

// ── SIDEBAR RESIZE ──────────────────────────────────────────
function initSidebarResize() {
  const sidebar = document.getElementById('sidebar');
  const handle = document.getElementById('sidebar-resize-handle');
  if (!sidebar || !handle) return;

  // Load saved width
  const savedWidth = localStorage.getItem('grove-sidebar-width');
  if (savedWidth) {
    sidebar.style.width = savedWidth + 'px';
  }

  let isResizing = false;
  let startX = 0;
  let startWidth = 0;

  handle.addEventListener('mousedown', e => {
    isResizing = true;
    startX = e.clientX;
    startWidth = sidebar.offsetWidth;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    e.preventDefault();
  });

  document.addEventListener('mousemove', e => {
    if (!isResizing) return;
    const delta = e.clientX - startX;
    const newWidth = Math.max(180, Math.min(480, startWidth + delta));
    sidebar.style.width = newWidth + 'px';
  });

  document.addEventListener('mouseup', () => {
    if (!isResizing) return;
    isResizing = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    // Save width
    localStorage.setItem('grove-sidebar-width', sidebar.offsetWidth);
  });
}

// ── STARTUP: auto-load from home page ─────────────────────
initPomodoro();
initShell(document);
initNotesPanelDrag();
initSidebarResize();

(function autoLoad() {
  const params = new URLSearchParams(window.location.search);
  const slug   = params.get('course');

  if (!slug && params.get('program') === 'engineering') {
    const main = document.getElementById('main');
    main.textContent = 'Opening Software Engineering Mastery…';
    import('./modules/engineering-program.js')
      .then(({ mountEngineering }) => mountEngineering(main))
      .catch(() => { main.innerHTML = '<p>Program unavailable. <a href="?">Return to Grove</a></p>'; });
    return;
  }

  if (!slug) {
    const main = document.getElementById('main');
    if (!main) return;
    mountCoursePicker(main, { indexUrl: new URL('../curriculum/index.json', window.location.href) });
    return;
  }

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
