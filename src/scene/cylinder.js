import * as THREE from 'three';
import { accentAt } from './palette.js';
import { createSwirls } from './swirls.js';
import { focusAt } from '../data/works.js';
import { ramp } from './utils.js';

const RADIUS = 18; // the camera (z = 13) sits inside
const HEIGHT = 34;
const TILE = 5.6; // world size of one background tile (16 × 16 fine cells)
const WORD_REPEAT = 2; // times the word texture goes around

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext('2d')];
}

function toTexture(canvas, anisotropy) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = anisotropy; // keeps thin lines readable at grazing angles
  return texture;
}

// Panels of the tile on a 16 × 16 cell grid: x, y, width, height, grey level, accent strength.
const PANELS = [
  [0, 0, 6, 9, 5, 0.55],
  [6, 0, 5, 5, 3, 0],
  [11, 0, 5, 11, 4, 0],
  [6, 5, 5, 11, 7, 1],
  [0, 9, 6, 7, 2, 0],
  [11, 11, 5, 5, 5, 0.35],
];

function drawJoints(ctx, cell) {
  ctx.strokeStyle = '#000';
  ctx.lineWidth = cell * 0.12;
  for (const [x, y, w, h] of PANELS) ctx.strokeRect(x * cell, y * cell, w * cell, h * cell);
}

// Seamless neutral tile: near-black panels, black joints, fine grey grid, dots and "+" marks.
function drawTile(size) {
  const [canvas, ctx] = createCanvas(size, size);
  const cell = size / 16;

  for (const [x, y, w, h, level] of PANELS) {
    ctx.fillStyle = `rgb(${level}, ${level}, ${level})`;
    ctx.fillRect(x * cell, y * cell, w * cell, h * cell);
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  for (let x = 6 * cell; x < 11 * cell; x += cell / 5) {
    for (let y = 5 * cell; y < 9 * cell; y += cell / 5) ctx.fillRect(x, y, size / 512, size / 512);
  }

  ctx.fillStyle = 'rgba(205, 232, 240, 0.1)';
  for (let i = 0; i < 16; i++) {
    ctx.fillRect(i * cell, 0, size / 400, size);
    ctx.fillRect(0, i * cell, size, size / 400);
  }

  drawJoints(ctx, cell);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  for (const [x, y] of [
    [3, 4],
    [9, 13],
    [14, 7],
  ]) {
    ctx.fillRect((x - 0.22) * cell, y * cell, cell * 0.44, size / 400);
    ctx.fillRect(x * cell, (y - 0.22) * cell, size / 400, cell * 0.44);
  }

  return canvas;
}

// Only the grid lines, for the view from inside the drum after the light sections.
function drawGridTile(size) {
  const [canvas, ctx] = createCanvas(size, size);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = 'rgba(200, 220, 235, 0.14)';
    ctx.fillRect((i * size) / 16, 0, size / 400, size);
    ctx.fillRect(0, (i * size) / 16, size, size / 400);
  }
  // Same "+" marks as the panel tile, so they coincide where both are shown.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  const cell = size / 16;
  for (const [x, y] of [
    [3, 4],
    [9, 13],
    [14, 7],
  ]) {
    ctx.fillRect((x - 0.22) * cell, y * cell, cell * 0.44, size / 400);
    ctx.fillRect(x * cell, (y - 0.22) * cell, size / 400, cell * 0.44);
  }
  return canvas;
}

// Inside the drum, for Services: a finer grid and a staggered lattice of "+" marks.
function drawInsideTile(size) {
  const [canvas, ctx] = createCanvas(size, size);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);
  const cell = size / 16;
  const line = Math.max(1, size / 640);
  ctx.fillStyle = 'rgba(200, 220, 235, 0.2)';
  for (let i = 0; i < 16; i++) {
    ctx.fillRect(i * cell, 0, line, size);
    ctx.fillRect(0, i * cell, size, line);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  const arm = cell * 0.24;
  for (const [x, y] of [
    [4, 2],
    [4, 10],
    [12, 6],
    [12, 14],
  ]) {
    ctx.fillRect(x * cell + cell / 2 - arm, y * cell + cell / 2, arm * 2, line * 1.4);
    ctx.fillRect(x * cell + cell / 2, y * cell + cell / 2 - arm, line * 1.4, arm * 2);
  }
  return canvas;
}

// Same layout, but only the panels that receive the accent colour. White on black, so the
// material colour decides the hue and black adds nothing.
function drawAccentTile(size) {
  const [canvas, ctx] = createCanvas(size, size);
  const cell = size / 16;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, size, size);

  for (const [x, y, w, h, , strength] of PANELS) {
    if (!strength) continue;
    const gradient = ctx.createLinearGradient(0, y * cell, 0, (y + h) * cell);
    gradient.addColorStop(0, `rgba(255, 255, 255, ${strength})`);
    gradient.addColorStop(1, `rgba(255, 255, 255, ${strength * 0.65})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(x * cell, y * cell, w * cell, h * cell);
  }

  // Dot matrix over the lit panels, like a screen seen up close.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  for (let x = 0; x < size; x += cell / 5) ctx.fillRect(x, 0, cell / 18, size);
  for (let y = 0; y < size; y += cell / 5) ctx.fillRect(0, y, size, cell / 18);

  drawJoints(ctx, cell);
  return canvas;
}

// Behind the carousel: every panel takes the project's colour, softly and almost evenly.
// White on black, like the accent tile, so the material colour decides the hue.
function drawWashTile(size) {
  const [canvas, ctx] = createCanvas(size, size);
  const cell = size / 16;
  for (const [x, y, w, h, level] of PANELS) {
    const light = 150 + level * 15;
    ctx.fillStyle = `rgb(${light}, ${light}, ${light})`;
    ctx.fillRect(x * cell, y * cell, w * cell, h * cell);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  for (let x = 0; x < size; x += cell / 5) ctx.fillRect(x, 0, cell / 20, size);
  for (let y = 0; y < size; y += cell / 5) ctx.fillRect(0, y, size, cell / 20);
  drawJoints(ctx, cell);
  return canvas;
}

// Small deterministic generator, so every visit gets the same layout.
function seeded(seed) {
  return () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
}

// Black = adds nothing, because this sheet is blended additively over the panels.
function drawWords(ctx, width, height) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  ctx.setTransform(width / 2048, 0, 0, height / 1024, 0, 0);

  const random = seeded(7);

  // Broad slanted bands of light: they give the glass something large to bend.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  for (let x = 0; x < 2048; x += 256) {
    const top = 260 + random() * 260;
    const w = 40 + random() * 70;
    ctx.beginPath();
    ctx.moveTo(x + 150, top);
    ctx.lineTo(x + 150 + w, top);
    ctx.lineTo(x + w, top + 220);
    ctx.lineTo(x, top + 220);
    ctx.fill();
  }

  const texts = ['WORKS', 'WORK', 'WORKS', 'W'];
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3;

  // Wide words of mixed sizes, some solid and some only outlined.
  for (let row = 0; row < 8; row++) {
    const y = 66 + row * 128 + random() * 20;
    for (let x = random() * 160; x < 2048;) {
      const text = texts[Math.floor(random() * texts.length)];
      const size = random() > 0.65 ? 56 + random() * 20 : 96 + random() * 34;
      const outlined = random() > 0.65;
      const alpha = 0.3 + random() * 0.35;
      const stretch = 1.3;
      ctx.font = `700 ${size}px Archivo, system-ui, sans-serif`;
      const textWidth = ctx.measureText(text).width * stretch;
      if (x + textWidth > 2030) break; // never cross the seam onto the first word

      ctx.fillStyle = ctx.strokeStyle = `rgba(220, 232, 240, ${alpha})`;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(stretch, 1); // extended letterforms from the same font
      ctx[outlined ? 'strokeText' : 'fillText'](text, 0, 0);
      ctx.restore();

      x += textWidth + 30 + random() * 120;
    }
  }

  // Dot matrix: black hairlines across the whole sheet break the letters into pixels.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  for (let x = 0; x < 2048; x += 5) ctx.fillRect(x, 0, 1.5, 1024);
  for (let y = 0; y < 1024; y += 5) ctx.fillRect(0, y, 2048, 1.5);
}

function createWordTexture(width, anisotropy) {
  const [canvas, ctx] = createCanvas(width, width / 2);
  drawWords(ctx, canvas.width, canvas.height);
  const texture = toTexture(canvas, anisotropy);

  // Canvas text does not wait for web fonts: redraw once Archivo has arrived.
  document.fonts.load('700 100px Archivo').then(() => {
    drawWords(ctx, canvas.width, canvas.height);
    texture.needsUpdate = true;
  });

  return texture;
}

// A barrel rather than a straight cylinder, so the grid bends in both directions.
// Vertex colours darken the top and bottom (a free vignette).
function createShellGeometry(radius, segments) {
  const geometry = new THREE.CylinderGeometry(radius, radius, HEIGHT, segments, 24, true);
  const { position } = geometry.attributes;
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const pinch = 1 - 0.3 * Math.min(1, (position.getY(i) / 12) ** 2);
    position.setX(i, position.getX(i) * pinch);
    position.setZ(i, position.getZ(i) * pinch);
    const light = 1 - 0.92 * ramp(Math.abs(position.getY(i)), 3, 12);
    colors.fill(light, i * 3, i * 3 + 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

// Adds a fade towards the left and right of the view to a built-in material. It uses the
// world position, so it stays put while the drum turns.
function fadeSides(material, amount) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSides = amount;
    shader.vertexShader = `varying float vSide;\n${shader.vertexShader}`.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n vSide = (modelMatrix * vec4(transformed, 1.0)).x;',
    );
    shader.fragmentShader = `uniform float uSides;\nvarying float vSide;\n${shader.fragmentShader}`.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.rgb *= 1.0 - uSides * smoothstep(5.0, 17.0, abs(vSide));',
    );
  };
  return material;
}

export function createCylinder({ isMobile, reducedMotion, maxAnisotropy }) {
  const anisotropy = isMobile ? Math.min(4, maxAnisotropy) : maxAnisotropy;
  const circumference = 2 * Math.PI * RADIUS;
  const segments = isMobile ? 48 : 96;

  // Seen from inside, textures are mirrored: a negative horizontal repeat flips them back.
  const tileTexture = toTexture(drawTile(isMobile ? 512 : 1024), anisotropy);
  tileTexture.repeat.set(-Math.round(circumference / TILE), HEIGHT / TILE);
  // One accent patch every few tiles, so the colour reads as light and not as a tint.
  const accentTexture = toTexture(drawAccentTile(isMobile ? 512 : 1024), anisotropy);
  accentTexture.repeat.set(-Math.round(circumference / (TILE * 3)), HEIGHT / (TILE * 3));
  const wordTexture = createWordTexture(isMobile ? 1024 : 2048, anisotropy);
  wordTexture.repeat.set(-WORD_REPEAT, 1);

  const sides = { value: 0 }; // shared by every shell
  const createShell = (radius, params) =>
    new THREE.Mesh(
      createShellGeometry(radius, segments),
      fadeSides(
        new THREE.MeshBasicMaterial({
          side: THREE.BackSide,
          toneMapped: false,
          vertexColors: true,
          ...params,
        }),
        sides,
      ),
    );

  const gridTexture = toTexture(drawGridTile(isMobile ? 512 : 1024), anisotropy);
  gridTexture.repeat.copy(tileTexture.repeat);
  const gridRepeat = gridTexture.repeat.clone();
  const insideTexture = toTexture(drawInsideTile(isMobile ? 512 : 1024), anisotropy);

  const panels = createShell(RADIUS, { map: tileTexture });
  // Additive: black adds nothing, so it can also be laid over the panels.
  const lines = createShell(RADIUS - 0.02, { map: gridTexture, blending: THREE.AdditiveBlending, depthWrite: false });
  lines.renderOrder = 1;
  // Additive but not `transparent`, so it stays visible through the glass.
  const words = createShell(RADIUS - 0.1, {
    map: wordTexture,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  words.renderOrder = 1;
  words.layers.enable(1); // layer 1 = text
  const accent = createShell(RADIUS - 0.05, {
    map: accentTexture,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  accent.renderOrder = 1;

  const washTexture = toTexture(drawWashTile(isMobile ? 512 : 1024), anisotropy);
  washTexture.repeat.copy(tileTexture.repeat);
  const wash = createShell(RADIUS - 0.04, { map: washTexture, blending: THREE.AdditiveBlending, depthWrite: false });
  wash.renderOrder = 1;

  const swirls = createSwirls(createShellGeometry(RADIUS - 0.15, segments));

  const object = new THREE.Group();
  object.add(panels, lines, accent, wash, words, swirls);
  return {
    object,

    update(state, time) {
      const { order, progress, length } = state;
      // Quieter behind the carousel, where the screenshots are the subject.
      const inWorks = ramp(progress.works, 0, 0.04);
      const closing = ramp(progress['works-outro'], 0, 0.3);
      const tint = accentAt(state, time, accent.material.color);
      // 1 while the cycle is on its white, 0 on a colour. The background alternates with it:
      // calm tinted panels on the colours, large bands of light on the white.
      const saturation = Math.max(tint.r, tint.g, tint.b) - Math.min(tint.r, tint.g, tint.b);
      const white = 1 - ramp(saturation, 0.08, 0.2);
      // Taken before `tint` is scaled below.
      const behindCards = inWorks * (1 - closing);
      // The first project is a dark one: the drum stays almost black until the second.
      const dim = 0.12 + 0.88 * ramp(focusAt(progress.works), 0, 1);
      // Behind the carousel the drum stays close to black, as on the live page: the project
      // colour is only a glow.
      const quietWorks = 1 - 0.6 * behindCards;
      wash.material.color.copy(tint).multiplyScalar(behindCards * dim * 0.045 * quietWorks);
      wash.visible = behindCards > 0;
      const onHero = 1 - ramp(progress['works-intro'], 0.8, 1);
      // Once scrolled the drum goes nearly black, most of all at the sides.
      const scrolledIn = ramp(progress.kv, 0.4, 1) * (1 - inWorks) * (1 - closing);
      sides.value = Math.max(scrolledIn * 0.9, behindCards * 0.97);
      panels.material.color.setScalar(1 - scrolledIn * 0.45);
      tint.multiplyScalar(
        quietWorks * 0.03 * (1 - scrolledIn * 0.5) +
          (1 - white) * onHero * 0.13 * (1 - scrolledIn * 0.85) +
          inWorks * 0.012 * quietWorks +
          closing * 0.16,
      );
      // No words at the top of the page; they surface as the visitor scrolls.
      const wordLight = ramp(progress.kv, 0.05, 0.4) * (1 - inWorks);
      words.material.color.setScalar(wordLight * 0.12);
      words.visible = wordLight > 0;

      // Bands of light, only on the white of the cycle.
      const { uniforms } = swirls.material;
      accentAt(state, time, uniforms.uColor.value);
      uniforms.uTime.value = time;
      // Dimmer once scrolled, so the words and the copy stay readable.
      const quiet = 1 - 0.75 * ramp(progress.kv, 0.4, 1);
      uniforms.uStrength.value = 0.17 * quiet * white * (1 - inWorks) * (1 - closing);
      swirls.visible = uniforms.uStrength.value > 0;

      // Services: the camera stands in the middle of the drum and only the grid is left, so
      // the panels hang on it (see servicePanels.js). Level and still: the camera does the turning.
      const inside = progress['service-in'] > 0;
      panels.visible = accent.visible = !inside;
      // Before that the same grid is laid faintly over the darkened panels.
      lines.visible = inside || scrolledIn > 0 || behindCards > 0;
      // Seen from the middle the cells would look huge: a whole number of tiles around, no seam.
      gridTexture.repeat.copy(gridRepeat);
      insideTexture.repeat.set(Math.sign(gridRepeat.x) * 22, 6.6);
      lines.material.map = inside ? insideTexture : gridTexture;
      if (inside) sides.value = 0;
      lines.material.color.setScalar(inside ? 0.7 : Math.max(scrolledIn * 0.55, behindCards * 0.45));
      if (inside) {
        object.rotation.set(0, 0, 0);
        return;
      }
      object.rotation.x = 0;

      if (reducedMotion) return;
      const scrolled = order.reduce((sum, name) => sum + progress[name] * length[name], 0);
      object.rotation.y = time * 0.012 + (scrolled / window.innerHeight) * 0.09;
    },
  };
}
