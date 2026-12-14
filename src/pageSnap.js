import { STOPS as SERVICE_STOPS } from './layers/serviceMotion.js';
import { HANDOVER } from './layers/utils.js';
import { WORK_STOPS } from './data/works.js';

/*
 * Rest points of the page, as measured on positionxero.com/experience: when the scroll comes
 * to rest inside a zone, it glides to a stop of that zone. Nothing snaps before the works,
 * between the last project and the works outro, or after the Cognexa copy.
 */

const SETTLE_DELAY_MS = 100; // the glide starts this long after the scroll has stopped
const GLIDE_DURATION_S = 0.8;
const SERVICE_PUSH = 0.25; // share of the way to the next panel that is enough to go there

const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Absolute top and height of a runway, in px. */
function runway(name) {
  const el = document.querySelector(`.runway--${name}`);
  return { top: el.getBoundingClientRect().top + window.scrollY, height: el.offsetHeight };
}

/** Measured each time, so a resize or a font swap can never leave stale positions. */
function pageZones() {
  const vh = window.innerHeight;
  const works = runway('works');
  const worksOutro = runway('works-outro');
  const calc = runway('calc');
  const vision = runway('vision');
  const service = runway('service');
  const cognexa = runway('cognexa');

  const workStops = WORK_STOPS.map((p) => works.top + p * works.height);
  const serviceStops = SERVICE_STOPS.map((p) => service.top + p * service.height);
  // The light sheets rest once they have fully crossed over from the previous one.
  const calcRest = calc.top + HANDOVER * calc.height;
  const visionRest = vision.top + HANDOVER * vision.height;

  return [
    // Carousel: always the nearest project.
    { from: works.top, to: workStops.at(-1) + 1, stops: workStops },
    {
      from: worksOutro.top,
      to: service.top,
      stops: [
        worksOutro.top + 0.5 * vh,
        runway('mission-in').top,
        runway('mission').top,
        calcRest,
        visionRest,
        vision.top + 0.8 * vh,
        service.top,
      ],
      // The live page holds the start of the vision longer than half way to its second stop.
      splits: { 4: vision.top + vh },
    },
    // Services: a small push is enough to reach the next panel.
    { from: service.top, to: serviceStops.at(-1) + 1, stops: serviceStops, push: SERVICE_PUSH },
    // After the Cognexa panel has filled the screen: rest on the Cognexa copy.
    { from: serviceStops.at(-1) + 1, to: cognexa.top + 0.88 * vh, stops: [cognexa.top + 0.71 * vh] },
  ];
}

function stopFor(y, { stops, splits = {}, push }, forward) {
  for (let i = 0; i < stops.length - 1; i++) {
    const [a, b] = [stops[i], stops[i + 1]];
    if (y >= b) continue;
    if (push) {
      const t = (y - a) / (b - a);
      if (forward) return t > push ? b : a;
      return t < 1 - push ? a : b;
    }
    return y < (splits[i] ?? (a + b) / 2) ? a : b;
  }
  return stops.at(-1);
}

/** Glides the scroll to the page's rest points once it comes to rest (smooth scroll only). */
export function initPageSnap(lenis) {
  let timer = null;
  let gliding = false;
  const release = () => {
    gliding = false;
  };

  // A new gesture always wins over a glide in progress.
  ['wheel', 'touchstart', 'keydown'].forEach((type) => window.addEventListener(type, release, { passive: true }));
  // Grabbing the scrollbar (or anything else) stops the glide where it is.
  window.addEventListener(
    'pointerdown',
    () => {
      if (!gliding) return;
      release();
      lenis.scrollTo(window.scrollY, { immediate: true });
    },
    { passive: true },
  );

  const settle = () => {
    const y = window.scrollY;
    const zone = pageZones().find(({ from, to }) => y >= from && y < to);
    if (!zone) return;
    const target = stopFor(y, zone, lenis.direction >= 0);
    if (Math.abs(target - y) < 2) return;
    gliding = true;
    lenis.scrollTo(target, { duration: GLIDE_DURATION_S, easing: easeInOutQuad, onComplete: release });
  };

  lenis.on('scroll', () => {
    if (gliding) return;
    clearTimeout(timer);
    timer = setTimeout(settle, SETTLE_DELAY_MS);
  });
}
