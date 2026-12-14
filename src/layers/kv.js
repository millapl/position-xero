import { ramp } from '../scene/utils.js';

function show(el, opacity) {
  el.style.opacity = opacity;
  el.style.visibility = opacity > 0 ? 'visible' : 'hidden';
}

/**
 * The hero has two states and outlives its own runway:
 * intro (top of the page) → headline (until the start of works-intro).
 */
export function createKv(layer, { reducedMotion }) {
  const intro = layer.querySelector('.hero-intro');
  const main = layer.querySelector('.hero-main');

  return ({ progress }) => {
    const kv = progress.kv;
    const next = progress['works-intro'];

    let introOpacity = 1 - ramp(kv, 0.02, 0.2);
    let mainOpacity = ramp(kv, 0.12, 0.34) * (1 - ramp(next, 0.02, 0.1));

    if (reducedMotion) {
      introOpacity = kv < 0.2 ? 1 : 0;
      mainOpacity = kv >= 0.2 && next < 0.06 ? 1 : 0;
    }

    show(layer, introOpacity || mainOpacity ? 1 : 0);
    show(intro, introOpacity);
    show(main, mainOpacity);
  };
}
