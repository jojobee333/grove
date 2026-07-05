/**
 * @file plan-view.js
 * @description Learning plan view rendering
 * Pure function that generates HTML for the adaptive learning plan homepage
 */

/**
 * Helper function to escape HTML special characters
 * @param {string} str - String to escape
 * @returns {string} Escaped string
 */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Render the learning plan homepage with adaptive recommendations
 * @param {Object} course - Course object
 * @param {Object} progress - Progress object
 * @param {Object} bundle - Bundle object
 * @param {Object} sessionPlan - Session plan with blocks
 * @param {Object} nextSteps - Next steps from planner
 * @param {Object} mistakeSummary - Mistake journal summary
 * @param {Array} dueMistakes - Due mistake entries
 * @param {Object} confidenceSummary - Confidence log summary
 * @param {Function} renderModuleCard - Function to render a module card
 * @returns {string} HTML string for learning plan view
 */
export function renderPlanHTML(course, progress, bundle, sessionPlan, nextSteps, mistakeSummary, dueMistakes, confidenceSummary, renderModuleCard) {
  const lp = course.learning_plan || {};
  let adaptiveHtml = '';
  let masteryGateHtml = '';

  if (bundle) {
    const { nextLessons, weakConcepts, reviewQueue, blockedByMastery, unlockedModchecks } = nextSteps;
    const completedCount = Object.keys(progress.lessons || {}).length;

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

  return `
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
}
