import { clamp01 } from '../scene/utils.js';
import { show } from './utils.js';

// The frame is drawn by the scroll, as on positionxero.com/experience: it starts this far
// (in screen heights) before the Cognexa runway and takes this long to settle.
const LEAD = 0.64;
const SPAN = 0.83;
// Then, past its rest point, the frame slides back out and the copy fades as the next
// section comes up (also measured on the live page).
const LEAVE_AT = 0.76;
const LEAVE_SPAN = 0.125;

export function createCognexa(layer, { reducedMotion }) {
  const frame = layer.querySelector('.cognexa__frame');

  return ({ progress, length }) => {
    const p = progress.cognexa;
    const vh = window.innerHeight;
    // Pixels scrolled past the start of the Cognexa runway (negative while still in Services).
    const past = p > 0 ? p * length.cognexa : (progress.service - 1) * length.service;
    const enter = reducedMotion ? (past >= 0 ? 1 : 0) : clamp01((past + LEAD * vh) / (SPAN * vh));
    const leave = reducedMotion ? (past >= LEAVE_AT * vh ? 1 : 0) : clamp01((past - LEAVE_AT * vh) / (LEAVE_SPAN * vh));
    const t = Math.min(enter, 1 - leave);
    show(layer, p < 1 ? t : 0);
    frame.style.setProperty('--frame', t);
  };
}
