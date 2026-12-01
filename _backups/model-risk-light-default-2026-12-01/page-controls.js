'use strict';

// Main-page controls and reciprocal theme links. No storage or network calls.
(() => {
  const root = document.documentElement;
  function syncLinks() {
    const theme = root.dataset.theme;
    if (!['light', 'dark'].includes(theme)) return;
    for (const link of document.querySelectorAll('a[data-theme-link]')) {
      const url = new URL(link.getAttribute('href'), location.href);
      url.searchParams.set('theme', theme);
      link.href = url.href;
    }
  }
  new MutationObserver(syncLinks).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  syncLinks();
  // The unchanged car app owns its own controls. Only link propagation is shared.
  if (document.querySelector('#car-scene')) return;

  const buttons = [...document.querySelectorAll('[data-select-scenario]')];
  const panels = [...document.querySelectorAll('[data-panel-scenario]')];
  const motion = document.querySelector('#motion-toggle');
  const theme = document.querySelector('#theme-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const darkScheme = matchMedia('(prefers-color-scheme: dark)');
  let requestedMotion = true;
  let selectedTheme = new URL(location.href).searchParams.get('theme');
  if (!['light', 'dark'].includes(selectedTheme)) selectedTheme = null;

  function selectScenario(id, announce = true) {
    if (!buttons.some(button => button.dataset.selectScenario === id)) return;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.selectScenario === id));
    for (const panel of panels) panel.hidden = panel.dataset.panelScenario !== id;
    if (announce) document.querySelector('#selection-announcement').textContent = document.querySelector(`#scenario-title-${id}`).textContent + ' Comparison selected.';
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => selectScenario(button.dataset.selectScenario));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = buttons.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      buttons[next].focus();
      selectScenario(buttons[next].dataset.selectScenario);
    });
  });
  function syncMotion() {
    const enabled = requestedMotion && !reducedMotion.matches;
    root.dataset.motion = enabled ? 'on' : 'off';
    motion.textContent = enabled ? 'Motion on' : 'Motion off';
    motion.setAttribute('aria-pressed', String(!enabled));
    motion.disabled = reducedMotion.matches;
    motion.title = reducedMotion.matches ? 'Reduced motion follows your system preference' : 'Toggle animated transitions';
  }
  function syncTheme() {
    const dark = selectedTheme ? selectedTheme === 'dark' : darkScheme.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    syncLinks();
  }
  motion.addEventListener('click', () => { requestedMotion = !requestedMotion; syncMotion(); });
  theme.addEventListener('click', () => {
    selectedTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const url = new URL(location.href);
    url.searchParams.set('theme', selectedTheme);
    history.replaceState(null, '', url);
    syncTheme();
  });
  reducedMotion.addEventListener('change', syncMotion);
  darkScheme.addEventListener('change', syncTheme);
  selectScenario('context', false);
  syncMotion();
  syncTheme();
  document.querySelectorAll('.scenario-controls, #motion-toggle, #theme-toggle').forEach(element => { element.hidden = false; });
  root.classList.add('enhanced');
})();
