'use strict';

// Only the examples change. Risk topics and applicability labels stay available.
(() => {
  const controls = document.querySelector('#model-example-controls');
  if (!controls) return;
  const buttons = [...controls.querySelectorAll('[data-example-view]')];
  const examples = [...document.querySelectorAll('[data-model-example]')];
  const status = document.querySelector('#model-example-status');
  function select(view, announce = true) {
    const selected = buttons.find(button => button.dataset.exampleView === view);
    if (!selected) return;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button === selected));
    for (const example of examples) example.hidden = view !== 'both' && example.dataset.modelExample !== view;
    if (announce) status.textContent = selected.textContent + ' examples shown. All risk topics remain available.';
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => select(button.dataset.exampleView));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = buttons.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      buttons[next].focus();
      select(buttons[next].dataset.exampleView);
    });
  });
  select('both', false);
  controls.hidden = false;
})();
