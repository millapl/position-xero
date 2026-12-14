import { ramp } from '../scene/utils.js';

/** Progress of the service runway at which each panel rests; the last one is the exit to Cognexa. */
export const STOPS = [0, 0.4, 0.83]; // the last: the Cognexa panel fills the screen
export const SPACING_DEG = 92; // angle between two panels on the wall of the drum

const THIRD_AT = 0.78; // the third panel is centred here, then grows until it fills the screen

/**
 * Everything the camera and the copy need to agree on, as a pure function of the scroll:
 * `enter` is how far the first panel has come in (it rests when service-in ends),
 * `pan` counts panels passed (0 = first at rest, 1 = second, 2 = third),
 * `grow` is how far the third panel has grown to fill the screen.
 */
export function servicePose(progress) {
  const p = progress.service;
  const enter = ramp(progress['service-in'], 0.2, 1);
  const pan = ramp(p, STOPS[0], STOPS[1]) + ramp(p, STOPS[1], THIRD_AT);
  const grow = ramp(p, THIRD_AT, 0.83);
  return { enter, pan, grow };
}

/** Opacity of each service's copy: a plain cross-fade that follows the turn of the camera. */
export function copyOpacity({ pan }, index) {
  // One text leaves completely before the next arrives: both sit in the same place,
  // so overlapping them would be unreadable.
  if (index === 0) return 1 - ramp(pan, 0.15, 0.4);
  return ramp(pan, 0.6, 0.85) * (1 - ramp(pan, 1.15, 1.4));
}
