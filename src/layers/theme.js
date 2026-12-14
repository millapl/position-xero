import { ramp } from '../scene/utils.js';
import { show } from './utils.js';

const SLOPE = 0.16; // the cut falls 16px for every 100px to the right, on any screen

/**
 * State of the light "paper" panel, a pure function of the scroll:
 * `wipe` is how far the diagonal cut has advanced, `opacity` drops once service-in starts (the white flash in transition.js covers the change).
 */
export function paperAt(progress, reducedMotion = false) {
  const outro = progress['works-outro'];
  const opacity = progress['service-in'] > 0 ? 0 : 1;
  if (reducedMotion) return { wipe: outro > 0.5 ? 1 : 0, opacity };
  return { wipe: ramp(outro, 0.28, 0.85), opacity };
}

export function createTheme({ reducedMotion }) {
  const paper = document.querySelector('.paper');
  const header = document.querySelector('.header');
  const chapters = document.querySelector('.chapters');

  return ({ progress }) => {
    // The Cognexa panel is shown on its own, without header or chapter bar.
    const alone = progress.cognexa > 0.1 && progress.cognexa < 1;
    header.classList.toggle('is-away', alone);
    chapters.classList.toggle('is-away', alone);

    const { wipe, opacity } = paperAt(progress, reducedMotion);

    show(paper, wipe > 0 ? opacity : 0);
    // A straight edge at a fixed angle, rising from below with the left side leading. The
    // angle does not change while it moves; at wipe = 1 it covers the screen.
    const drop = ((SLOPE * window.innerWidth) / window.innerHeight) * 100; // in % of height
    const left = 100 - wipe * (100 + drop);
    paper.style.clipPath = `polygon(0 ${left}%, 100% ${left + drop}%, 100% 300%, 0 300%)`;

    // The cut reaches the chapter bar (bottom-left) long before the header (top).
    chapters.classList.toggle('is-light', wipe > 0.1 && opacity > 0.5);
    header.classList.toggle('is-light', wipe > 0.8 && opacity > 0.5);
  };
}
