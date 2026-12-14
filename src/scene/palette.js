import * as THREE from 'three';
import { WORKS, focusAt } from '../data/works.js';
import { ramp } from './utils.js';

// The base of the scene is black and grey; colour is only an accent, shared by the
// background panels and the light behind the glass.
const CYCLE = ['#1226c4', '#d5dade', '#14919e', '#d5dade', '#13803f', '#d5dade', '#c25a1c'].map(
  (hex) => new THREE.Color(hex),
);
const SECONDS_PER_COLOR = 3;
const TEAL = new THREE.Color('#14606a');
const NAVY = new THREE.Color('#15185c');
const BLUE = new THREE.Color('#3c8f99'); // dark teal, as the live page at the close of the works
const PROJECTS = WORKS.map((work) => new THREE.Color(work.accent));
const project = new THREE.Color();

/**
 * Hero: the accent cycles on its own (blue, teal, green and orange, with white between each).
 * Scrolling: keeps cycling through the intro, then settles on navy just before the works.
 * Works: takes the colour of the project in front.
 * With reduced motion `time` stays at 0, so the hero is simply blue.
 */
export function accentAt({ progress }, time, target) {
  const turn = time / SECONDS_PER_COLOR;
  const index = Math.floor(turn) % CYCLE.length;
  const next = (index + 1) % CYCLE.length;
  // Holds each colour for most of its slot, then blends into the next one.
  target.lerpColors(CYCLE[index], CYCLE[next], ramp(turn % 1, 0.65, 1));

  target.lerp(NAVY, ramp(progress['works-intro'], 0.8, 1));

  const focus = focusAt(progress.works);
  const from = Math.floor(focus);
  const to = Math.min(from + 1, PROJECTS.length - 1);
  project.lerpColors(PROJECTS[from], PROJECTS[to], focus - from);
  target.lerp(project, ramp(progress.works, 0, 0.06));

  // Bright blue for the closing of the works, blue-green for the sections after the paper.
  target.lerp(BLUE, ramp(progress['works-outro'], 0, 0.3));
  return target.lerp(TEAL, ramp(progress['vision-out'], 0, 0.4));
}
