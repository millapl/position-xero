import { createCalc } from './calc.js';
import { createKv } from './kv.js';
import { createMission } from './mission.js';
import { blurByOpacity } from './utils.js';
import { createService } from './service.js';
import { createCognexa } from './cognexa.js';
import { createVision } from './vision.js';
import { createWorks } from './works.js';
import { createWorksIntro } from './worksIntro.js';

// Fraction of a runway spent cross-fading its layer in and out.
const FADE = 0.12;

// Layers with their own choreography; every other layer uses the default cross-fade.
const CUSTOM = {
  kv: createKv,
  'works-intro': createWorksIntro,
  works: createWorks,
  mission: createMission,
  calc: createCalc,
  vision: createVision,
  service: createService,
  cognexa: createCognexa,
};

// Per-layer overrides: the last layer never fades out (the ledger slides over it instead).
const OPTIONS = {
  cognexa: { fadeOut: 0 },
};

function opacityAt(p, { fadeIn = FADE, fadeOut = FADE }, reducedMotion) {
  const started = p > 0;
  const notEnded = p < 1 || fadeOut === 0;
  if (!started || !notEnded) return 0;
  if (reducedMotion) return 1;

  const inValue = fadeIn ? p / fadeIn : 1;
  const outValue = fadeOut ? (1 - p) / fadeOut : 1;
  return Math.max(0, Math.min(1, inValue, outValue));
}

function createCrossFade(el, { reducedMotion }) {
  const name = el.dataset.layer;

  return ({ progress }) => {
    const p = progress[name];
    const opacity = opacityAt(p, OPTIONS[name] ?? {}, reducedMotion);

    el.style.opacity = opacity;
    // visibility also removes hidden layers from hit-testing and keyboard focus
    el.style.visibility = opacity > 0 ? 'visible' : 'hidden';
    el.style.setProperty('--p', reducedMotion ? 1 : p);
  };
}

export function createLayers(options) {
  const elements = [...document.querySelectorAll('.layer')];
  const layers = elements.map((el) => (CUSTOM[el.dataset.layer] ?? createCrossFade)(el, options));
  const sheets = options.reducedMotion ? [] : elements.filter((el) => el.matches('.layer--light:not(.layer--vision)'));

  return (state) => {
    layers.forEach((render) => render(state));
    sheets.forEach(blurByOpacity); // light sheets change focus as they swap
  };
}
