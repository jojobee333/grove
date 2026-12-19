/**
 * card-tools-view.js
 * Card deck tools: daily limits, free-recall toggle, suspended/flagged summary,
 * and the "Export to Anki" panel. Pure HTML generator.
 */

import { escapeHtml } from './card-review-view.js';

/**
 * @param {{ settings: object, today: { due: number, limited: number, capped: boolean }, suspended: number, flagged: Array<{id:string,note:string}>, slug: string }} data
 */
export function renderCardToolsHTML({ settings, today, suspended, flagged, slug }) {
  const flaggedList = flagged.length
    ? `<details style="margin-top:8px"><summary>${flagged.length} flagged card${flagged.length === 1 ? '' : 's'}</summary>
        <ul style="padding-left:1.2rem;font-size:13px">${flagged.map(f => `<li><code>${escapeHtml(f.id)}</code> ${escapeHtml(f.note || '(no note)')}</li>`).join('')}</ul>
        <button class="btn btn-sm" onclick="exportCardFeedback()">Download flag feedback (JSON)</button>
      </details>` : '';

  return `
    <div class="card" id="card-tools">
      <h2>Study settings</h2>
      <div class="flex gap-8 items-center mb-4" style="flex-wrap:wrap">
        <label class="text-muted">New cards/day <input id="set-new-per-day" type="number" min="0" style="width:70px" value="${settings.newPerDay}" onchange="updateCardSettings()"></label>
        <label class="text-muted">Reviews/day <input id="set-reviews-per-day" type="number" min="0" style="width:70px" value="${settings.reviewsPerDay}" onchange="updateCardSettings()"></label>
        <label class="text-muted"><input id="set-free-recall" type="checkbox" ${settings.freeRecall ? 'checked' : ''} onchange="updateCardSettings()"> Free recall first (type before reveal)</label>
        <label class="text-muted"><input id="set-interleave" type="checkbox" ${settings.interleave === false ? '' : 'checked'} onchange="updateCardSettings()"> Interleave modules</label>
      </div>
      <div class="flex gap-8 items-center" style="flex-wrap:wrap">
        <span class="badge badge-amber" data-testid="due-today">${today.limited} to study today${today.capped ? ` (of ${today.due} due, daily limit)` : ''}</span>
        ${suspended ? `<span class="badge badge-gray">${suspended} suspended</span><button class="btn btn-sm" onclick="unsuspendAllCards()">Restore suspended</button>` : ''}
        ${flagged.length ? `<span class="badge badge-red">${flagged.length} flagged</span>` : ''}
      </div>
      ${flaggedList}
    </div>
    <div class="card" id="anki-export-panel">
      <h2>Export to Anki</h2>
      <div class="flex gap-8 items-center mb-4" style="flex-wrap:wrap">
        <button class="btn btn-primary" id="anki-export-btn" onclick="exportAnkiPlainText()">Export to Anki (.txt)</button>
        <label class="text-muted"><input id="anki-inc-suspended" type="checkbox"> include suspended</label>
        <label class="text-muted"><input id="anki-inc-flagged" type="checkbox"> include flagged</label>
      </div>
      <p class="text-muted" style="font-size:12px;margin:0">
        Import via Anki &rarr; File &rarr; Import. Uses note types <em>Grove Basic</em> / <em>Grove Cloze</em> (create them once, or import the .apkg).
        For a real <code>.apkg</code> with automated import, run <code>npm run anki:sync -- ${escapeHtml(slug || '<slug>')}</code> in the Grove repo.
      </p>
    </div>
  `;
}
