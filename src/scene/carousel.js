import * as THREE from 'three';
import { WORKS, focusAt } from '../data/works.js';
import { ramp } from './utils.js';

const CARD = { width: 6.5, height: 3.73 };
const RADIUS = 9.05; // circle the cards sit on
const FRONT_Z = 2; // depth of the card in focus
const BEND = 12; // radius of each card's own curvature
const STEP = (Math.PI * 2) / WORKS.length;

// A plane wrapped around a vertical cylinder, so each card is slightly curved.
function createCardGeometry(segments) {
  const geometry = new THREE.PlaneGeometry(CARD.width, CARD.height, segments, 1);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const angle = position.getX(i) / BEND;
    position.setX(i, Math.sin(angle) * BEND);
    position.setZ(i, (Math.cos(angle) - 1) * BEND);
  }
  return geometry;
}

// Lens look on the screenshots: colours separate towards the edges and the corners darken.
function addLens(material) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `vec2 d = vMapUv - 0.5;
       vec2 shift = d * dot(d, d) * 0.022;
       vec4 shot = texture2D(map, vMapUv);
       shot.r = texture2D(map, vMapUv + shift).r;
       shot.b = texture2D(map, vMapUv - shift).b;
       shot.rgb *= 1.0 - 0.5 * smoothstep(0.38, 0.72, length(d));
       diffuseColor *= shot;`,
    );
  };
  return material;
}

export function createCarousel({ isMobile, reducedMotion, maxAnisotropy }) {
  const geometry = createCardGeometry(isMobile ? 16 : 40);
  const loader = new THREE.TextureLoader();

  const cards = WORKS.map((work) => {
    const map = loader.load(work.image);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = isMobile ? Math.min(4, maxAnisotropy) : maxAnisotropy;
    const mesh = new THREE.Mesh(geometry, addLens(new THREE.MeshBasicMaterial({ map, toneMapped: false })));
    mesh.renderOrder = 4; // after the additive background layers
    return mesh;
  });

  const object = new THREE.Group();
  object.add(...cards);

  let scale = 1;
  let offsetY = 0;
  let spread = 1; // neighbours sit further out than the ring alone would put them, on wide screens

  return {
    object,

    resize(view) {
      const atFront = 11 / 13; // view size at FRONT_Z relative to z = 0
      const portrait = view.width < view.height;
      spread = portrait ? 1 : 1.1;
      const widthShare = portrait ? 1.12 : 0.54;
      scale = Math.min((view.width * atFront * widthShare) / CARD.width, (view.height * atFront * 0.58) / CARD.height);
      // Portrait: text on top, large screenshot below.
      offsetY = portrait ? -view.height * 0.07 : 0;
    },

    update({ progress }, time, { lean }) {
      const p = progress.works;
      object.visible = p > 0 && p < 1;
      if (!object.visible) return;

      const focus = focusAt(p, reducedMotion);
      // Cards fly in at the start of the runway and away at the end.
      const presence = reducedMotion ? 1 : ramp(p, 0, 0.04) * (1 - ramp(p, 0.95, 1));
      const radius = RADIUS * scale;

      // The ring leans a little toward the mouse (the pointer is only tracked without reduced motion).
      object.position.set(lean.x * 0.16, offsetY - lean.y * 0.08, -(1 - presence) * 14);
      object.rotation.set(lean.y * 0.05, lean.x * 0.07, 0);

      cards.forEach((card, i) => {
        const angle = (i - focus) * STEP;
        const facing = Math.cos(angle);
        card.visible = facing > 0.2;
        // The ring is tipped: cards on the right sit lower than the one in focus, cards on the left higher.
        card.position.set(
          Math.sin(angle) * radius * spread,
          -Math.sin(angle) * radius * 0.1,
          FRONT_Z - radius + facing * radius,
        );
        card.rotation.y = angle * 0.55; // less than the orbit, so neighbours stay wide
        card.scale.setScalar(scale);
        // The card in focus is fully lit; the neighbours sit in shadow.
        card.material.color.setScalar((0.22 + 0.78 * ramp(facing, 0.5, 1)) * presence);
      });
    },
  };
}
