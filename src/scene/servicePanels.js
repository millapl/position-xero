import * as THREE from 'three';
import { CAMERA_FOV, CAMERA_Z, clamp01, ramp } from './utils.js';
import { servicePose, SPACING_DEG } from '../layers/serviceMotion.js';
import { PANEL, drawCognexa, drawSearch, drawWeb } from './panelArt.js';

const DISTANCE = 12; // from the camera to the centre of each panel
// Wide lens inside the drum, as on positionxero.com/experience: the panels are seen at an
// angle and the grid bends strongly toward the edges.
export const SERVICE_FOV = 60;
const PANEL_W = 13.2; // world size of a panel at rest (landscape)
const TURN_DEG = [9, 17, 12]; // each panel is turned away so its right side recedes
const REST_DEG = [15, 8.5, 6]; // at rest the focused panel sits this far left of the centre
const ENTER_DEG = 28; // the first panel comes in from this far to the right
const ENTER_FAR = 0.7; // and from this much further away
const DRAWINGS = [drawWeb, drawSearch, drawCognexa];
// The live screenshots, painted over the canvas art once loaded.
const IMAGES = ['/img/works/service-web.webp', '/img/works/service-search.webp', '/img/works/cognexa.webp'];

const rad = THREE.MathUtils.degToRad;

function createGeometry() {
  const width = PANEL_W;
  const height = (width * PANEL.height) / PANEL.width;
  return { geometry: new THREE.PlaneGeometry(width, height), width, height };
}

function restAt(pan) {
  const i = Math.min(Math.floor(pan), REST_DEG.length - 2);
  const t = clamp01(pan - i);
  return REST_DEG[i] + (REST_DEG[i + 1] - REST_DEG[i]) * t;
}

function createTexture(draw, anisotropy, src) {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL.width;
  canvas.height = PANEL.height;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy; // keeps the small type sharp at an angle
  let photo = null;
  const paint = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (photo) {
      // cover: fill the panel, crop the overflow
      const scale = Math.max(canvas.width / photo.width, canvas.height / photo.height);
      const [w, h] = [photo.width * scale, photo.height * scale];
      ctx.drawImage(photo, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    } else draw(ctx);
    texture.needsUpdate = true;
  };
  if (src) {
    const img = new Image();
    img.onload = () => {
      photo = img;
      paint();
    };
    img.src = src;
  }
  paint();
  // The page fonts arrive after the first paint: draw again once they are there.
  Promise.all(
    ['700 40px Archivo', '400 40px Inter', '400 40px "IBM Plex Mono"'].map((font) => document.fonts.load(font)),
  )
    .then(paint)
    .catch(() => {});
  return texture;
}

/**
 * The service panels hang on the wall of the grid drum. The camera stands in the middle of
 * it and turns with the scroll: panels come in from the right, pass the centre and leave on
 * the left. The panels themselves never move (apart from the third one growing at the end).
 */
export function createServicePanels({ isMobile, maxAnisotropy }) {
  const { geometry, width, height } = createGeometry();
  const anisotropy = isMobile ? Math.min(8, maxAnisotropy) : maxAnisotropy;
  const object = new THREE.Group();

  const panels = DRAWINGS.map((draw, i) => {
    const material = new THREE.MeshBasicMaterial({
      map: createTexture(draw, anisotropy, IMAGES[i]),
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    const holder = new THREE.Group(); // in front of the camera; turned and scaled
    holder.position.z = -DISTANCE;
    holder.add(mesh);
    const anchor = new THREE.Group(); // turned to its place around the camera
    anchor.rotation.y = -rad(i * SPACING_DEG);
    anchor.add(holder);
    object.add(anchor);
    return { anchor, holder, material };
  });

  const view = { fit: 1, fill: 4, rise: 0, rest: 1, turn: 1, portrait: false };

  return {
    object,

    resize({ width: viewWidth, height: viewHeight }) {
      // What the camera sees at the panels' distance with the service lens.
      const high = 2 * DISTANCE * Math.tan(rad(SERVICE_FOV / 2));
      const wide = (high * viewWidth) / viewHeight;
      view.portrait = viewWidth < viewHeight;
      if (view.portrait) {
        // Behind the copy, in the upper half, facing the camera.
        // As on the live page at 390 × 844: a little above the middle, behind the service index.
        view.fit = (0.72 * wide) / width;
        view.rise = high * 0.04;
        view.rest = 0;
        view.turn = 0;
      } else {
        view.fit = Math.min(1, (0.62 * wide) / width);
        view.rise = 0;
        view.rest = 1;
        view.turn = 1;
      }
      view.fill = 1.05 * Math.max(wide / (width * view.fit), high / (height * view.fit));
      panels.forEach(({ material }) => {
        material.transparent = view.portrait;
        material.opacity = view.portrait ? 0.7 : 1;
        material.needsUpdate = true;
      });
    },

    update({ progress }, time, { camera }) {
      const inside = progress['service-in'] > 0;
      object.visible = inside;
      const fov = inside ? SERVICE_FOV : CAMERA_FOV;
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      if (!inside) {
        camera.position.set(0, 0, CAMERA_Z);
        camera.rotation.set(0, 0, 0);
        return;
      }

      const { enter, pan, grow } = servicePose(progress);
      const arrive = 1 - (1 - enter) ** 3; // eased: fast at first, then settling
      const far = 1 + ENTER_FAR * (1 - arrive);
      // How far the camera has turned to the right. The focused panel sits left of centre.
      const yaw = pan * SPACING_DEG + restAt(pan) * view.rest * (1 - grow) - ENTER_DEG * (1 - arrive);
      camera.position.set(0, 0, 0);
      camera.rotation.set(0, -rad(yaw), 0);

      panels.forEach(({ anchor, holder, material }, i) => {
        // Smaller and further away while it comes in; the last one grows to fill the screen.
        anchor.scale.setScalar(far);
        const last = i === 2;
        const growth = last ? 1 + (view.fill - 1) * grow : 1;
        holder.scale.setScalar((view.fit * growth) / far);
        holder.position.y = view.rise * (1 - grow);
        holder.rotation.y = rad(TURN_DEG[i]) * view.turn * (last ? 1 - grow : 1);
        // Neighbours sit a little back in the dark.
        const apart = clamp01(Math.abs(i * SPACING_DEG - yaw) / SPACING_DEG);
        // The filled Cognexa panel goes dark before the Cognexa copy and its frame arrive.
        const out = 1 - ramp(progress.service, 0.83, 0.87);
        material.color.setScalar((1 - 0.55 * apart * (1 - grow * (last ? 1 : 0))) * out);
      });
    },
  };
}
