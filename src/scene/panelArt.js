// The three service panels, drawn with the 2D canvas API at 2× and used as textures.
// Everything here is original artwork: a generic site, a generic search page.

export const PANEL = { width: 2048, height: 1170 };

const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const TITLE = 'Archivo, system-ui, sans-serif';
const BODY = 'Inter, system-ui, sans-serif';
const ORANGE = '#ff6a1f';
const CYAN = '#2ae5f7';

function box(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function write(ctx, text, x, y, { font, color, spacing = 0, align = 'left' }) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.letterSpacing = `${spacing}px`;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  ctx.letterSpacing = '0px';
  ctx.textAlign = 'left';
}

function card(ctx, { width, height }) {
  const fill = ctx.createLinearGradient(0, 0, width, height);
  fill.addColorStop(0, '#0b0e13');
  fill.addColorStop(1, '#090b0f');
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, width - 2, height - 2);
}

// "■ TITLE" with its tagline underneath, on the left of the card.
function label(ctx, u, y, accent, title, line) {
  const size = 3.5 * u;
  ctx.fillStyle = accent;
  ctx.fillRect(7 * u, y - 2.5 * u, 2.1 * u, 2.1 * u);
  write(ctx, title, 11.3 * u, y, { font: `400 ${size}px ${MONO}`, color: '#d6dde3', spacing: 0.35 * size });
  write(ctx, line, 7 * u, y + 5.4 * u, { font: `400 ${1.5 * u}px ${MONO}`, color: '#74818c', spacing: 0.3 * 1.5 * u });
}

// Thin line from the label to the mock-up, ending in a dot.
function connector(ctx, u, color, y, from, to) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(from, y);
  ctx.lineTo(to, y);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(to, y, 0.4 * u, 0, Math.PI * 2);
  ctx.fill();
}

// A dark portrait with a blue glow and warm sparks.
function photo(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#030509';
  ctx.fillRect(x, y, w, h);
  const glow = ctx.createRadialGradient(x + w * 0.5, y + h * 0.34, 0, x + w * 0.5, y + h * 0.34, h * 0.5);
  glow.addColorStop(0, '#d8ecff');
  glow.addColorStop(0.14, '#3f7bff');
  glow.addColorStop(0.5, 'rgba(16, 36, 138, 0.7)');
  glow.addColorStop(1, 'rgba(3, 5, 9, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);
  const warm = ctx.createRadialGradient(x + w * 0.46, y + h * 0.64, 0, x + w * 0.46, y + h * 0.64, h * 0.3);
  warm.addColorStop(0, 'rgba(255, 154, 74, 0.9)');
  warm.addColorStop(1, 'rgba(255, 154, 74, 0)');
  ctx.fillStyle = warm;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255, 176, 102, 0.85)';
  ctx.lineCap = 'round';
  const [cx, cy] = [x + w * 0.5, y + h * 0.65];
  [
    [-0.18, -0.1],
    [0.19, -0.08],
    [-0.28, 0.03],
    [0.27, 0.05],
    [-0.1, -0.16],
    [0.09, -0.16],
    [-0.34, -0.04],
    [0.32, -0.02],
  ].forEach(([dx, dy], i) => {
    ctx.lineWidth = 1 + (i % 3) * 0.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dx * w * 1.6, cy + dy * h * 1.6);
    ctx.stroke();
  });
  ctx.fillStyle = 'rgba(7, 16, 48, 0.85)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h * 0.35, w * 0.15, h * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(111, 168, 255, 0.55)';
  box(ctx, x + w * 0.39, y + h * 0.31, w * 0.22, h * 0.083, w * 0.03);
  ctx.fill();
  ctx.restore();
}

function dots(ctx, x, y, r, gap, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x + i * gap, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function phone(ctx, u, x, y) {
  const [w, h] = [9.8 * u, 22.5 * u];
  ctx.save();
  ctx.translate(x, y);
  box(ctx, 0, 0, w, h, 1.5 * u);
  ctx.fillStyle = '#090c12';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  ctx.stroke();
  box(ctx, 0, 0, w, h, 1.5 * u);
  ctx.clip();
  ctx.fillStyle = '#c9ced6';
  ctx.fillRect(0, 0, w, 3.6 * u);
  ctx.fillStyle = '#05070a';
  box(ctx, w / 2 - 1.5 * u, 0.7 * u, 3 * u, 0.95 * u, 0.5 * u);
  ctx.fill();
  ctx.fillStyle = '#0a0f16';
  ctx.fillRect(1 * u, 2.35 * u, 0.7 * u, 0.7 * u);
  write(ctx, 'Your business', 2.1 * u, 3 * u, { font: `700 ${0.75 * u}px ${TITLE}`, color: '#0a0f16' });
  write(ctx, 'Work that', 1.1 * u, 6.4 * u, {
    font: `700 ${1.85 * u}px ${TITLE}`,
    color: '#eef1f7',
    spacing: -0.03 * 1.85 * u,
  });
  write(ctx, 'holds up.', 1.1 * u, 8.5 * u, {
    font: `700 ${1.85 * u}px ${TITLE}`,
    color: '#eef1f7',
    spacing: -0.03 * 1.85 * u,
  });
  ['Certified crews and clear', 'pricing, checked on site.'].forEach((line, i) =>
    write(ctx, line, 1.1 * u, (10.3 + i * 0.95) * u, { font: `400 ${0.62 * u}px ${BODY}`, color: '#a4adbd' }),
  );
  ctx.fillStyle = '#1c49c8';
  box(ctx, 1.1 * u, 12.5 * u, w - 2.2 * u, 1.9 * u, 0.3 * u);
  ctx.fill();
  write(ctx, 'Request a quote →', w / 2, 13.7 * u, {
    font: `400 ${0.65 * u}px ${BODY}`,
    color: '#fff',
    align: 'center',
  });
  write(ctx, '✆ 012 000 0000', w / 2, 15.8 * u, {
    font: `400 ${0.65 * u}px ${BODY}`,
    color: '#d6dde3',
    align: 'center',
  });
  ['Certified crews', 'Written quotes'].forEach((line, i) => {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(1.1 * u, (17 + i * 1.05) * u, 0.5 * u, 0.5 * u);
    write(ctx, line.toUpperCase(), 2.1 * u, (17.45 + i * 1.05) * u, {
      font: `400 ${0.5 * u}px ${MONO}`,
      color: '#5d6674',
      spacing: 0.7,
    });
  });
  photo(ctx, 0, 18.4 * u, w, h - 18.4 * u);
  ctx.restore();
}

/** Panel 1: web development. */
export function drawWeb(ctx) {
  const u = PANEL.width / 100;
  card(ctx, PANEL);
  const mid = PANEL.height * 0.43;
  label(ctx, u, mid, ORANGE, 'HAND-BUILT', 'EVERY CALL + FORM TRACKED');
  const [bx, by, bw, bh] = [48 * u, PANEL.height * 0.19, 45 * u, PANEL.height * 0.62];
  connector(ctx, u, 'rgba(216, 64, 42, 0.8)', mid - 1.3 * u, 40 * u, bx - 1.4 * u);
  ctx.strokeStyle = 'rgba(216, 64, 42, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx - 0.6 * u, by - 0.3 * u);
  ctx.lineTo(bx - 1.4 * u, by - 0.3 * u);
  ctx.lineTo(bx - 1.4 * u, by + bh + 0.3 * u);
  ctx.lineTo(bx - 0.6 * u, by + bh + 0.3 * u);
  ctx.stroke();

  ctx.save();
  ctx.translate(bx, by);
  box(ctx, 0, 0, bw, bh, 1.3 * u);
  ctx.fillStyle = '#070a10';
  ctx.fill();
  ctx.save();
  box(ctx, 0, 0, bw, bh, 1.3 * u);
  ctx.clip();
  ctx.fillStyle = '#0e1117';
  ctx.fillRect(0, 0, bw, 2.8 * u);
  dots(ctx, 1.6 * u, 1.4 * u, 0.28 * u, 0.9 * u, '#3b4350');
  write(ctx, 'yourbusiness.co.za', 5 * u, 1.85 * u, { font: `400 ${1.05 * u}px ${MONO}`, color: '#8a94a1' });
  // Light navigation bar of the site.
  ctx.fillStyle = '#c9ced6';
  ctx.fillRect(0, 2.8 * u, bw, 3.4 * u);
  ctx.fillStyle = '#0a0f16';
  ctx.fillRect(1.9 * u, 3.55 * u, 1.5 * u, 1.5 * u);
  write(ctx, 'Your business', 4 * u, 4.95 * u, { font: `700 ${1.1 * u}px ${TITLE}`, color: '#0a0f16' });
  ctx.fillStyle = '#1c49c8';
  box(ctx, bw - 8.4 * u, 3.35 * u, 6.8 * u, 2.2 * u, 0.3 * u);
  ctx.fill();
  write(ctx, 'Request a quote', bw - 5 * u, 4.72 * u, {
    font: `400 ${0.7 * u}px ${BODY}`,
    color: '#fff',
    align: 'center',
  });
  let right = bw - 9.4 * u;
  ['✆ 012 000 0000', 'About', 'Work', 'Process', 'Services'].forEach((item) => {
    ctx.font = `400 ${0.85 * u}px ${BODY}`;
    const width = ctx.measureText(item).width;
    write(ctx, item, right - width, 4.85 * u, { font: ctx.font, color: '#1a1f27' });
    right -= width + 1.5 * u;
  });
  // Page content.
  ctx.fillStyle = '#2f5bff';
  ctx.beginPath();
  ctx.arc(3.2 * u, 9.1 * u, 0.2 * u, 0, Math.PI * 2);
  ctx.fill();
  write(ctx, 'EST. 2009 · LOCAL TEAM', 4 * u, 9.4 * u, {
    font: `400 ${0.65 * u}px ${MONO}`,
    color: '#5d6674',
    spacing: 0.1 * u,
  });
  const head = { font: `700 ${4.5 * u}px ${TITLE}`, color: '#eef1f7', spacing: -0.03 * 4.5 * u };
  write(ctx, 'Work that', 3 * u, 14.4 * u, head);
  write(ctx, 'holds up', 3 * u, 18.9 * u, head);
  ctx.font = head.font;
  ctx.letterSpacing = `${head.spacing}px`;
  const holds = ctx.measureText('holds up').width;
  ctx.letterSpacing = '0px';
  write(ctx, '.', 3 * u + holds, 18.9 * u, { ...head, color: '#2f5bff' });
  ['Certified crews and clear pricing.', 'Built, fitted and checked on site', 'for homes and small factories.'].forEach(
    (line, i) => write(ctx, line, 3 * u, (22.3 + i * 1.7) * u, { font: `400 ${1.05 * u}px ${BODY}`, color: '#a4adbd' }),
  );
  ctx.fillStyle = '#1c49c8';
  box(ctx, 3 * u, 27.3 * u, 9.4 * u, 3 * u, 0.5 * u);
  ctx.fill();
  write(ctx, 'Request a quote →', 7.7 * u, 29.2 * u, {
    font: `400 ${1 * u}px ${BODY}`,
    color: '#fff',
    align: 'center',
  });
  write(ctx, '✆ 012 000 0000', 14 * u, 29.2 * u, { font: `400 ${1 * u}px ${BODY}`, color: '#d6dde3' });
  ['Certified crews', 'Written quotes', 'Local, on site'].forEach((line, i) => {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(3 * u, (32.4 + i * 1.5) * u, 0.6 * u, 0.6 * u);
    write(ctx, line.toUpperCase(), 4.2 * u, (33 + i * 1.5) * u, {
      font: `400 ${0.7 * u}px ${MONO}`,
      color: '#4b5563',
      spacing: 0.1 * u,
    });
  });
  photo(ctx, 30 * u, 8.6 * u, 9.6 * u, 17.4 * u);
  // The lower part of the page fades into the card.
  const fade = ctx.createLinearGradient(0, bh * 0.5, 0, bh);
  fade.addColorStop(0, 'rgba(7, 10, 16, 0)');
  fade.addColorStop(1, 'rgba(7, 10, 16, 0.78)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, bh * 0.5, bw, bh * 0.5);
  ctx.restore();
  box(ctx, 0, 0, bw, bh, 1.3 * u);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Light catching the lower edge.
  const edge = ctx.createLinearGradient(bw * 0.4, 0, bw, 0);
  edge.addColorStop(0, 'rgba(111, 214, 255, 0)');
  edge.addColorStop(1, 'rgba(111, 214, 255, 0.8)');
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bw * 0.4, bh + 0.4 * u);
  ctx.quadraticCurveTo(bw * 0.75, bh - 0.4 * u, bw * 1.02, bh - 2 * u);
  ctx.stroke();
  ctx.restore();

  phone(ctx, u, bx + bw - 7.2 * u, by + bh - 17.5 * u);
}

/** Panel 2: search and AI visibility. */
export function drawSearch(ctx) {
  const u = PANEL.width / 100;
  card(ctx, PANEL);
  const mid = PANEL.height * 0.43;
  label(ctx, u, mid, CYAN, 'POSITION ZERO', 'NAMED SOURCE IN AI ANSWERS');
  const [bx, by, bw] = [51 * u, PANEL.height * 0.16, 41 * u];
  connector(ctx, u, 'rgba(42, 229, 247, 0.7)', mid - 1.3 * u, 45 * u, bx - 1.2 * u);
  ctx.strokeStyle = 'rgba(42, 229, 247, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx - 0.4 * u, by + 4.4 * u);
  ctx.lineTo(bx - 1.2 * u, by + 4.4 * u);
  ctx.lineTo(bx - 1.2 * u, by + 22 * u);
  ctx.lineTo(bx - 0.4 * u, by + 22 * u);
  ctx.stroke();

  // Search field.
  box(ctx, bx + 3 * u, by, bw - 6 * u, 3.2 * u, 1.6 * u);
  ctx.fillStyle = '#0b0f16';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.stroke();
  ctx.strokeStyle = '#8a94a1';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(bx + 5.2 * u, by + 1.5 * u, 0.55 * u, 0, Math.PI * 2);
  ctx.moveTo(bx + 5.6 * u, by + 1.95 * u);
  ctx.lineTo(bx + 6.1 * u, by + 2.45 * u);
  ctx.stroke();
  write(ctx, 'emergency plumber near me', bx + 7.2 * u, by + 2.15 * u, {
    font: `400 ${1.25 * u}px ${BODY}`,
    color: '#d6dde3',
  });
  ctx.fillStyle = CYAN;
  ctx.fillRect(bx + 22.2 * u, by + 0.9 * u, 3, 1.5 * u);

  // AI answer.
  const ay = by + 4.6 * u;
  box(ctx, bx, ay, bw, 15.4 * u, 1.2 * u);
  ctx.fillStyle = '#080b11';
  ctx.fill();
  ctx.strokeStyle = 'rgba(42, 229, 247, 0.38)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(bx + 2.2 * u, ay + 2.1 * u, 0.4 * u, 0, Math.PI * 2);
  ctx.stroke();
  write(ctx, 'AI ANSWER', bx + 3.3 * u, ay + 2.45 * u, {
    font: `400 ${0.85 * u}px ${MONO}`,
    color: '#9fb3bf',
    spacing: 0.2 * u,
  });
  const bar = (x, y, w) => {
    box(ctx, x, y, w, 0.85 * u, 0.4 * u);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.fill();
  };
  bar(bx + 2.2 * u, ay + 4.3 * u, 24 * u);
  bar(bx + 2.2 * u, ay + 6.7 * u, 6 * u);
  box(ctx, bx + 9.6 * u, ay + 5.7 * u, 13 * u, 2.9 * u, 1.45 * u);
  ctx.fillStyle = 'rgba(42, 229, 247, 0.08)';
  ctx.fill();
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = CYAN;
  ctx.beginPath();
  ctx.arc(bx + 11.2 * u, ay + 7.15 * u, 0.32 * u, 0, Math.PI * 2);
  ctx.fill();
  write(ctx, 'YOUR BUSINESS', bx + 12.2 * u, ay + 7.5 * u, {
    font: `700 ${0.9 * u}px ${MONO}`,
    color: CYAN,
    spacing: 0.12 * u,
  });
  [14, 11.5, 14.5, 9].forEach((w, i) => bar(bx + 2.2 * u, ay + (9.6 + i * 1.5) * u, w * u * 1.4));
  // A smaller result on the right.
  box(ctx, bx + bw - 13 * u, ay + 4 * u, 11 * u, 4.4 * u, 0.9 * u);
  ctx.strokeStyle = 'rgba(42, 229, 247, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(bx + bw - 12 * u, ay + 5 * u, 2.4 * u, 2.4 * u);
  bar(bx + bw - 8.8 * u, ay + 5.3 * u, 5.6 * u);
  bar(bx + bw - 8.8 * u, ay + 6.8 * u, 3.4 * u);
  [0, 1].forEach((i) => {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(bx + bw - 12 * u, ay + (9.4 + i * 2.8) * u, 2.2 * u, 2.2 * u);
    bar(bx + bw - 8.8 * u, ay + (9.8 + i * 2.8) * u, 5 * u);
  });

  // Map results.
  const my = ay + 17.4 * u;
  ctx.save();
  box(ctx, bx, my, bw, 11 * u, 1.2 * u);
  ctx.fillStyle = '#080b11';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.stroke();
  box(ctx, bx, my, bw, 11 * u, 1.2 * u);
  ctx.clip();
  write(ctx, 'MAP RESULTS', bx + 3.3 * u, my + 2.4 * u, {
    font: `400 ${0.8 * u}px ${MONO}`,
    color: '#566370',
    spacing: 0.2 * u,
  });
  [0, 1, 2].forEach((i) => {
    ctx.fillStyle = i === 0 ? CYAN : 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.arc(bx + 2.4 * u, my + (4.7 + i * 2.4) * u, 0.32 * u, 0, Math.PI * 2);
    ctx.fill();
    bar(bx + 3.6 * u, my + (4.3 + i * 2.4) * u, (i === 0 ? 9 : 7.5) * u);
  });
  ctx.fillStyle = CYAN;
  box(ctx, bx + 23.5 * u, my + 3.3 * u, 8.5 * u, 2.3 * u, 0.3 * u);
  ctx.fill();
  write(ctx, 'YOUR BUSINESS', bx + 27.75 * u, my + 4.85 * u, {
    font: `700 ${0.8 * u}px ${MONO}`,
    color: '#04121a',
    spacing: 0.08 * u,
    align: 'center',
  });
  [
    [27.75, 8.2, CYAN],
    [22.5, 9.2, 'rgba(255,255,255,0.18)'],
    [33.5, 9.6, 'rgba(255,255,255,0.18)'],
  ].forEach(([x, y, color]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(bx + x * u, my + y * u, (color === CYAN ? 0.8 : 0.5) * u, 0, Math.PI * 2);
    ctx.fill();
  });
  const fade = ctx.createLinearGradient(0, my + 3 * u, 0, my + 11 * u);
  fade.addColorStop(0, 'rgba(8, 11, 17, 0)');
  fade.addColorStop(1, 'rgba(8, 11, 17, 0.85)');
  ctx.fillStyle = fade;
  ctx.fillRect(bx, my, bw, 11 * u);
  ctx.restore();
}

/** Panel 3: a preview of the next subject, Cognexa. */
export function drawCognexa(ctx) {
  // The Cognexa home page, as seen on the third panel before it fills the screen.
  const { width: W, height: H } = PANEL;
  const u = W / 100;
  const BLUE = '#2f3bff';
  ctx.fillStyle = '#020306';
  ctx.fillRect(0, 0, W, H);

  // Particle sphere behind the hero: denser toward its rim, a few blue grains.
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const [cx, cy, r] = [W * 0.5, H * 0.5, H * 0.32];
  for (let i = 0; i < 3200; i++) {
    const a = rand() * Math.PI * 2;
    const d = r * Math.sqrt(1 - rand() ** 3);
    const blue = rand() < 0.35;
    ctx.fillStyle = blue ? `rgba(70, 90, 255, ${0.1 + rand() * 0.3})` : `rgba(200, 210, 230, ${0.04 + rand() * 0.16})`;
    const size = 1 + rand() * 2.2;
    ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.95, size, size);
  }
  const shade = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 0.75);
  shade.addColorStop(0, 'rgba(2, 3, 6, 0.85)');
  shade.addColorStop(1, 'rgba(2, 3, 6, 0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);

  // Header
  write(ctx, 'Cognexa', 1 * u, 3.2 * u, { font: `700 ${1.15 * u}px ${TITLE}`, color: '#e8eaf0' });
  ['Services', 'Process', 'Work', 'Pricing', 'Insights', 'Contact'].forEach((item, i) =>
    write(ctx, item, 74.5 * u + i * 3 * u, 2.95 * u, { font: `400 ${0.62 * u}px ${BODY}`, color: '#8a90a0' }),
  );
  box(ctx, 93 * u, 1.9 * u, 6.2 * u, 1.7 * u, 0.25 * u);
  ctx.fillStyle = BLUE;
  ctx.fill();
  write(ctx, 'Start your build', 96.1 * u, 2.95 * u, {
    font: `600 ${0.6 * u}px ${BODY}`,
    color: '#0a0c18',
    align: 'center',
  });

  // Hero
  write(ctx, 'AI BUSINESS SOLUTIONS', 50 * u, H * 0.315, {
    font: `500 ${0.62 * u}px ${MONO}`,
    color: '#3f4cff',
    spacing: 0.12 * u,
    align: 'center',
  });
  const big = `600 ${3.4 * u}px ${TITLE}`;
  write(ctx, 'AI business', 50 * u, H * 0.39, { font: big, color: '#e8eaf0', align: 'center' });
  ctx.font = big;
  const [left, right] = ['automation for ', 'South'];
  const total = ctx.measureText(left + right).width;
  const x0 = 50 * u - total / 2;
  write(ctx, left, x0, H * 0.455, { font: big, color: '#e8eaf0' });
  write(ctx, right, x0 + ctx.measureText(left).width, H * 0.455, { font: big, color: '#3a46ff' });
  write(ctx, 'African companies', 50 * u, H * 0.52, { font: big, color: '#3a46ff', align: 'center' });
  [
    'Your business, on autopilot. Cognexa builds AI receptionists, WhatsApp',
    'chatbots and automated workflows — quoting, invoicing, bookings,',
    'inbox triage and custom CRMs — that answer, sell and follow up around',
    'the clock.',
  ].forEach((line, i) =>
    write(ctx, line, 50 * u, H * 0.575 + i * 1.45 * u, {
      font: `400 ${0.9 * u}px ${BODY}`,
      color: '#7d8394',
      align: 'center',
    }),
  );
  box(ctx, 42 * u, H * 0.625 + 1.2 * u, 6.9 * u, 2 * u, 0.3 * u);
  ctx.fillStyle = BLUE;
  ctx.fill();
  write(ctx, 'Start your build', 45.45 * u, H * 0.625 + 2.5 * u, {
    font: `600 ${0.72 * u}px ${BODY}`,
    color: '#0a0c18',
    align: 'center',
  });
  write(ctx, 'See the line in motion', 53.6 * u, H * 0.625 + 2.5 * u, {
    font: `500 ${0.72 * u}px ${BODY}`,
    color: '#9aa0ae',
    align: 'center',
  });
  write(ctx, 'Free scoping · Month-to-month · Reply within one business day', 43 * u, H * 0.625 + 4.6 * u, {
    font: `400 ${0.55 * u}px ${BODY}`,
    color: '#5a6070',
    align: 'center',
  });
  write(ctx, 'SCROLL', 50 * u, H * 0.955, {
    font: `400 ${0.5 * u}px ${MONO}`,
    color: '#5a6070',
    spacing: 0.15 * u,
    align: 'center',
  });
}
