// Opening screen: a "technical blueprint" of thin lines drawn on a 2D canvas while the
// 3D scene downloads. It only needs the DOM, so it can start before three.js arrives.
const DRAW_MS = 900; // time for the lines to draw themselves
const MAX_MS = 6000; // never trap the visitor if the scene hangs

function drawBlueprint(ctx, width, height, t) {
  const cx = width / 2;
  const cy = height * 0.45;
  const unit = Math.min(width, height);
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1;

  const line = (x1, y1, x2, y2, alpha) => {
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
    ctx.stroke();
  };

  // The X: two diagonals, three parallel strokes each
  for (const offset of [-9, 0, 9]) {
    line(cx - cy * 1.15 + offset, 0, cx + (height - cy) * 1.15 + offset, height, 0.22);
    line(cx + cy * 1.15 + offset, 0, cx - (height - cy) * 1.15 + offset, height, 0.22);
  }

  // Horizontal rules
  for (const k of [-0.26, -0.1, -0.025, 0.05, 0.21]) {
    line(width * 0.12, cy + unit * k, width * 0.88, cy + unit * k, 0.14);
  }

  ctx.setLineDash([2, 4]);
  for (const k of [-0.26, 0, 0.26]) {
    line(cx + unit * k, cy - unit * 0.34, cx + unit * k, cy + unit * 0.42, 0.14);
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  for (const radius of [0.15, 0.3]) {
    ctx.beginPath();
    ctx.arc(cx, cy, unit * radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * t);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

/** Starts drawing and returns `done()`, to be called once the scene is on screen. */
export function initLoader({ reducedMotion }) {
  const root = document.querySelector('.loader');
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const start = performance.now();
  let frame = 0;
  let finished = false;

  const ratio = Math.min(window.devicePixelRatio, 2);
  const { clientWidth: width, clientHeight: height } = root;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.scale(ratio, ratio);

  const tick = (now) => {
    const t = reducedMotion ? 1 : Math.min(1, Math.max(0, (now - start) / DRAW_MS));
    drawBlueprint(ctx, width, height, 1 - (1 - t) ** 3);
    if (t < 1) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  const done = () => {
    if (finished) return;
    finished = true;
    // Let the drawing finish, so a fast connection does not just see a flash.
    const wait = reducedMotion ? 0 : Math.max(0, DRAW_MS + 200 - (performance.now() - start));
    setTimeout(() => {
      cancelAnimationFrame(frame);
      root.classList.add('is-done');
      setTimeout(() => root.remove(), 600);
    }, wait);
  };
  setTimeout(done, MAX_MS);

  return done;
}
