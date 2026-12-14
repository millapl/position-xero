import { ramp } from '../scene/utils.js';

// Where in the runway each line starts to appear.
const STARTS = [0.08, 0.15, 0.22, 0.3];

/** Three statements and a closing label, revealed one by one. */
export function createWorksIntro(layer, { reducedMotion }) {
  const lines = [...layer.querySelectorAll('[data-reveal]')];

  return ({ progress }) => {
    const p = progress['works-intro'];
    let opacity = reducedMotion ? 1 : 1 - ramp(p, 0.55, 0.75);
    if (p <= STARTS[0] || p >= 1) opacity = 0;

    layer.style.opacity = opacity;
    layer.style.visibility = opacity > 0 ? 'visible' : 'hidden';

    lines.forEach((line, i) => {
      const shown = reducedMotion ? 1 : ramp(p, STARTS[i], STARTS[i] + 0.08);
      line.style.opacity = shown;
      line.style.translate = `0 ${(1 - shown) * 24}px`;
    });
  };
}
