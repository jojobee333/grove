/**
 * @file lesson-views.js
 * @description Lesson and module view rendering functions
 * Pure functions that generate HTML for lesson and module pages
 */

/**
 * Render a module card with lesson list and progress
 * @param {Object} module - Module object
 * @param {Object} progress - Progress object
 * @param {Object} bundle - Bundle with modchecks
 * @param {Object} utils - Utility functions {moduleProgress, isLessonLocked, isModcheckUnlocked}
 * @returns {string} HTML string for module card
 */
export function renderModuleCardHTML(module, progress, bundle, utils) {
  const pct = utils.moduleProgress(module);
  const lessons = (module.lessons || []).map(l => {
    const locked  = utils.isLessonLocked(l);
    const done    = !!progress.lessons[l.id];
    const handler = locked ? '' : `onclick="showLesson('${l.id}','${module.id}')"`;
    const lockIcon = locked
      ? `<span title="Complete prerequisites first" style="margin-left:auto;font-size:13px;opacity:0.5">🔒</span>`
      : `<span class="text-muted" style="margin-left:auto">${l.estimated_minutes}m</span>`;
    return `
    <li class="lesson-item${locked ? ' locked' : ''}" ${handler} style="${locked ? 'opacity:0.75;cursor:default;' : ''}">
      <div class="lesson-check ${done ? 'done' : ''}">
        ${done ? '✓' : ''}
      </div>
      <span>${l.title}</span>
      ${lockIcon}
    </li>
  `;
  }).join('');

  // Module check row — shown only when all lessons are complete
  const mc = bundle?.modchecks?.[module.id];
  const mcUnlocked = utils.isModcheckUnlocked(module.id);
  const mcDone = !!progress.modchecks?.[module.id]?.done;
  const modcheckRow = mc && mcUnlocked ? `
    <li class="lesson-item modcheck-item" onclick="showModcheck('${module.id}')">
      <div class="lesson-check ${mcDone ? 'done' : ''}" style="border-color:var(--warn);${mcDone ? 'background:var(--accent);border-color:var(--accent)' : ''}">
        ${mcDone ? '✓' : ''}
      </div>
      <span>Module Check</span>
      <span style="margin-left:auto;font-size:12px;color:var(--warn)">${mcDone ? 'Done' : mc.questions?.length + 'Q'}</span>
    </li>` : '';

  return `
    <div class="module-card" onclick="toggleModule('${module.id}')">
      <div class="module-header">
        <span class="module-title">${module.id} · ${module.title}</span>
        <div style="display:flex;gap:6px;align-items:center">
          ${(module.week_start != null) ? `<span class="badge badge-gray" style="font-size:10px">Wk ${module.week_start}${module.week_end && module.week_end !== module.week_start ? '–' + module.week_end : ''}</span>` : ''}
          <span class="badge ${pct===100?'badge-green':pct>0?'badge-amber':'badge-gray'}">${pct}%</span>
        </div>
      </div>
      <div class="module-meta">${(module.lessons||[]).length} lessons · ${module.description || ''}</div>
      <ul class="lesson-list open" id="ll-${module.id}">${lessons}${modcheckRow}</ul>
    </div>
  `;
}

/**
 * Render a module detail page with lessons, flashcards, and assessments
 * @param {Object} module - Module object
 * @param {Object} progress - Progress object
 * @param {Object} bundle - Bundle with modchecks, reflections
 * @param {Object} cardSummary - Card summary for this module (or null)
 * @param {Array} moduleApplications - Practical applications for this module
 * @param {Object} utils - Utility functions {moduleProgress, isLessonLocked, isModcheckUnlocked}
 * @returns {string} HTML string for module detail view
 */
export function renderModuleHTML(module, progress, bundle, cardSummary, moduleApplications, utils) {
  const mc = bundle?.modchecks?.[module.id];
  const mcUnlocked = utils.isModcheckUnlocked(module.id);
  const mcDone = !!progress.modchecks?.[module.id]?.done;

  const flashcardSection = cardSummary ? `
    <div class="card card-sm flex justify-between items-center" style="margin-top:8px;${cardSummary.isReached ?     '' : 'opacity:0.75;'}">      <div>
        <div style="font-size:14px;font-weight:500">Module flashcards${cardSummary.isReached ? '' : ' 🔒'}</div>
        <div class="text-muted">${cardSummary.isReached
          ? `${cardSummary.dueCount} due now · ${cardSummary.totalCount} total · ${cardSummary.reviewedCount} reviewed`
          : 'Reach this module in the learning flow to unlock its deck'}</div>
      </div>
      ${cardSummary.isReached
        ? `<button class="btn ${cardSummary.dueCount > 0 ? 'btn-primary' : ''}" onclick="startCardSession('${module.id}','${cardSummary.dueCount > 0 ? 'due' : 'all'}')">
            ${cardSummary.dueCount > 0 ? `Review ${cardSummary.dueCount} due` : 'Review module'}
          </button>`
        : ''}
    </div>`
    : '';

  const applicationsSection = moduleApplications.length ? `
    <div class="card card-sm flex justify-between items-center" style="margin-top:8px;cursor:pointer" onclick="renderApplicationsView('${module.id}')">
      <div>
        <div style="font-size:14px;font-weight:500">Practical applications</div>
        <div class="text-muted">${moduleApplications.length} project idea${moduleApplications.length === 1 ? '' : 's'} for putting this module to work</div>
      </div>
      <button class="btn btn-primary" onclick="event.stopPropagation();renderApplicationsView('${module.id}')">Open ideas</button>
    </div>` : '';

  const modcheckSection = mc ? `
    <div class="card card-sm flex justify-between items-center" style="${mcUnlocked ? 'cursor:pointer;' : 'opacity:0.75;'}" ${mcUnlocked ? `onclick="showModcheck('${module.id}')"` : ''}>
      <div>
        <div style="font-size:14px;font-weight:500">Module Check ${mcUnlocked ? '' : '🔒'}</div>
        <div class="text-muted">${mcUnlocked
          ? (mcDone ? 'Completed ✓' : mc.questions?.length + ' recall questions · self-graded')
          : 'Complete all lessons to unlock'}</div>
      </div>
      ${mcUnlocked ? `<button class="btn ${mcDone ? '' : 'btn-primary'}" onclick="event.stopPropagation();showModcheck('${module.id}')">
        ${mcDone ? 'Review' : 'Start'}
      </button>` : ''}
    </div>` : '';

  return `
    <div class="flex items-center gap-8 mb-4">
      <h1>${module.title}</h1>
      <span class="badge badge-gray">${utils.moduleProgress(module)}%</span>
    </div>
    <p>${module.description}</p>
    <h2 style="margin-top:1.5rem">Learning objectives</h2>
    <ul style="padding-left:1.4rem;margin-bottom:1.5rem">
      ${(module.objectives||[]).map(o => `<li style="font-size:14px;margin-bottom:4px">${o}</li>`).join('')}
    </ul>
    <h2>Lessons</h2>
    <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:1.5rem">
      ${(module.lessons||[]).map(l => {
        const locked = utils.isLessonLocked(l);
        const done   = !!progress.lessons[l.id];
        return `
        <div class="card card-sm flex justify-between items-center" style="${locked ? 'opacity:0.75;cursor:default;' : 'cursor:pointer;'}" ${locked ? '' : `onclick="showLesson('${l.id}','${module.id}')"`}>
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
    ${module.has_assessment ? `
      <div class="card card-sm flex justify-between items-center" style="margin-top:8px">
        <div>
          <div style="font-size:14px;font-weight:500">Module assessment</div>
          <div class="text-muted">${progress.quizzes[module.id] ? 'Score: ' + progress.quizzes[module.id].score + '%' : 'Not yet taken'}</div>
        </div>
        <div>
          <button class="btn btn-primary" onclick="promptQuiz('${module.id}')">
            ${progress.quizzes[module.id] ? 'Retake' : 'Take quiz'}
          </button>
        </div>
      </div>
    ` : ''}
    ${bundle?.reflections?.[module.id] ? `
      <div class="card card-sm flex justify-between items-center" style="margin-top:8px">
        <div>
          <div style="font-size:14px;font-weight:500">Module reflection</div>
          <div class="text-muted">Short-answer prompts — self-graded against model answers</div>
        </div>
        <button class="btn" onclick="showView('reflections');toggleReflection('${module.id}')">Open</button>
      </div>
    ` : ''}
  `;
}
