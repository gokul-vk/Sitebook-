/* SiteBook v1.0 - Multi-Theme Controller */

const THEME_LIST = [
  { id: 'slate',  label: '🩶 Slate Steel (Balanced)' },
  { id: 'warm',   label: '📜 Eye-Care Warm' },
  { id: 'dark',   label: '🌑 Midnight Navy' },
  { id: 'ocean',  label: '🌊 Blueprint Ocean' },
  { id: 'forest', label: '🌲 Calm Forest' }
];

function applyTheme() {
  const cur = (db && db.settings && db.settings.theme) || 'slate';
  document.body.classList.remove('light', 'theme-slate', 'theme-warm', 'theme-ocean', 'theme-forest');
  if (cur !== 'dark') {
    document.body.classList.add('theme-' + cur);
  }
}

function toggleTheme() {
  const cur = (db && db.settings && db.settings.theme) || 'slate';
  const idx = THEME_LIST.findIndex(x => x.id === cur);
  const next = THEME_LIST[(idx + 1) % THEME_LIST.length];
  db.settings.theme = next.id;
  saveDb();
  applyTheme();
  showThemeToast(next.label);
}

function showThemeToast(text) {
  let el = document.getElementById('themeToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'themeToast';
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(window._themeToastTimer);
  window._themeToastTimer = setTimeout(() => el.classList.remove('show'), 1400);
}

// ஆப் திறக்கும்போதே சேமித்த தீமைப் பொருத்த
if (typeof db !== 'undefined') {
  applyTheme();
}
