/**
 * @file progress-view.js
 * @description Progress and learning path view rendering functions
 * Pure functions that generate HTML for progress and path views
 */

/**
 * Render progress stats and concept mastery overview
 * @param {Object} bundle - Bundle object with course and concepts
 * @param {Object} progress - User progress object
 * @param {Object} _concepts - Concepts object (unused, for signature compatibility)
 * @returns {string} HTML string for progress view
 */
export function renderProgressHTML(bundle, progress, _concepts) {
  if (!bundle || !bundle.course) {
    return '<div class="card"><p>Load a bundle.json to see your progress.</p></div>';
  }

  const course = bundle.course;
  const concepts = bundle.concepts || { concepts: [] };
  const mastery = progress.conceptMastery || {};
  const allLessons = course.modules.flatMap(m => m.lessons || []);
  const doneLessons = Object.keys(progress.lessons || {});
  const completedSet = new Set(doneLessons);

  // Academic mode: compute current week banner
  const isAcademic = (bundle.learner?.course_mode === 'academic');
  let academicBanner = '';
  if (isAcademic) {
    const termWeeks = course.term_weeks;
    const courseLevel = course.course_level ?? '';
    const creditHours = course.credit_hours != null ? `${course.credit_hours} credits` : '';
    academicBanner = `
      <div class="card" style="margin-bottom:1.5rem;background:var(--surface-2,var(--surface));border-left:3px solid var(--accent)">
        <div style="display:flex;gap:1rem;flex-wrap:wrap;align-items:center">
          ${courseLevel ? `<span class="badge badge-gray">${courseLevel}</span>` : ''}
          ${creditHours ? `<span class="badge badge-gray">${creditHours}</span>` : ''}
          ${termWeeks ? `<span class="badge badge-gray">${termWeeks}-week term</span>` : ''}
        </div>
      </div>
    `;
  }

  const conceptList = (concepts.concepts || []).map(c => ({
    ...c,
    mastery: mastery[c.id] ?? 0,
    introduced: (c.introduced_in || []).some(lid => completedSet.has(lid))
  }));

  const introduced = conceptList.filter(c => c.introduced);
  const avgMastery = introduced.length
    ? Math.round(introduced.reduce((s, c) => s + c.mastery, 0) / introduced.length * 100)
    : 0;
  const strongCount = introduced.filter(c => c.mastery >= 0.7).length;
  const weakCount = introduced.filter(c => c.mastery < 0.5).length;

  const moduleSections = (course.modules || []).map(m => {
    const mConcepts = conceptList.filter(c =>
      (c.introduced_in || []).some(lid => m.lessons?.some(l => l.id === lid))
    );
    if (!mConcepts.length) return '';

    const items = mConcepts.map(c => {
      const pct = Math.round(c.mastery * 100);
      const color = c.mastery >= 0.7 ? 'var(--accent)' : c.mastery >= 0.5 ? 'var(--warn)' : 'var(--danger)';
      const cls = c.introduced ? '' : ' locked';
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

  return `
    <h1>My progress</h1>
    ${academicBanner}
    <div class="flex gap-8 items-center mb-4" style="flex-wrap:wrap">
      <span class="badge badge-green">${doneLessons.length}/${allLessons.length} lessons</span>
      <span class="badge badge-amber">${avgMastery}% avg mastery</span>
      <span class="badge badge-green">${strongCount} strong concepts</span>
      ${weakCount > 0 ? `<span class="badge badge-red">${weakCount} weak concepts</span>` : ''}
    </div>
    ${moduleSections}
  `;
}

/**
 * Render learning paths selection view
 * @param {Object} bundle - Bundle object with learningPaths
 * @param {Object} progress - User progress with selectedPath
 * @param {Object} _learningPaths - Learning paths object (unused, for signature compatibility)
 * @returns {string} HTML string for paths view
 */
export function renderPathsHTML(bundle, progress, _learningPaths) {
  if (!bundle) {
    return '<div class="card"><p>Load a bundle.json to see learning paths.</p></div>';
  }

  const learningPaths = bundle.learningPaths || { paths: [] };
  const paths = learningPaths.paths || [];

  if (!paths.length) {
    return '<div class="card"><h1>Learning paths</h1><p>No learning paths defined.</p></div>';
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
        <div style="margin-top:8px;font-size:12px;color:var(--muted)">${(p.lessons || []).length} lessons</div>
      </div>
    `;
  }).join('');

  return `
    <h1>Learning paths</h1>
    <p class="text-muted">Select a path to focus your study. Click the active path to deselect.</p>
    <div class="module-grid" style="margin-top:1.5rem">
      ${pathCards}
    </div>
  `;
}
