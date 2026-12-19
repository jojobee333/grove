/**
 * retrieval-view.js
 * Turns a rendered lesson's "Retrieval practice" section into free-recall
 * cards: type an answer first, then reveal and self-compare.
 */

import { splitQuestionAnswer, compareRecall } from '../retrieval.js';
import { escapeHtml } from './card-review-view.js';

/**
 * Group text blocks into questions. A block starting with "1." / "- " begins a
 * new question; following unnumbered blocks (e.g. "Answer: ...") belong to it.
 * @param {string[]} blocks
 * @returns {Array<{ prompt: string, answer: string }>}
 */
export function parseRetrievalItems(blocks) {
  const groups = [];
  for (const raw of blocks) {
    const text = String(raw ?? '').trim();
    if (!text) continue;
    const m = /^(?:\d+[.)]|[-*•])\s+([\s\S]*)$/.exec(text);
    if (m) groups.push(m[1]);
    else if (groups.length) groups[groups.length - 1] += `\n${text}`;
  }
  return groups.map(g => splitQuestionAnswer(g)).filter(i => i.prompt);
}

export function renderRetrievalItemHTML(item, index) {
  return `
    <div class="retrieval-item" data-retrieval="${index}">
      <div class="retrieval-q"><strong>${index + 1}.</strong> ${escapeHtml(item.prompt)}</div>
      <textarea class="gc-recall" rows="2" placeholder="Answer from memory first…"></textarea>
      <button class="btn btn-sm retrieval-reveal" type="button">Reveal &amp; compare</button>
      <div class="retrieval-answer gc-extra" style="display:none"></div>
    </div>`;
}

/**
 * Enhance the "Retrieval practice" section inside `root` (a lesson body element).
 * No-op if the section is missing or has no parseable questions.
 * @returns {boolean} whether the section was enhanced
 */
export function enhanceRetrievalPractice(root) {
  if (!root) return false;
  const heading = [...root.querySelectorAll('h2')].find(h => /retrieval practice/i.test(h.textContent));
  if (!heading) return false;

  const nodes = [];
  for (let n = heading.nextElementSibling; n && n.tagName !== 'H2'; n = n.nextElementSibling) nodes.push(n);
  const blocks = nodes.flatMap(n => (n.tagName === 'UL' || n.tagName === 'OL')
    ? [...n.querySelectorAll('li')].map(li => `- ${li.textContent}`)
    : [n.textContent]);
  const items = parseRetrievalItems(blocks);
  if (!items.length) return false;

  const holder = document.createElement('div');
  holder.className = 'retrieval-practice';
  holder.innerHTML = items.map(renderRetrievalItemHTML).join('');
  nodes.forEach(n => n.remove());
  heading.after(holder);

  holder.querySelectorAll('.retrieval-item').forEach((el, i) => {
    const item = items[i];
    el.querySelector('.retrieval-reveal').addEventListener('click', ev => {
      const typed = el.querySelector('textarea').value;
      const out = el.querySelector('.retrieval-answer');
      if (item.answer) {
        const cmp = compareRecall(typed, item.answer);
        out.innerHTML = `<strong>Answer:</strong> ${escapeHtml(item.answer)}<div class="text-muted" style="font-size:12px">${cmp.empty ? 'You left this blank: try recalling first next time.' : `${cmp.matched.length}/${cmp.matched.length + cmp.missed.length} key terms recalled${cmp.missed.length ? ` · missed: ${escapeHtml(cmp.missed.slice(0, 8).join(', '))}` : ''}`}</div>`;
      } else {
        out.textContent = 'Compare your answer with the lesson text above.';
      }
      out.style.display = 'block';
      ev.currentTarget.style.display = 'none';
    });
  });
  return true;
}
