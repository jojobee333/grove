/**
 * shell-nav.js
 * App shell behaviour: responsive nav drawer (Escape closes, focus trapped and returned),
 * tools menu (hosts the Pomodoro widget), theme toggle, grouped-nav upkeep and heading focus.
 * Everything is attached by ID/class so app.js only needs to call initShell().
 */

import { getTheme, setTheme, isDarkTheme } from '../theme-manager.js';

const DESKTOP_QUERY = '(min-width: 900px)';
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const isVisible = el => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);

/** Open/close controller for the nav drawer (below 900px) and the tools popover. */
export function initShell(doc = document) {
  const toggle = doc.getElementById('nav-toggle');
  const sidebar = doc.getElementById('sidebar');
  const scrim = doc.getElementById('nav-scrim');
  const main = doc.getElementById('main');
  if (!toggle || !sidebar) return null;

  const mq = window.matchMedia(DESKTOP_QUERY);
  let drawerOpen = false;

  const drawerItems = () => [...sidebar.querySelectorAll(FOCUSABLE)].filter(isVisible);

  function setDrawer(open, { restoreFocus = true } = {}) {
    if (open && mq.matches) return;
    drawerOpen = open;
    sidebar.classList.toggle('is-open', open);
    scrim.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    // inert keeps focus and the accessibility tree inside the drawer while it is open
    main?.toggleAttribute('inert', open);
    if (open) {
      // visibility is transitioned, so wait a frame before the item can take focus
      requestAnimationFrame(() => {
        if (!drawerOpen) return;
        const first = sidebar.querySelector('.nav-item.active') || sidebar.querySelector(FOCUSABLE);
        (first ? first : toggle).focus();
        if (doc.activeElement !== first) drawerItems()[0]?.focus();
      });
    } else if (restoreFocus) {
      toggle.focus();
    }
  }

  toggle.addEventListener('click', () => setDrawer(!drawerOpen));
  scrim.addEventListener('click', () => setDrawer(false));

  doc.addEventListener('keydown', e => {
    if (!drawerOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      setDrawer(false);
    } else if (e.key === 'Tab') {
      const items = drawerItems();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!items.includes(doc.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, true);

  mq.addEventListener('change', () => { if (mq.matches && drawerOpen) setDrawer(false, { restoreFocus: false }); });

  // Choosing a destination closes the drawer; focus then moves to the new view's heading.
  sidebar.addEventListener('click', e => {
    if (!e.target.closest('.nav-item')) return;
    if (drawerOpen) setDrawer(false, { restoreFocus: false });
    focusMainHeading(doc);
  });

  initToolsMenu(doc);
  initClickableUpkeep(doc);
  initThemeToggle(doc);
  initNavUpkeep(doc, sidebar);
  initCourseTitle(doc);
  return { setDrawer, isOpen: () => drawerOpen };
}

export function focusMainHeading(doc = document) {
  const main = doc.getElementById('main');
  if (!main) return;
  const target = main.querySelector('h1') || main;
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: false });
}

function initToolsMenu(doc) {
  const btn = doc.getElementById('tools-toggle');
  const menu = doc.getElementById('tools-menu');
  if (!btn || !menu) return;
  const set = open => {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () => set(menu.hidden));
  doc.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); }
  });
  menu.closest('.tools')?.addEventListener('focusout', e => {
    if (!menu.hidden && e.relatedTarget && !e.relatedTarget.closest('.tools')) set(false);
  });
  doc.addEventListener('click', e => {
    if (!menu.hidden && !e.target.closest('.tools')) set(false);
  });
}

const INTERACTIVE = 'button, a[href], input, select, textarea, [role="button"]';

/**
 * Views are string templates with onclick on plain elements. Give those elements button
 * semantics and Enter/Space activation, unless they already contain a real control.
 */
function initClickableUpkeep(doc) {
  const main = doc.getElementById('main');
  if (!main) return;
  const run = () => {
    main.querySelectorAll('[onclick]:not([data-kb])').forEach(el => {
      if (el.matches(INTERACTIVE) || el.querySelector(INTERACTIVE) || el.classList.contains('option')) return;
      el.dataset.kb = '1';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
    });
  };
  new MutationObserver(run).observe(main, { subtree: true, childList: true });
  run();
  doc.addEventListener('keydown', e => {
    const el = e.target;
    if (!(el instanceof Element) || !el.matches('[data-kb]')) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
  });
}

function initThemeToggle(doc) {
  const btn = doc.getElementById('theme-toggle');
  const label = doc.getElementById('theme-toggle-label');
  if (!btn) return;
  const sync = () => {
    const dark = isDarkTheme(getTheme());
    // The button names the theme it switches to
    btn.setAttribute('aria-label', dark ? 'Switch to Calm light theme' : 'Switch to Calm dark theme');
    if (label) label.textContent = dark ? 'Light' : 'Dark';
  };
  btn.addEventListener('click', () => setTheme(isDarkTheme(getTheme()) ? 'light-plus' : 'dark-plus'));
  doc.addEventListener('grove:themechange', sync);
  sync();
}

function initCourseTitle(doc) {
  const el = doc.getElementById('course-title');
  if (!el) return;
  doc.addEventListener('grove:course', e => { el.textContent = e.detail?.title ?? ''; });
}

const DOT_TEXT = { done: 'completed', current: 'in progress' };

/** Hide nav groups with no visible items; give progress dots a text equivalent. */
function initNavUpkeep(doc, sidebar) {
  let queued = false;
  const run = () => {
    queued = false;
    sidebar.querySelectorAll('.nav-group').forEach(group => {
      const items = [...group.querySelectorAll('.nav-item')];
      const any = items.some(it => it.style.display !== 'none');
      if (group.hidden !== !any) group.hidden = !any;
    });
    sidebar.querySelectorAll('.nav-item').forEach(item => {
      if (item.classList.contains('active')) { if (item.getAttribute('aria-current') !== 'page') item.setAttribute('aria-current', 'page'); }
      else if (item.hasAttribute('aria-current')) item.removeAttribute('aria-current');
      const dot = item.querySelector('.nav-dot');
      const state = dot && Object.keys(DOT_TEXT).find(k => dot.classList.contains(k));
      let note = item.querySelector('.nav-state');
      if (!state) { note?.remove(); return; }
      if (!note) {
        note = doc.createElement('span');
        note.className = 'nav-state';
        item.appendChild(note);
      }
      const text = `${DOT_TEXT[state]}`;
      if (note.dataset.state !== state) { note.dataset.state = state; note.textContent = text; }
    });
  };
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  new MutationObserver(schedule).observe(sidebar, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class'] });
  schedule();
}
