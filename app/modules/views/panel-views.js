/**
 * @file panel-views.js
 * @description Secondary panel view rendering functions (glossary, applications, notes, mistakes)
 * Pure functions that generate HTML for secondary panel views
 */

/**
 * Escape HTML special characters
 * @param {string} str - String to escape
 * @returns {string} HTML-safe string
 */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Render glossary view with optional search filtering
 * @param {Array} glossary - Array of glossary entries {term, definition}
 * @param {string} query - Optional search query
 * @param {Object} utils - Utility functions {search, listAll}
 * @returns {string} HTML string for glossary view
 */
export function renderGlossaryHTML(glossary, query = '', utils) {
  if (!glossary.length) {
    return '<div class="card"><h1>Glossary</h1><p>No glossary available for this course.</p></div>';
  }

  const q = (query ?? '').trim();
  const terms = q ? utils.search(glossary, q) : utils.listAll(glossary);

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

  return `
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

/**
 * Render practical applications view with optional module filtering
 * @param {Object} bundle - Bundle object with course and practicalApplications
 * @param {Object} practicalApplications - All practical applications by module
 * @param {string|null} moduleId - Optional module ID to filter by
 * @param {Object} utils - Utility functions {summarize, flatten}
 * @returns {string} HTML string for applications view
 */
export function renderApplicationsHTML(bundle, practicalApplications, moduleId = null, utils) {
  if (!bundle) {
    return '<div class="card"><p>Load a bundle.json to see practical applications.</p></div>';
  }

  const course = bundle.course;
  const apps = bundle.practicalApplications || practicalApplications;
  const summaries = utils.summarize(course, apps);
  const scopedSummaries = moduleId ? summaries.filter(summary => summary.moduleId === moduleId) : summaries;
  const scopedApplications = moduleId && apps[moduleId]
    ? { [moduleId]: apps[moduleId] }
    : apps;

  if (!scopedSummaries.length) {
    return '<div class="card"><h1>Practical applications</h1><p class="text-muted">No practical application ideas found in this bundle.</p></div>';
  }

  const rows = utils.flatten(course, scopedApplications);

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

  return `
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

/**
 * Render notes view with all user notes grouped by module
 * @param {Object} bundle - Bundle object
 * @param {Object} course - Course object
 * @param {Array} allNotes - Array of all notes {lessonId, text, savedAt}
 * @param {Function} renderMarkdownNote - Function to render markdown note text
 * @returns {string} HTML string for notes view
 */
export function renderNotesHTML(bundle, course, allNotes, renderMarkdownNote) {
  if (!bundle || !course) {
    return '<div class="card"><p>Load a bundle.json to see your notes.</p></div>';
  }

  if (!allNotes.length) {
    return `
      <div class="card" style="text-align:center;padding:2.5rem">
        <h1 style="margin-bottom:0.5rem">My notes</h1>
        <p class="text-muted">You haven't taken any notes yet. Open a lesson and start writing in the notes area below the content.</p>
      </div>
    `;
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

  return `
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

/**
 * Render mistakes journal view with open and resolved mistakes
 * @param {Object} bundle - Bundle object
 * @param {Object} course - Course object  
 * @param {Object} progress - Progress object with mistakeJournal
 * @param {Function} summarizeMistakeJournal - Function to summarize mistake journal
 * @returns {string} HTML string for mistakes view
 */
export function renderMistakesHTML(bundle, course, progress, summarizeMistakeJournal) {
  if (!bundle || !course) {
    return '<div class="card"><p>Load a bundle.json to see the mistake journal.</p></div>';
  }

  const entries = [...(progress.mistakeJournal?.entries || [])];
  const openEntries = entries.filter(entry => entry.status !== 'resolved');
  const resolvedEntries = entries.filter(entry => entry.status === 'resolved').slice(-5).reverse();
  const summary = summarizeMistakeJournal(progress.mistakeJournal);

  if (!entries.length) {
    return `
      <div class="card" style="text-align:center;padding:2.5rem">
        <h1 style="margin-bottom:0.5rem">Mistake journal</h1>
        <p class="text-muted">No mistakes logged yet. Wrong quiz answers, hard flashcards, and failed code challenge submissions will appear here.</p>
      </div>
    `;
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

  return `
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

