import gsap from 'gsap';

const LIFE = 0.8; // seconds a digit stays visible
const STAGGER = 0.05; // seconds between a digit and the one below it
const ROW = 12; // px between digits in a column
const SPACING = 20; // px of pointer travel between two columns
const CYAN = '42, 229, 247';
const ORANGE = '255, 107, 44';
const WHITE = '236, 241, 246';

/** 0s and 1s left behind by the cursor, on a 2D canvas above the page. Mouse only. */
export function initBinaryTrail() {
  const canvas = document.createElement('canvas');
  canvas.className = 'trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');

  let drops = [];
  let last = null;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio, 2);
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  window.addEventListener('resize', resize);
  resize();

  const draw = (time, deltaMs) => {
    const delta = deltaMs / 1000;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.font = '13px "IBM Plex Mono", monospace';
    drops = drops.filter((drop) => (drop.age += delta) < LIFE + drop.chars.length * STAGGER);
    for (const drop of drops) {
      drop.chars.forEach((char, k) => {
        // Each digit appears a moment after the one above it, so the column seems to fall.
        const t = drop.age - k * STAGGER;
        if (t < 0 || t > LIFE) return;
        const alpha = (1 - t / LIFE) * (k === 0 ? 0.95 : 0.8);
        ctx.fillStyle = `rgba(${k === 0 ? WHITE : drop.color}, ${alpha})`;
        ctx.fillText(char, drop.x, drop.y + k * ROW + t * 8);
      });
    }
    // Idle pointer: leave the shared ticker until it moves again.
    if (!drops.length) gsap.ticker.remove(draw);
  };

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      const { clientX: x, clientY: y } = event;
      if (last && Math.hypot(x - last.x, y - last.y) < SPACING) return;
      // Moving mostly up or down, the columns bunch up side by side, so the trail reads thicker.
      const vertical = last ? Math.abs(y - last.y) > Math.abs(x - last.x) : false;
      last = { x, y };
      if (!drops.length) gsap.ticker.add(draw);
      const columns = vertical ? 3 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 2);
      for (let c = 0; c < columns; c++) {
        const length = 4 + Math.floor(Math.random() * 4);
        drops.push({
          x: x + 8 + (c - (columns - 1) / 2) * 9 + (Math.random() - 0.5) * 3,
          y: y + 14 + Math.random() * 10,
          age: -Math.random() * 0.06,
          color: Math.random() < 0.28 ? ORANGE : CYAN,
          chars: Array.from({ length }, () => (Math.random() > 0.5 ? '1' : '0')),
        });
      }
    },
    { passive: true },
  );
}
