import { ramp } from '../scene/utils.js';
import { prepareDrawTitle } from './drawTitle.js';
import { HANDOVER, show, stagger } from './utils.js';

/** Appears as soon as the paper is in place; leaves while the calculator arrives. */
export function createMission(layer, { reducedMotion }) {
  const items = [...layer.querySelectorAll('[data-reveal]')];
  const title = layer.querySelector('.sheet__title');
  prepareDrawTitle(title);

  return ({ progress }) => {
    const enter = ramp(progress['works-outro'], 0.75, 0.95);
    const leave = 1 - ramp(progress.calc, 0, HANDOVER);
    show(layer, enter * leave);
    title.classList.toggle('is-drawn', enter > 0.5);
    stagger(items, reducedMotion ? 1 : ramp(progress['mission-in'] + progress['works-outro'], 0.8, 1.0));
  };
}
