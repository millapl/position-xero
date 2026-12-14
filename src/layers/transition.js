import gsap from 'gsap';
import { ramp } from '../scene/utils.js';
import { show } from './utils.js';

const GRAIN = [480, 270]; // resolution of the noise, stretched over the screen

/**
 * Light sheets → Services, driven by the scroll:
 *  - vision-out: thin streaks of light cross the screen on the diagonal while the sheet blurs;
 *  - the end of vision-out: a white flash with grain closes over the page;
 *  - service-in: the flash clears and the dark drum appears, with the first panel coming in.
 */
export function createTransition({ reducedMotion }) {
  const streaks = document.querySelector('.streaks');
  const flash = document.querySelector('.flash');
  const blob = flash.querySelector('.flash__blob');
  const canvas = flash.querySelector('.flash__grain');
  [canvas.width, canvas.height] = GRAIN;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(...GRAIN);

  // The noise is redrawn on the shared ticker, only while the flash can be seen.
  let running = false;
  const noise = () => {
    const { data } = image;
    for (let i = 0; i < data.length; i += 4) {
      const v = 190 + Math.random() * 65;
      data[i] = data[i + 1] = data[i + 2] = v;
      data[i + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  };
  const run = (on) => {
    if (on === running) return;
    running = on;
    if (!on) gsap.ticker.remove(noise);
    else if (reducedMotion) noise();
    else gsap.ticker.add(noise);
  };

  return ({ progress }) => {
    const out = progress['vision-out'];
    const into = progress['service-in'];

    const streak = reducedMotion ? 0 : ramp(out, 0.05, 0.25) * (1 - ramp(out, 0.8, 0.98));
    show(streaks, streak);
    streaks.style.setProperty('--sweep', out.toFixed(3));

    // Closes over the page at the end of vision-out and clears during service-in.
    const closed = into > 0 ? 1 - ramp(into, 0.02, 0.8) : ramp(out, 0.78, 1);
    show(flash, closed);
    flash.style.setProperty('--clear', into.toFixed(3));
    run(closed > 0);
    // A soft rainbow stain that drifts as the flash clears.
    blob.style.opacity = into > 0 ? 1 - ramp(into, 0.1, 0.7) : ramp(out, 0.85, 1);
  };
}
