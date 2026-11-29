/* Presentation only. No network, storage, inference or audit actions. */
(() => {
  'use strict';
  const root = document.documentElement;
  const button = document.getElementById('ref-motion');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let userDisabled = false;
  function updateMotion() {
    const allowed = !media.matches && !userDisabled;
    root.dataset.motion = allowed ? 'on' : 'off';
    button.textContent = media.matches ? 'Reduced motion' : allowed ? 'Motion on' : 'Motion off';
    button.setAttribute('aria-pressed', String(!allowed));
    button.disabled = media.matches;
    if (!allowed) document.getAnimations().forEach(animation => animation.cancel());
  }
  button.addEventListener('click', () => { userDisabled = !userDisabled; updateMotion(); });
  media.addEventListener('change', updateMotion);
  button.hidden = false;
  updateMotion();

  const links = [...document.querySelectorAll('.ref-header nav a')];
  const sections = links.map(link => document.querySelector(link.getAttribute('href')));
  const progress = document.getElementById('ref-progress');
  let scheduled = false;
  function updateReading() {
    scheduled = false;
    const range = root.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0})`;
    let active = -1;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= innerHeight * 0.35 + 1) active = index;
    });
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleReading() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateReading); }
  }
  addEventListener('scroll', scheduleReading, { passive: true });
  addEventListener('resize', scheduleReading, { passive: true });
  document.addEventListener('toggle', scheduleReading, true);
  updateReading();
})();
