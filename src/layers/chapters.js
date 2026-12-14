const CHAPTERS = [
  { label: 'Demand', runways: ['kv', 'works-intro'] },
  { label: 'Proof', runways: ['works', 'works-outro'] },
  { label: 'Position Zero', runways: ['mission-in', 'mission'] },
  { label: 'Calculator', runways: ['calc'] },
  { label: 'Method', runways: ['vision', 'vision-out'] },
  { label: 'Services', runways: ['service-in', 'service', 'cognexa'] },
];

export function createChapters() {
  const list = document.querySelector('.chapters');
  const items = CHAPTERS.map((chapter) => {
    const li = document.createElement('li');
    li.className = 'chapters__item';
    li.textContent = chapter.label;
    // Two small marks under the name: steps inside the chapter. Decorative only.
    const steps = [document.createElement('span'), document.createElement('span')];
    steps.forEach((step, i) => {
      step.className = `chapters__step chapters__step--${i + 1}`;
      step.setAttribute('aria-hidden', 'true');
    });
    li.append(...steps);
    list.append(li);
    return { li, steps, ...chapter };
  });

  return (state) => {
    // The hero's first state has no chapter bar.
    list.classList.toggle('is-hidden', state.progress.kv < 0.12);

    const current = state.current;

    for (const { li, steps, runways } of items) {
      // Weight each runway by its scroll length, so the steps are evenly spaced.
      const total = runways.reduce((sum, r) => sum + state.length[r], 0);
      const done = runways.reduce((sum, r) => sum + state.progress[r] * state.length[r], 0);
      const ratio = total ? done / total : 0;
      steps.forEach((step, i) => step.classList.toggle('is-done', ratio >= (i + 1) / 3));

      const active = runways.includes(current);
      li.classList.toggle('is-active', active);
      if (active) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    }
  };
}
