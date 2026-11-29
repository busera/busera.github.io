/* Local presentation only: no network calls, storage, inference or audit actions. */
(() => {
  'use strict';

  const root = document.documentElement;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = document.getElementById('motion-toggle');
  let userMotionDisabled = false;
  const motionAllowed = () => !media.matches && !userMotionDisabled;

  function updateMotion() {
    const allowed = motionAllowed();
    root.dataset.motion = allowed ? 'on' : 'off';
    motionButton.textContent = media.matches ? 'Reduced motion' : allowed ? 'Motion on' : 'Motion off';
    motionButton.setAttribute('aria-pressed', String(!allowed));
    motionButton.disabled = media.matches;
    if (!allowed) document.getAnimations().forEach(animation => animation.cancel());
  }

  motionButton.addEventListener('click', () => {
    userMotionDisabled = !userMotionDisabled;
    updateMotion();
  });
  media.addEventListener('change', updateMotion);
  motionButton.hidden = false;
  updateMotion();

  const controls = [...document.querySelectorAll('[data-view]')];
  const panels = [...document.querySelectorAll('.explorer-panel')];
  function selectView(button, animate = true) {
    controls.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
    const selected = document.getElementById(button.getAttribute('aria-controls'));
    panels.forEach(panel => { panel.hidden = panel !== selected; });
    if (animate && motionAllowed()) {
      selected.animate([{ opacity: 0.55, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
        { duration: 220, easing: 'ease-out' });
    }
  }
  controls.forEach((button, index) => {
    button.addEventListener('click', () => selectView(button));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % controls.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + controls.length) % controls.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = controls.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        controls[next].focus();
        selectView(controls[next]);
      }
    });
  });
  selectView(controls[0], false);
  root.classList.add('enhanced');

  const steps = [...document.querySelectorAll('[data-step]')];
  const nodes = [...document.querySelectorAll('[data-node]')];
  const caption = document.getElementById('story-caption');
  const captions = [
    'The available Engagement Work Program provides the starting context. Evidence and performed work support the answer.',
    'A registered source has an identity. Its relevance and actual reading still need to be established.',
    'A test result records actual work. Its meaning and material limitations stay beside it.',
    'A reviewed paper informs a decision. The auditor retains reliance, conclusions and communication.'
  ];
  const navLinks = [...document.querySelectorAll('.header nav a[href^="#"]')];
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
  const progress = document.getElementById('reading-progress');
  let scheduled = false;
  let activeStep = -1;
  function updateScrollState() {
    scheduled = false;
    const range = root.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0})`;
    let nearest = 0;
    const readingLine = window.innerHeight * 0.4;
    steps.forEach((step, index) => {
      if (step.getBoundingClientRect().top <= readingLine + 1) nearest = index;
    });
    if (nearest !== activeStep) {
      activeStep = nearest;
      nodes.forEach((node, index) => node.classList.toggle('active', index === nearest));
      caption.textContent = captions[nearest];
    }
    let current = -1;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.35) current = index;
    });
    navLinks.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleScrollState() {
    if (!scheduled) { scheduled = true; window.requestAnimationFrame(updateScrollState); }
  }
  window.addEventListener('scroll', scheduleScrollState, { passive: true });
  window.addEventListener('resize', scheduleScrollState, { passive: true });
  document.addEventListener('toggle', scheduleScrollState, true);
  updateScrollState();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        if (motionAllowed()) {
          entry.target.animate([{ opacity: 0.65, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
            { duration: 380, easing: 'cubic-bezier(.2,.7,.3,1)' });
        }
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.section-intro,.workflow-heading,.story-step,.workspace-map,.details-heading').forEach(element => observer.observe(element));
  }
})();
