import { ramp } from '../scene/utils.js';
import { copyOpacity, servicePose } from './serviceMotion.js';
import { show } from './utils.js';

/**
 * The copy of each service. Their opacity follows the same pose as the camera (see
 * serviceMotion.js), so the text swaps exactly as the panels turn: a plain cross-fade.
 */
export function createService(layer) {
  const blocks = [...layer.querySelectorAll('.service')];

  return ({ progress }) => {
    const pose = servicePose(progress);
    // It appears as the white flash clears, once the first panel is nearly in place.
    show(layer, ramp(progress['service-in'], 0.3, 0.7));
    blocks.forEach((block, i) => show(block, copyOpacity(pose, i)));
    // The light at the top of the drum goes as the last panel fills the screen.
    layer.style.setProperty('--glow', 1 - pose.grow);
  };
}
