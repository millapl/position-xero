import { WORKS, focusAt } from '../data/works.js';
import { ramp } from '../scene/utils.js';

function element(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}

function createProject(work) {
  const article = element('article', 'work');
  const headline = element('p', 'work__result', work.result);
  headline.append(element('span', 'work__type', work.type));

  const tags = element('ul', 'work__tags');
  tags.append(...work.tags.map((tag) => element('li', '', tag)));

  article.append(headline, element('h2', 'work__name', work.name), element('p', 'work__text', work.text), tags);
  return article;
}

/** Project texts, in step with the card the carousel has in front. */
export function createWorks(layer, { reducedMotion }) {
  const projects = WORKS.map(createProject);
  layer.querySelector('.works__list').append(...projects);

  return ({ progress }) => {
    const p = progress.works;
    let opacity = reducedMotion ? 1 : ramp(p, 0, 0.03) * (1 - ramp(p, 0.95, 1));
    if (p <= 0 || p >= 1) opacity = 0;

    layer.style.opacity = opacity;
    layer.style.visibility = opacity > 0 ? 'visible' : 'hidden';

    const focus = focusAt(p, reducedMotion);
    projects.forEach((article, i) => {
      // Fully visible near its slot, gone halfway to the neighbour.
      const visible = 1 - ramp(Math.abs(focus - i), 0.2, 0.5);
      article.style.opacity = visible;
      article.style.visibility = visible > 0 ? 'visible' : 'hidden';
    });
  };
}
