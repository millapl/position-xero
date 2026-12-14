import { ramp } from '../scene/utils.js';
import { prepareDrawTitle } from './drawTitle.js';
import { HANDOVER, show, stagger } from './utils.js';

const MAX_BLUR = 10; // px, as the sheet leaves
const ENTER_BLUR = 16; // px, while it is arriving

/** Holds into vision-out, then loses focus and fades out before the flash (see transition.js). */
export function createVision(layer, { reducedMotion }) {
  const items = [...layer.querySelectorAll('[data-reveal]')];
  const title = layer.querySelector('.sheet__title');
  prepareDrawTitle(title);

  return ({ progress }) => {
    const enter = ramp(progress.vision, 0, HANDOVER);
    const gone = ramp(progress['vision-out'], 0.15, 0.85);
    show(layer, enter * (1 - gone));
    const blur = Math.max(
      reducedMotion ? 0 : gone * MAX_BLUR,
      enter > 0 && enter < 1 && !reducedMotion ? (1 - enter) * ENTER_BLUR : 0,
    );
    layer.style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : '';
    // Plays once the sheet is mostly in focus, and again after scrolling back out.
    title.classList.toggle('is-drawn', enter > 0.5);
    // Complete by the time the sheet rests (the scroll stops here, see scroll.js).
    stagger(items, reducedMotion ? 1 : ramp(progress.vision, 0.02, HANDOVER));
  };
}
