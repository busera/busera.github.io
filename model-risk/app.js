'use strict';

// A local educational view only: no storage, network, model or tool execution.
(() => {
  const root = document.documentElement;
  const scene = document.querySelector('#car-scene');
  const partButtons = [...document.querySelectorAll('[data-select-part]')];
  const partPanels = [...document.querySelectorAll('[data-panel-part]')];
  const scenarioButtons = [...document.querySelectorAll('[data-select-scenario]')];
  const scenarioPanels = [...document.querySelectorAll('[data-panel-scenario]')];
  const explode = document.querySelector('#explode-toggle');
  const motion = document.querySelector('#motion-toggle');
  const theme = document.querySelector('#theme-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const darkScheme = matchMedia('(prefers-color-scheme: dark)');
  let motionRequested = true;
  let manualTheme = new URL(location.href).searchParams.get('theme');
  if (!['light', 'dark'].includes(manualTheme)) manualTheme = null;

  function announce(message) {
    document.querySelector('#selection-announcement').textContent = message;
  }

  function selectPart(id, shouldAnnounce = true) {
    const selectedButton = partButtons.find(button => button.dataset.selectPart === id);
    if (!selectedButton) return;
    for (const button of partButtons) {
      button.setAttribute('aria-pressed', String(button === selectedButton));
    }
    for (const panel of partPanels) panel.hidden = panel.dataset.panelPart !== id;
    for (const part of document.querySelectorAll('[data-art-part]')) {
      part.classList.toggle('is-active', part.dataset.artPart === id);
    }
    scene.dataset.selected = id;
    const number = selectedButton.querySelector('span').textContent.trim();
    const label = selectedButton.textContent.trim().replace(/^\d+\s*/, '');
    document.querySelector('#selected-label').textContent = `${number} / ${label}`;
    if (shouldAnnounce) announce(document.querySelector(`#heading-${id}`).textContent + ' selected. Explanation follows the component controls.');
  }

  function setExploded(value, shouldAnnounce = true) {
    scene.classList.toggle('exploded', value);
    explode.setAttribute('aria-pressed', String(value));
    explode.innerHTML = value ? 'Reassemble <span aria-hidden="true">↙</span>' : 'Explode view <span aria-hidden="true">↗</span>';
    document.querySelector('#assembly-status').textContent = value ? 'Exploded' : 'Assembled';
    if (shouldAnnounce) announce(value ? 'Exploded view. Parts extended outward.' : 'Assembled view. Parts returned to the car.');
  }

  function selectScenario(id, shouldAnnounce = true) {
    if (!scenarioButtons.some(button => button.dataset.selectScenario === id)) return;
    for (const button of scenarioButtons) button.setAttribute('aria-pressed', String(button.dataset.selectScenario === id));
    for (const panel of scenarioPanels) panel.hidden = panel.dataset.panelScenario !== id;
    if (shouldAnnounce) announce(document.querySelector(`#scenario-title-${id}`).textContent + ' Comparison selected.');
  }

  // All buttons stay in the ordinary Tab order. Arrow/Home/End are conveniences.
  function wireGroup(buttons, attribute, select) {
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(button.dataset[attribute]));
      button.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + buttons.length) % buttons.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = buttons.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        buttons[next].focus();
        select(buttons[next].dataset[attribute]);
      });
    });
  }

  function syncMotion() {
    const enabled = motionRequested && !reducedMotion.matches;
    root.dataset.motion = enabled ? 'on' : 'off';
    motion.textContent = enabled ? 'Motion on' : 'Motion off';
    motion.setAttribute('aria-pressed', String(!enabled));
    motion.disabled = reducedMotion.matches;
    motion.title = reducedMotion.matches ? 'Reduced motion follows your system preference' : 'Toggle animated transitions';
  }

  function syncTheme() {
    const dark = manualTheme ? manualTheme === 'dark' : darkScheme.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-pressed', String(dark));
    theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }

  wireGroup(partButtons, 'selectPart', selectPart);
  wireGroup(scenarioButtons, 'selectScenario', selectScenario);
  // Pointer interaction on the drawing supplements the fully labelled HTML controls.
  scene.addEventListener('click', event => {
    const part = event.target.closest('[data-art-part]');
    if (part) selectPart(part.dataset.artPart);
  });
  explode.addEventListener('click', () => setExploded(!scene.classList.contains('exploded')));
  document.querySelector('#reset-view').addEventListener('click', () => {
    setExploded(false, false);
    selectPart('engine', false);
    announce('View reset. Car assembled. Engine selected.');
  });
  motion.addEventListener('click', () => { motionRequested = !motionRequested; syncMotion(); });
  theme.addEventListener('click', () => {
    manualTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const url = new URL(location.href);
    url.searchParams.set('theme', manualTheme);
    history.replaceState(null, '', url);
    syncTheme();
  });
  reducedMotion.addEventListener('change', syncMotion);
  darkScheme.addEventListener('change', syncTheme);
  selectPart('engine', false);
  selectScenario('context', false);
  syncMotion();
  syncTheme();
  document.querySelectorAll('.component-controls, .scenario-controls, .scene-toolbar, #motion-toggle, #theme-toggle').forEach(element => { element.hidden = false; });
  root.classList.add('enhanced');
})();
