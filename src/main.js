// Fonts are self-hosted (no third-party request, no render-blocking stylesheet).
// Same families and weights the design uses; latin subset only.
import '@fontsource/archivo/latin-500.css';
import '@fontsource/archivo/latin-600.css';
import '@fontsource/archivo/latin-700.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import 'lenis/dist/lenis.css';
import './style.css';
import { initScroll } from './scroll.js';
import { initCalculator } from './calculator.js';
import { initHeader } from './header.js';
import { initLoader } from './loader.js';
import { initBinaryTrail } from './binaryTrail.js';
import { initFinale } from './finale.js';
import { createLayers } from './layers/index.js';
import { createChapters } from './layers/chapters.js';
import { createTheme } from './layers/theme.js';
import { createTransition } from './layers/transition.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 767px)').matches;

const loaded = initLoader({ reducedMotion });

const renderers = [
  createTheme({ reducedMotion }),
  createLayers({ reducedMotion }),
  createChapters(),
  createTransition({ reducedMotion }),
];

initCalculator(document.querySelector('.calc'));
initFinale(document.querySelector('.finale'), { reducedMotion });

if (!reducedMotion && !isMobile && window.matchMedia('(pointer: fine)').matches) initBinaryTrail();

const { state, lenis } = initScroll({
  reducedMotion,
  onChange: (next) => renderers.forEach((render) => render(next)),
});

initHeader({ lenis });

// three.js is loaded separately so the HTML content does not wait for it.
import('./scene/renderer.js')
  .then(({ createStage }) => {
    createStage({ canvas: document.querySelector('.webgl'), state, isMobile, reducedMotion });
    // Two frames later the first image of the scene is on screen.
    requestAnimationFrame(() => requestAnimationFrame(loaded));
  })
  .catch((error) => {
    // Without WebGL the page stays readable over the plain background.
    console.warn('3D scene unavailable:', error);
    loaded();
  });
