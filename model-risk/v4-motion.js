'use strict';

// Presentation only. No storage, network, model calls or external actions.
(() => {
  const root = document.documentElement;
  const running = new Set();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const trace = document.querySelector('.trace-figure');
  let activeRisk = null;

  const motionEnabled = () => root.dataset.motion === 'on' && !reduced.matches;
  function animate(element, frames, options = {}) {
    if (!element || !motionEnabled() || typeof element.animate !== 'function') return null;
    const animation = element.animate(frames, {
      duration: 360,
      easing: 'cubic-bezier(.2,.7,.2,1)',
      ...options,
    });
    running.add(animation);
    animation.finished.then(() => running.delete(animation), () => running.delete(animation));
    return animation;
  }
  function cancelMotion() {
    for (const animation of running) animation.cancel();
    running.clear();
    trace.dataset.trace = 'idle';
  }
  new MutationObserver(() => {
    if (!motionEnabled()) cancelMotion();
  }).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  reduced.addEventListener('change', () => { if (reduced.matches) cancelMotion(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelMotion(); });
  addEventListener('beforeprint', cancelMotion);

  const risks = [...document.querySelectorAll('.map-risk')];
  const asideImage = document.querySelector('.plate-image img');
  const asideName = document.querySelector('#inspected-name');
  const asideCategory = document.querySelector('#inspected-category');
  function inspectRisk(risk) {
    if (activeRisk === risk) return;
    activeRisk = risk;
    const summary = risk.querySelector('summary');
    asideImage.src = summary.querySelector('img').src;
    asideImage.alt = '';
    asideName.textContent = summary.querySelector('strong').textContent;
    asideCategory.textContent = risk.querySelector('.map-risk-brief').textContent;
    animate(asideImage, [
      { opacity: 0.15, transform: 'translateY(12px) scale(.93)' },
      { opacity: 1, transform: 'translateY(0) scale(1)' },
    ], { duration: 300 });
  }
  risks.forEach((risk, index) => {
    risk.addEventListener('toggle', () => {
      if (risk.open) {
        inspectRisk(risk);
        animate(risk.querySelector('.map-risk-detail'), [
          { opacity: 0, transform: 'translateY(-8px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ]);
      }
    });
    risk.querySelector('summary').addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown') next = (index + 1) % risks.length;
      if (event.key === 'ArrowUp') next = (index - 1 + risks.length) % risks.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = risks.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      risks[next].querySelector('summary').focus();
    });
  });
  document.querySelectorAll('.graph-disclosure, .model-risk, .visual-reading-key').forEach(detail => {
    detail.addEventListener('toggle', () => {
      if (!detail.open) return;
      animate(detail.querySelector('.graph-detail, .model-risk-body, :scope > div'), [
        { opacity: 0, transform: 'translateY(-6px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ]);
    });
  });
  document.querySelectorAll('[data-select-scenario]').forEach(button => {
    button.addEventListener('click', () => {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      animate(panel, [
        { opacity: .2, transform: 'translateX(14px)' },
        { opacity: 1, transform: 'translateX(0)' },
      ], { duration: 320 });
    });
  });

  // Open the target before native navigation, including a repeated same-hash click.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.hash.length < 2) return;
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    const detail = target?.closest('details');
    if (detail) detail.open = true;
  });

  // One finite reveal per section. Nothing is hidden while waiting for the observer.
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach(entry => {
        reveal.unobserve(entry.target);
        animate(entry.target, [
          { opacity: .35, transform: 'translateY(22px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 560 });
      });
    }, { threshold: .08 });
    document.querySelectorAll('.section-top, .risk-figure, .car-outro').forEach(item => reveal.observe(item));
  }

  // Highlight the last chapter whose start has passed the reading line.
  const chapters = ['model-risks', 'model-graphs', 'use-context'].map(id => document.getElementById(id));
  const links = [...document.querySelectorAll('.header nav a')];
  let scheduled = false;
  function syncChapter() {
    scheduled = false;
    let selected = -1;
    chapters.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= innerHeight * .4) selected = index;
    });
    links.forEach((link, index) => {
      if (index === selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(syncChapter); }
  }, { passive: true });
  addEventListener('resize', syncChapter);
  syncChapter();
  animate(document.querySelector('.hero-copy'), [
    { opacity: .2, transform: 'translateY(22px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ], { duration: 650 });
  animate(trace, [
    { opacity: .2, transform: 'translateY(28px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ], { duration: 750 });
})();
