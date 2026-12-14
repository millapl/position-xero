import * as THREE from 'three';
import { createGlassMaterial } from './glass.js';
import { accentAt } from './palette.js';
import { ramp } from './utils.js';
import { focusAt } from '../data/works.js';

const WIDTH = 6.56;
const HOVER_GAIN = 3.2; // radians for a mouse movement as large as the screen
const MAX_TIP = 1.1; // about 63 degrees: it tumbles a long way but never goes right round
const FOLLOW = 4; // how quickly the X catches up with where it was pushed
const RETURN = 0.7; // how quickly it drifts back to facing the viewer

// Outline of the X, clockwise from the top-left corner (small chamfers on the outer corners).
const OUTLINE = [
  [-3.16, 2.87],
  [-0.96, 2.87],
  [0, 2],
  [0.96, 2.87],
  [3.16, 2.87],
  [3.28, 2.75],
  [3.28, 0.87],
  [2.27, 0],
  [3.28, -0.87],
  [3.28, -2.75],
  [3.16, -2.87],
  [0.96, -2.87],
  [0, -1.93],
  [-0.96, -2.87],
  [-3.16, -2.87],
  [-3.28, -2.75],
  [-3.28, -0.87],
  [-2.27, 0],
  [-3.28, 0.87],
  [-3.28, 2.75],
];

function createGeometry() {
  const shape = new THREE.Shape(OUTLINE.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 1.6,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.055,
    bevelOffset: -0.055, // keeps the silhouette equal to the outline
    bevelSegments: 1, // one flat chamfer: a crisp edge for the shader to light
  });
  geometry.center();
  return geometry;
}

// Soft coloured light behind the glass.
function createGlow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);

  // Added light only, no depth: the glass shader sees it in the picture of the background.
  const material = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), material);
  glow.position.set(-0.5, 0, -3);
  glow.renderOrder = 2;
  return glow;
}

export function createXMark({ reducedMotion }) {
  const material = createGlassMaterial();
  const { uniforms } = material;
  const mesh = new THREE.Mesh(createGeometry(), material);
  const glow = createGlow();
  const object = new THREE.Group();
  object.add(mesh, glow);

  let fit = 1;
  let baseY = 0;
  let spin = 0;
  let lastTime = 0;
  const last = new THREE.Vector2(); // previous mouse position
  const goal = new THREE.Vector2(); // where the mouse has pushed it (x: turn, y: tip)
  const angle = new THREE.Vector2(); // what is shown, gliding towards the goal
  const tint = new THREE.Color();

  return {
    object,
    mesh,
    uniforms,

    resize(view) {
      fit = Math.min(0.935, (view.width * 0.84) / WIDTH);
      // Portrait screens: slightly raised, the copy overlaps its lower half.
      baseY = view.width < view.height ? view.height * 0.05 : -0.16;
    },

    update({ progress }, time, { lean, pointer, intro }) {
      const kv = progress.kv;
      const outro = ramp(progress['works-outro'], 0, 0.3);
      // Steps back behind the carousel, then returns to the front when the works end.
      const recede = ramp(progress.works, 0, 0.05) * (1 - outro);

      // Faces the viewer at the very top and at the end of the works; in between it
      // turns by itself. The X looks the same every half turn, so "facing" is any
      // multiple of PI and it can settle on the nearest one.
      const weight = reducedMotion ? 0 : ramp(kv, 0, 0.35) * (1 - outro);
      const delta = Math.min(0.05, Math.max(0, time - lastTime));
      lastTime = time;
      spin += delta * 0.75 * weight;
      const facing = Math.round(spin / Math.PI) * Math.PI;
      spin += (facing - spin) * (1 - weight) * Math.min(1, delta * 6);

      // Moving the mouse across the X pushes it over, sideways and up or down. It stops
      // short of a full turn, lingers tilted and then drifts back to face the viewer.
      const dx = pointer.x - last.x;
      const dy = pointer.y - last.y;
      last.copy(pointer);
      if (Math.abs(pointer.x) < 0.35 && Math.abs(pointer.y) < 0.45 && recede === 0) {
        goal.x = THREE.MathUtils.clamp(goal.x + dx * HOVER_GAIN, -MAX_TIP, MAX_TIP);
        goal.y = THREE.MathUtils.clamp(goal.y + dy * HOVER_GAIN, -MAX_TIP, MAX_TIP);
      }
      goal.multiplyScalar(Math.exp(-delta * RETURN));
      angle.lerp(goal, 1 - Math.exp(-delta * FOLLOW));

      // Behind the carousel the scroll turns it: side-on (a narrow column) at the fourth
      // project, leaning three-quarter views before and after.
      const step = focusAt(progress.works, reducedMotion) - 3;
      const held = Math.PI / 2 + step * 0.32;
      const turn = THREE.MathUtils.lerp(spin, held, recede);
      mesh.rotation.y = turn + angle.x + Math.sin(time * 0.5) * 0.03 + lean.x * 0.12;
      mesh.rotation.x = angle.y + Math.sin(time * 0.37) * 0.03 + lean.y * 0.1;
      mesh.rotation.z = step * 0.11 * recede;
      accentAt({ progress }, time, tint);
      uniforms.uTint.value.copy(tint);
      uniforms.uTime.value = time;
      uniforms.uHero.value = 1 - ramp(kv, 0.05, 0.4) * (1 - outro);
      uniforms.uBody.value = 0.2 + outro * 0.74 - ramp(kv, 0.05, 0.4) * (1 - outro) * 0.06;
      uniforms.uRainbow.value = (0.1 + ramp(kv, 0.05, 0.5) * 0.45) * (1 - recede * 0.7) * (1 - outro);
      uniforms.uDim.value = 1 - recede * 0.1;
      uniforms.uWorks.value = recede;
      uniforms.uTilt.value = Math.min(1, angle.length() / 0.55);
      // Strong on the colours, so the pane lights up from behind; faint on white.
      const saturation = Math.max(tint.r, tint.g, tint.b) - Math.min(tint.r, tint.g, tint.b);
      glow.material.color.copy(tint).multiplyScalar(0.05 + 0.2 * ramp(saturation, 0.08, 0.2));

      object.visible = progress['works-outro'] < 1;
      // Far enough back that a turning X never cuts through the cards (and larger to compensate).
      // Slightly smaller and darker while the intro copy is on screen.
      const reading = ramp(kv, 0.4, 1) * (1 - ramp(progress.works, 0, 0.05));
      uniforms.uStreak.value = reading;
      object.scale.setScalar(fit * (1 - reading * 0.12) * (1 + recede * 0.12) * (1 + intro * 0.45));
      object.position.x = lean.x * 0.45 * (1 - recede);
      object.position.y = baseY - lean.y * 0.35 * (1 - recede) - recede * 0.25;
      object.position.z = -recede * 4.5;
      mesh.scale.z = 1 - outro * 0.65; // flattened for the last view before the paper
      glow.visible = recede < 0.5;
    },
  };
}
