const SVG_UNDOCK = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 1h4v4"/><path d="M11 1L6 6"/><path d="M5 11H1V7"/><path d="M1 11l5-5"/></svg>';
const SVG_DOCK = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5H7V1"/><path d="M7 5L12 0"/><path d="M1 7h4v4"/><path d="M5 7L0 12"/></svg>';

export function toggleNotesPanel(options = {}) {
  const panel = document.getElementById('notes-panel');
  if (!panel) return;
  const isOpen = panel.classList.toggle('notes-panel-open');
  if (isOpen && options.getCurrentLessonId?.()) {
    const panelArea = document.getElementById('notes-panel-area');
    const mainArea = document.getElementById('lesson-note-area');
    if (panelArea && mainArea) panelArea.value = mainArea.value;
  }
}

export function toggleNotesDock() {
  const panel = document.getElementById('notes-panel');
  const btn = document.getElementById('notes-dock-btn');
  if (!panel) return;

  const isNowFloating = panel.classList.toggle('notes-panel-floating');
  if (isNowFloating) {
    const rect = panel.getBoundingClientRect();
    panel.style.bottom = 'auto';
    panel.style.left = rect.left + 'px';
    panel.style.top = rect.top + 'px';
    if (btn) {
      btn.innerHTML = SVG_DOCK;
      btn.title = 'Dock panel';
      btn.setAttribute('aria-label', 'Dock notes panel');
    }
  } else {
    panel.style.bottom = '';
    panel.style.left = '';
    panel.style.top = '';
    if (btn) {
      btn.innerHTML = SVG_UNDOCK;
      btn.title = 'Float panel';
      btn.setAttribute('aria-label', 'Undock notes panel');
    }
  }
}

export function initNotesPanelDrag() {
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let panelX = 0;
  let panelY = 0;

  document.addEventListener('mousedown', (e) => {
    const header = e.target.closest('.notes-panel-header');
    if (!header) return;
    const panel = document.getElementById('notes-panel');
    if (!panel || !panel.classList.contains('notes-panel-floating')) return;
    const rect = panel.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    panelX = rect.left;
    panelY = rect.top;
    dragging = true;
    e.preventDefault();
  });

  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const panel = document.getElementById('notes-panel');
    if (!panel) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const maxX = window.innerWidth - panel.offsetWidth - 4;
    const maxY = window.innerHeight - panel.offsetHeight - 4;
    panel.style.left = Math.max(4, Math.min(maxX, panelX + dx)) + 'px';
    panel.style.top = Math.max(4, Math.min(maxY, panelY + dy)) + 'px';
  });

  document.addEventListener('mouseup', () => {
    dragging = false;
  });
}
