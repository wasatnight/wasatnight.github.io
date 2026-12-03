(() => {
  'use strict';
  const root = document.documentElement;
  const toolbar = document.querySelector('[data-project-tools]');
  const search = document.querySelector('[data-project-search]');
  const buttons = [...document.querySelectorAll('[data-project-filter]')];
  const projects = [...document.querySelectorAll('[data-project-id]')];
  const previews = [...document.querySelectorAll('[data-preview-alt-en]')];
  const results = document.querySelector('[data-project-results]');
  const count = document.querySelector('[data-project-count]');
  const reset = document.querySelector('[data-project-reset]');
  const grid = document.querySelector('.project-grid');
  const archive = document.querySelector('[data-project-archive]');
  const empty = document.querySelector('[data-project-empty]');
  if (!toolbar || !search || !projects.length) return;
  let category = 'all';
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  const searchable = new Map(projects.map(project => {
    const translations = [...project.querySelectorAll('[data-en][data-es]')].map(node => node.dataset.en + ' ' + node.dataset.es).join(' ');
    return [project, normalize(project.textContent + ' ' + translations + ' ' + project.dataset.projectCategory)];
  }));
  const apply = () => {
    const query = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const project of projects) {
      const categoryMatches = category === 'all' || project.dataset.projectCategory === category;
      const searchMatches = query.every(term => searchable.get(project).includes(term));
      project.hidden = !(categoryMatches && searchMatches);
      if (!project.hidden) visible += 1;
    }
    buttons.forEach(button => {
      const value = button.dataset.projectFilter;
      button.setAttribute('aria-pressed', String(value === category));
      button.querySelector('small').textContent = String(value === 'all' ? projects.length : projects.filter(project => project.dataset.projectCategory === value).length);
    });
    grid.hidden = ![...grid.querySelectorAll('[data-project-id]')].some(project => !project.hidden);
    archive.hidden = ![...archive.querySelectorAll('[data-project-id]')].some(project => !project.hidden);
    empty.hidden = visible !== 0;
    reset.hidden = category === 'all' && query.length === 0;
    const spanish = root.lang === 'es';
    previews.forEach(image => { image.alt = spanish ? image.dataset.previewAltEs : image.dataset.previewAltEn; });
    count.textContent = spanish ? visible + ' de ' + projects.length + ' proyectos' : visible + ' of ' + projects.length + ' projects';
    search.placeholder = spanish ? 'Proyecto o tecnología' : 'Project or technology';
    toolbar.querySelector('[role="group"]').setAttribute('aria-label', spanish ? 'Categorías de proyectos' : 'Project categories');
  };
  buttons.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.projectFilter;
    apply();
  }));
  search.addEventListener('input', apply);
  reset.addEventListener('click', () => {
    category = 'all';
    search.value = '';
    apply();
    search.focus({ preventScroll: true });
  });
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['lang'] });
  toolbar.hidden = false;
  results.hidden = false;
  apply();
})();

