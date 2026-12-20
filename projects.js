'use strict';

const filters = $$('.filters button');
const projects = $$('.project');

for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
    for (const project of projects) {
      project.hidden = filter !== filters[0] && project.dataset.category !== filter.textContent;
    }
  });
}

for (const project of projects) {
  project.querySelector('.read').addEventListener('click', () => {
    if (project.classList.contains('card--wip')) {
      notify('该项目手记正在施工中，敬请期待');
      return;
    }
    const title = project.querySelector('h2').textContent;
    const tag = project.querySelector('.tech').textContent;
    const notes = project.querySelector('template').innerHTML;
    display(`<article class="detail-body">
      <div class="eyebrow">${tag}</div>
      <h2 id="dialog-title">${title}</h2>
      ${notes}
    </article>`);
  });
}
