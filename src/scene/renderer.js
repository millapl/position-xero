import * as THREE from 'three';
import gsap from 'gsap';
import { createXMark } from './xmark.js';
import { paperAt } from '../layers/theme.js';
import { createWordmark } from './wordmark.js';
import { createCylinder } from './cylinder.js';
import { createCarousel } from './carousel.js';
import { createServicePanels } from './servicePanels.js';
import { CAMERA_FOV, CAMERA_Z } from './utils.js';

const INTRO_DELAY = 0.9; // seconds: the loader is leaving
const INTRO_LENGTH = 2.2;

/** The only WebGL renderer and the only render loop of the page. */
export function createStage({ canvas, state, isMobile, reducedMotion }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#000000');

  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 100);
  camera.position.z = CAMERA_Z;

  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const carousel = createCarousel({ isMobile, reducedMotion, maxAnisotropy });
  const xmark = createXMark({ reducedMotion });
  const servicePanels = createServicePanels({ isMobile, maxAnisotropy });
  const actors = [
    createCylinder({ isMobile, reducedMotion, maxAnisotropy }),
    carousel,
    createWordmark(),
    xmark,
    servicePanels,
  ];
  actors.forEach((actor) => scene.add(actor.object));

  // What lies behind the glass is drawn into this buffer, then bent by the glass shader.
  const behind = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  const behindScale = isMobile ? 0.6 : 1;
  xmark.uniforms.uScene.value = behind.texture;
  // A small second picture holding only the text (layer 1): where the glass may distort.
  const text = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  xmark.uniforms.uText.value = text.texture;

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    renderer.setSize(width, height, false);
    const buffer = renderer.getDrawingBufferSize(xmark.uniforms.uResolution.value);
    behind.setSize(Math.round(buffer.x * behindScale), Math.round(buffer.y * behindScale));
    text.setSize(Math.round(buffer.x / 4), Math.round(buffer.y / 4));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    // World units visible on the z = 0 plane, used by actors to fit the screen.
    const viewHeight = 2 * CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
    const view = { width: viewHeight * camera.aspect, height: viewHeight };
    actors.forEach((actor) => actor.resize?.(view));
  };
  window.addEventListener('resize', resize);
  resize();

  // Mouse position, eased: the hero follows it.
  const pointer = new THREE.Vector2();
  const lean = new THREE.Vector2();
  if (!reducedMotion) {
    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse') return;
        pointer.set(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5);
      },
      { passive: true },
    );
  }
  let born = null;

  // Shares GSAP's ticker with Lenis: scroll is applied first, then the frame is drawn.
  gsap.ticker.add((time, deltaMs) => {
    // Nothing to draw if the tab is hidden or an opaque panel covers the canvas.
    const paper = paperAt(state.progress, reducedMotion);
    const covered = (paper.wipe === 1 && paper.opacity === 1) || state.progress.cognexa > 0.15;
    if (document.hidden || covered) return;

    born ??= time;
    const arrived = Math.min(1, Math.max(0, (time - born - INTRO_DELAY) / INTRO_LENGTH));
    const frame = { camera, lean, pointer, intro: reducedMotion ? 0 : (1 - arrived) ** 3 };
    lean.lerp(pointer, Math.min(1, (deltaMs / 1000) * 3));

    actors.forEach((actor) => actor.update(state, reducedMotion ? 0 : time, frame));

    if (xmark.object.visible) {
      // First pass: everything except the glass and the cards that stand in front of it.
      const cards = carousel.object.visible;
      xmark.mesh.visible = carousel.object.visible = false;
      renderer.setRenderTarget(behind);
      renderer.render(scene, camera);
      camera.layers.set(1);
      renderer.setRenderTarget(text);
      renderer.render(scene, camera);
      camera.layers.set(0);
      renderer.setRenderTarget(null);
      xmark.mesh.visible = true;
      carousel.object.visible = cards;
    }
    renderer.render(scene, camera);
  });
}
