/* Presentation only. Theme choice travels in the URL, never in browser storage. */
(() => {
  'use strict';
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const readMode = () => {
    const value = new URL(location.href).searchParams.get('theme');
    return value === 'light' || value === 'dark' ? value : null;
  };
  let mode = readMode();

  function apply() {
    const dark = mode === 'dark' || (mode === null && system.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#111a23' : '#ffffff';
    const button = document.getElementById('theme-toggle');
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }
    const pages = new Set(['index.html', 'reference.html', 'document-map.html'].map(file => new URL(file, location.href).pathname));
    document.querySelectorAll('a[href]').forEach(link => {
      if (link.getAttribute('href').startsWith('#')) return;
      const target = new URL(link.href, location.href);
      if (target.origin !== location.origin || !pages.has(target.pathname)) return;
      if (mode) target.searchParams.set('theme', mode);
      else target.searchParams.delete('theme');
      link.href = target.href;
    });
  }

  // Run in the head before styles/body, avoiding an initial light flash.
  apply();
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme-toggle');
    button.addEventListener('click', () => {
      mode = root.dataset.theme === 'dark' ? 'light' : 'dark';
      const target = new URL(location.href);
      target.searchParams.set('theme', mode);
      // Some offline file viewers restrict history; links still carry the choice.
      try { history.replaceState(null, '', target.href); } catch { /* no storage fallback */ }
      apply();
    });
    button.hidden = false;
    apply();
  });
  system.addEventListener('change', () => { if (mode === null) apply(); });
  addEventListener('popstate', () => { mode = readMode(); apply(); });
  addEventListener('pageshow', () => { mode = readMode(); apply(); });
})();
