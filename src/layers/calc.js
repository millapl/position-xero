import { ramp } from '../scene/utils.js';
import { HANDOVER, show } from './utils.js';

/** Crosses over with the sheet before it and with the one after it. */
export function createCalc(layer) {
  return ({ progress }) => {
    const enter = ramp(progress.calc, 0, HANDOVER);
    const leave = 1 - ramp(progress.vision, 0, HANDOVER);
    show(layer, enter * leave);
  };
}
