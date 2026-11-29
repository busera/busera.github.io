(() => {
  const graph = document.querySelector('.doc-map');
  if (!graph) return;
  const records = [...graph.querySelectorAll('[data-flow-node]')];
  const status = graph.querySelector('#doc-status');

  const update = () => {
    const selected = records.find(record => record.open);
    const neighbours = new Set(selected?.dataset.flowNeighbours.split(' ') || []);
    records.forEach(record => {
      if (neighbours.has(record.dataset.flowNode)) record.dataset.related = 'true';
      else delete record.dataset.related;
    });
    status.textContent = selected
      ? `${selected.querySelector('summary strong').textContent}: linked records are highlighted. Follow a link to explore that record.`
      : 'Open any record to explore its document relationships.';
  };

  const followFragment = () => {
    const target = records.find(record => `#${record.id}` === location.hash);
    if (!target) return;
    target.open = true;
    update();
  };

  records.forEach(record => record.addEventListener('toggle', update));
  graph.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#doc-"]');
    if (!link) return;
    const target = records.find(record => `#${record.id}` === link.getAttribute('href'));
    if (!target) return;
    target.open = true;
    update();
  });
  window.addEventListener('hashchange', followFragment);
  followFragment();
  update();
})();
