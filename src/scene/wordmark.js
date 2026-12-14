import * as THREE from 'three';
import { ramp } from './utils.js';

// Block letters drawn as polygons (cap height = 1): no font file, always crisp.
const GLYPHS = [
  {
    width: 1.11,
    outline: [
      [0, 1],
      [0.38, 1],
      [0.555, 0.848],
      [0.73, 1],
      [1.11, 1],
      [1.11, 0.66],
      [0.94, 0.5],
      [1.11, 0.34],
      [1.11, 0],
      [0.73, 0],
      [0.555, 0.152],
      [0.38, 0],
      [0, 0],
      [0, 0.34],
      [0.17, 0.5],
      [0, 0.66],
    ],
  },
  {
    width: 0.96,
    outline: [
      [0, 0],
      [0.96, 0],
      [0.96, 0.226],
      [0.24, 0.226],
      [0.24, 0.386],
      [0.75, 0.386],
      [0.75, 0.62],
      [0.24, 0.62],
      [0.24, 0.774],
      [0.96, 0.774],
      [0.96, 1],
      [0, 1],
    ],
  },
  {
    width: 0.97,
    outline: [
      [0, 0],
      [0, 1],
      [0.97, 1],
      [0.97, 0.42],
      [0.8, 0.38],
      [0.97, 0],
      [0.73, 0],
      [0.5, 0.38],
      [0.24, 0.38],
      [0.24, 0],
    ],
    hole: [
      [0.24, 0.62],
      [0.73, 0.62],
      [0.73, 0.774],
      [0.24, 0.774],
    ],
  },
  {
    width: 1,
    outline: [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    hole: [
      [0.225, 0.225],
      [0.775, 0.225],
      [0.775, 0.775],
      [0.225, 0.775],
    ],
  },
];

const GAP = 0.165;
const WIDTH = GLYPHS.reduce((sum, g) => sum + g.width + GAP, -GAP);
const toVectors = (points, dx) => points.map(([x, y]) => new THREE.Vector2(x + dx, y));

// Soft halo around the letters: the same polygons drawn on a canvas with a blurred shadow.
function createHalo() {
  const scale = 100;
  const margin = 0.6;
  const canvas = document.createElement('canvas');
  canvas.width = (WIDTH + margin * 2) * scale;
  canvas.height = (1 + margin * 2) * scale;
  const ctx = canvas.getContext('2d');

  ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
  ctx.shadowBlur = 38;
  ctx.fillStyle = '#fff';
  const path = new Path2D();
  let cursor = margin;
  for (const { width, outline, hole } of GLYPHS) {
    for (const points of [outline, hole].filter(Boolean)) {
      points.forEach(([x, y], i) => {
        path[i ? 'lineTo' : 'moveTo']((x + cursor) * scale, (1 - y + margin) * scale);
      });
      path.closePath();
    }
    cursor += width + GAP;
  }
  ctx.fill(path, 'evenodd');

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(WIDTH + margin * 2, 1 + margin * 2),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(canvas),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  halo.position.z = -0.05;
  halo.renderOrder = 2;
  return halo;
}

export function createWordmark() {
  let cursor = 0;
  const shapes = GLYPHS.map(({ width, outline, hole }) => {
    const shape = new THREE.Shape(toVectors(outline, cursor));
    if (hole) shape.holes.push(new THREE.Path(toVectors(hole, cursor)));
    cursor += width + GAP;
    return shape;
  });

  const geometry = new THREE.ShapeGeometry(shapes);
  geometry.center();

  // Additive: fading its colour towards black makes it disappear over the grid.
  const material = new THREE.MeshBasicMaterial({
    toneMapped: false,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const object = new THREE.Mesh(geometry, material);
  object.position.set(0, 0.7, -3.2); // clear of the glass even when it tumbles right over
  object.renderOrder = 3;
  object.layers.enable(1); // layer 1 = text, used by the glass to know where to distort
  const halo = createHalo();
  object.add(halo);

  const white = new THREE.Color('#ffffff');
  const black = new THREE.Color('#000000');

  let baseY = 0;
  let baseScale = 1;

  return {
    object,

    resize(view) {
      const depthFactor = 1.246; // compensates perspective at z = -3.2
      const portrait = view.width < view.height;
      const width = Math.min(9, view.width * (portrait ? 0.66 : 0.92)) * depthFactor;
      baseScale = width / WIDTH;
      baseY = portrait ? view.height * 0.07 : 0.5;
    },

    update({ progress }, time, { lean, intro }) {
      // Arrives oversized, then settles; afterwards it drifts with the mouse.
      object.scale.setScalar(baseScale * (1 + intro * 0.5));
      object.position.x = lean.x * 1.05;
      object.position.y = baseY - lean.y * 0.7;

      // Fades out while the hero swaps to its second state.
      const fade = ramp(progress.kv, 0.05, 0.6);
      material.color.lerpColors(white, black, fade);
      halo.material.color.setScalar((1 - fade) * 0.1); // faint: the glass in front amplifies it
      object.visible = fade < 1;
    },
  };
}
