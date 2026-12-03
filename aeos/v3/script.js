/* Presentation only. No storage, data collection, inference or backend. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const readTheme = () => new URL(location.href).searchParams.get('theme') === 'dark' ? 'dark' : 'light';

  function applyTheme() {
    const dark = readTheme() === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#111a23' : '#ffffff';
    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }
    document.querySelectorAll('a[href]').forEach(link => {
      if (link.getAttribute('href').startsWith('#')) return;
      const target = new URL(link.href, location.href);
      if (target.origin !== location.origin || !target.pathname.includes('/aeos/')) return;
      const selected = new URL(location.href).searchParams.get('theme');
      if (selected === 'dark' || selected === 'light') target.searchParams.set('theme', selected);
      else target.searchParams.delete('theme');
      link.href = target.href;
    });
  }
  applyTheme();
  addEventListener('popstate', applyTheme);
  addEventListener('pageshow', applyTheme);

  document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('theme-toggle');
    themeToggle.hidden = false;
    themeToggle.addEventListener('click', () => {
      const url = new URL(location.href);
      url.searchParams.set('theme', readTheme() === 'dark' ? 'light' : 'dark');
      history.replaceState(null, '', url.href);
      applyTheme();
    });
    applyTheme();

    const tabs = [...document.querySelectorAll('.stage-tabs button')];
    const stages = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    const labels = ['Plan', 'Execute', 'Document', 'Report'];
    const status = document.getElementById('slide-status');
    const play = document.getElementById('slide-play');
    let current = 0;
    let timer = null;

    function pause() {
      clearTimeout(timer);
      timer = null;
      play.setAttribute('aria-pressed', 'false');
      play.textContent = reducedMotion.matches ? 'Manual walkthrough' : 'Play walkthrough ▷';
    }

    function select(index, focus = false) {
      current = (index + stages.length) % stages.length;
      stages.forEach((stage, i) => {
        stage.hidden = i !== current;
        tabs[i].setAttribute('aria-selected', String(i === current));
        tabs[i].tabIndex = i === current ? 0 : -1;
      });
      status.textContent = `${tabs[current].querySelector('span').textContent} · ${labels[current]}`;
      if (focus) tabs[current].focus();
    }

    function advance() {
      if (current === stages.length - 1) {
        pause();
        return;
      }
      select(current + 1);
      timer = setTimeout(advance, 5000);
    }

    tabs.forEach((tab, i) => {
      const stage = stages[i];
      stage.setAttribute('role', 'tabpanel');
      stage.setAttribute('aria-labelledby', tab.id);
      stage.tabIndex = 0;
      tab.addEventListener('click', () => { pause(); select(i); });
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = current + 1;
        else if (event.key === 'ArrowLeft') next = current - 1;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        pause();
        select(next, true);
      });
    });
    document.getElementById('slide-prev').addEventListener('click', () => { pause(); select(current - 1); });
    document.getElementById('slide-next').addEventListener('click', () => { pause(); select(current + 1); });
    play.addEventListener('click', () => {
      if (timer !== null) { pause(); return; }
      if (reducedMotion.matches || document.hidden) return;
      select(0);
      play.setAttribute('aria-pressed', 'true');
      play.textContent = 'Pause walkthrough Ⅱ';
      timer = setTimeout(advance, 5000);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    document.querySelector('.demo-shell').addEventListener('keydown', event => {
      if (event.key === 'Escape') pause();
    });
    function applyMotion() {
      pause();
      play.disabled = reducedMotion.matches;
      if (reducedMotion.matches) document.getAnimations().forEach(animation => animation.cancel());
    }
    reducedMotion.addEventListener('change', applyMotion);
    applyMotion();
    select(0);
    root.classList.add('enhanced');
    document.querySelector('.stage-tabs').hidden = false;
    document.querySelector('.demo-controls').hidden = false;
  });
})();
