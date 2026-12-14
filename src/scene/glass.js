import * as THREE from 'three';

// Our own glass: instead of physically based transmission, it samples a picture of the
// scene behind it and decides how to bend, scatter and colour that picture.
const vertexShader = /* glsl */ `
  varying vec3 vObject;
  varying vec3 vObjectNormal;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vObject = position;
    vObjectNormal = normal;
    vNormal = normalize(normalMatrix * normal);

    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vView = -viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uScene;
  uniform sampler2D uText; // only the text behind the glass
  uniform vec2 uResolution;
  uniform vec3 uTint;
  uniform float uTime;
  uniform float uHero;    // 1 at the top of the page: calm, clear glass
  uniform float uRainbow;
  uniform float uTilt;    // 0 facing the viewer, 1 pushed well over by the mouse
  uniform float uBody;    // how strongly the body takes the accent colour
  uniform float uDim;
  uniform float uWorks;
  uniform float uStreak;  // 1 in the scrolled intro: dark glass crossed by sharp reflections

  varying vec3 vObject;
  varying vec3 vObjectNormal;
  varying vec3 vNormal;
  varying vec3 vView;

  const float CELL = 0.73; // size of one moulded cell: nine across the X

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  vec3 spectrum(float t) {
    return 0.5 + 0.5 * cos(6.2831 * (t + vec3(0.0, 0.33, 0.67)));
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vView);
    float facing = clamp(abs(dot(N, V)), 0.0, 1.0);

    float front = step(0.95, abs(vObjectNormal.z));
    float side = step(abs(vObjectNormal.z), 0.3);
    float bevel = 1.0 - front - side;

    // Moulded cells. Each one is a small lens with the same relief, so the picture
    // jumps at the borders without any line being drawn there.
    vec2 p = mix(vObject.xy, vec2(vObject.z + vObject.x * 0.3, vObject.y), side);
    vec2 f = fract(p / CELL);
    vec2 lens = f - 0.5;
    vec2 hump = vec2(
      sin(f.y * 6.2831) * 0.55 + sin((f.x + f.y) * 6.2831) * 0.45,
      sin(f.x * 6.2831 + sin(f.y * 3.1416) * 1.5)
    );

    float aspect = uResolution.x / uResolution.y;
    // On narrow screens everything is smaller, so the distortion shrinks with it.
    float narrow = clamp(aspect / 1.7, 0.4, 1.0);
    vec2 toUv = vec2(narrow / aspect, narrow);
    vec2 screen = gl_FragCoord.xy / uResolution;

    // The distortion breathes: almost still at times, then licking out in curves.
    float pulse = smoothstep(-0.5, 0.9, sin(uTime * 0.8) + 0.35 * sin(uTime * 2.1));

    // How much text lies around this pixel. The distortion is confined to it, so empty
    // glass stays still and clean.
    float text = smoothstep(0.002, 0.012, texture2D(uText, screen).g);
    for (int i = 0; i < 8; i++) {
      float turn = float(i) * 0.785;
      vec2 around = screen + vec2(cos(turn), sin(turn)) * toUv * (i % 2 == 0 ? 0.045 : 0.02);
      text += smoothstep(0.002, 0.012, texture2D(uText, around).g);
    }
    text = max(smoothstep(0.0, 3.0, text), uStreak); // the intro section is textured all over
    pulse *= text;
    float calm = mix(0.15, 1.0, text);

    // Sand-like scatter, one value per device pixel, stepping a few times a second.
    vec2 pixel = gl_FragCoord.xy / uResolution.y * 825.0;
    float tick = mod(floor(uTime * 14.0), 61.0); // kept small for the hash
    vec2 dot1 = floor(gl_FragCoord.xy);
    vec2 grain = vec2(hash(dot1 + tick), hash(dot1 + tick + 17.0)) - 0.5;

    // Fine vertical fluting
    float flute = sin(f.x * 6.2831 * 7.0);

    // Small commas pressed into the glass: a staggered grid, every other column mirrored.
    vec2 tile = p / vec2(CELL / 4.0, CELL / 2.4);
    float column = floor(tile.x);
    float flip = mod(column, 2.0) * 2.0 - 1.0;
    vec2 c = fract(vec2(tile.x, tile.y + column * 0.5)) - 0.5;
    float off = c.x * flip - 0.24 * sin(c.y * 3.6) + 0.06;
    float thick = 0.2 * smoothstep(-0.45, 0.35, c.y); // thin tail, round head
    float tip = 1.0 - smoothstep(0.3, 0.46, abs(c.y));
    float comma = (1.0 - smoothstep(thick * 0.5, thick + 0.02, abs(off))) * tip;
    float edge = (1.0 - smoothstep(0.0, 0.09, abs(abs(off) - thick))) * tip;

    vec2 bend = lens * (0.008 + 0.012 * pulse) + hump * (0.001 + 0.002 * pulse) * text
              + vec2(off * flip, -c.y * 0.4) * comma * 0.014 * calm
              + grain * 0.0006 * text + vec2(flute * 0.0016 * calm, 0.0)
              + N.xy * (0.012 + (1.0 - front) * 0.07);
    bend += N.xy * uTilt * 0.07; // pushed over, it drags the background much further
    // Intro section: wavy strands pull the picture hard, so it breaks into fine texture.
    float strand = sin(p.x * 27.0 + sin(p.y * 11.0 + p.x * 4.0) * 3.2 + noise(p * 5.0) * 4.0);
    bend += (vec2(strand * 0.0075, 0.0) + lens * 0.026 + hump * 0.008) * uStreak;
    bend *= toUv;

    // Dispersion: red, green and blue bend by slightly different amounts.
    vec2 split = N.xy * ((1.0 - facing) * 0.018 + bevel * 0.014);
    split.x += 0.001 * front * narrow;
    split *= 1.0 - side * 0.75; // the thick sides stay calm while the X turns
    split *= 1.0 + uTilt * 3.0; // pushed over, the colours separate much further
    split *= mix(0.12, 1.0, max(text, uTilt));
    split += vec2(0.0065, 0.0022) * toUv * uStreak; // wide colour separation there too

    vec3 behind = vec3(
      texture2D(uScene, screen + bend + split).r,
      texture2D(uScene, screen + bend).g,
      texture2D(uScene, screen + bend - split).b
    );
    // Anything very bright here is a bent copy of the wordmark (handled below): drop it.
    behind = mix(behind, vec3(0.012), smoothstep(0.3, 0.55, behind));
    // The wordmark. Strokes stay where they are; what changes is their edge.
    // Small letters on narrow screens need less of all this, or the outline gets eaten away.
    float size = mix(0.25, 1.0, smoothstep(0.4, 1.0, narrow));

    // Fine pointed tufts: each narrow column (or row) of the edge is pulled a different amount.
    vec2 tuft = vec2(
      noise(vec2(p.y * 24.0, uTime * 1.4)) - 0.5,
      noise(vec2(p.x * 24.0, uTime * 1.4 + 9.0)) - 0.5
    ) * (0.004 + 0.011 * pulse);
    float core = texture2D(uScene, screen + (tuft * 0.45 + grain * 0.002) * toUv * size).g;
    core = smoothstep(0.6, 0.9, core);

    // Feathers: pointed strands that bend as they leave the stroke. Each direction is pulled
    // by noise running along the edge, and a wave across it makes the strand curl.
    vec2 q = p + vec2(0.0, uTime * 0.03);
    vec2 curl = vec2(
      noise(vec2(q.y * 18.0 + sin(q.x * 8.0 + q.y * 3.0) * 2.2, uTime * 0.7)),
      noise(vec2(q.x * 18.0 + sin(q.y * 8.0 - q.x * 3.0) * 2.2, uTime * 0.7 + 5.0))
    ) - 0.5;
    curl *= abs(curl) * (0.075 + 0.04 * pulse); // squared: a few long strands, many short
    float feather = texture2D(uScene, screen + (curl + grain * 0.007) * toUv * size).g;
    feather = smoothstep(0.6, 0.9, feather);

    // A wide halo of sand: random offsets turn the hard edge into a soft, grainy falloff.
    vec2 scatter = grain * abs(grain.yx) * (0.016 + 0.02 * pulse);
    float sand = smoothstep(0.6, 0.9, texture2D(uScene, screen + (scatter + tuft) * toUv * size).g);
    float bright = max(max(core, feather), sand * 0.4);

    // Soft light close to the letters (glow) and a wider, softer shade around it (near).
    float glow = 0.0;
    float near = 0.0;
    for (int i = 0; i < 6; i++) {
      float turn = float(i) * 1.047 + grain.x * 6.2831;
      vec2 way = vec2(cos(turn), sin(turn)) * toUv * size;
      glow += smoothstep(0.6, 0.9, texture2D(uScene, screen + way * (0.004 + 0.022 * (grain.y + 0.5))).g);
      near += smoothstep(0.6, 0.9, texture2D(uScene, screen + way * (0.02 + 0.045 * (grain.y + 0.5)) + curl.yx * toUv).g);
    }
    glow /= 6.0;
    near = smoothstep(0.0, 2.4, near);

    // Mostly clear: it shows what is behind, a little amplified and tinted.
    vec3 body = behind * mix(vec3(1.0), uTint * 2.5 + 0.35, uBody) * mix(1.9, 1.5, uHero);
    // At the top it is clear, hard glass, not frosted: blacks stay black and the shapes
    // behind come through sharp and amplified.
    float saturation = max(uTint.r, max(uTint.g, uTint.b)) - min(uTint.r, min(uTint.g, uTint.b));
    // A trace of the accent colour only: any more and the pane looks frosted.
    vec3 clear = max(behind - 0.01, 0.0) * 8.5 + uTint * saturation * 0.022;
    body = mix(body, clear, uHero);
    body += uTint * uBody * (0.015 + 0.05 * smoothstep(-3.0, 3.0, p.y));
    body *= 1.0 + 0.09 * flute;
    // Horizontal ribbing in an upright patch in the middle of each cell
    float patchMask = (1.0 - smoothstep(0.08, 0.2, abs(lens.x + hump.x * 0.05)))
                    * (1.0 - smoothstep(0.25, 0.45, abs(lens.y)));
    body *= 1.0 - patchMask * 0.6 * calm * step(0.5, fract(pixel.y / 5.0));
    body += vec3(0.004) * patchMask * calm * step(0.5, fract(pixel.y / 5.0));
    body += vec3(0.0018) * pow(abs(hump.y), 3.0) * front + vec3(0.0006);
    // The commas catch a little light along their outline, even over black.
    body *= 1.0 + comma * 0.35 - edge * 0.45;
    body += mix(uTint, vec3(1.0), 0.6) * edge * smoothstep(0.1, -0.3, off) * 0.028;
    // Dark soft shade around the letters, then their own light on top of it.
    body *= 1.0 + uTilt * 2.2;
    body *= 1.0 - near * (0.72 + 0.24 * pulse) * (1.0 - uTilt);
    body += mix(uTint, vec3(1.0), 0.75) * glow * glow * 0.24;
    vec3 color = mix(body, vec3(1.0), bright);

    // Polished, not milky: when pushed over, darks go deeper and lights stay bright.
    color = mix(color, color * color * (1.6 - 0.6 * min(color, 1.0)), uTilt * 0.8);

    // Pushed over, the letters blaze: three copies, one per colour, slide apart up and down,
    // which leaves a yellow fringe above each stroke and a blue one below it.
    if (uTilt > 0.0) {
      vec2 spread = vec2(N.x * 0.012, 0.012 + 0.03 * abs(N.y) + grain.y * 0.002) * toUv * size * uTilt;
      vec2 wave = vec2(curl.x * 0.4, 0.0) * toUv;
      vec3 blaze = vec3(0.0);
      for (int i = 0; i < 3; i++) {
        float reach = 0.5 + float(i) * 0.5;
        blaze.r += smoothstep(0.5, 0.9, texture2D(uScene, screen + wave - spread * reach * 1.5).g);
        blaze.g += smoothstep(0.5, 0.9, texture2D(uScene, screen + wave - spread * reach * 0.6).g);
        blaze.b += smoothstep(0.5, 0.9, texture2D(uScene, screen + wave + spread * reach * 1.5).g);
      }
      color = max(color, blaze / 2.2 * uTilt);
    }

    // Reflections of imaginary studio lights, only once the faces turn.
    vec3 R = reflect(-V, N);
    float turned = smoothstep(0.015, 0.3, 1.0 - facing);
    float strips = smoothstep(0.55, 0.98, sin(R.x * 6.0 + R.y * 2.5 + hump.x * 0.15 + uTime * 0.25));
    float soft = pow(max(dot(R, normalize(vec3(-0.5, 0.7, 0.5))), 0.0), 8.0);
    float lit = max(1.0 - uHero, uTilt);
    color *= 1.0 - turned * (1.0 - strips) * 0.45 * (1.0 - uHero);
    color += (strips * strips * 0.3 + soft * 0.3) * turned * lit;

    // Broad spectral washes sliding over the turning faces
    float phase = R.x * 0.85 + R.y * 0.4 + p.y * 0.06 + hump.x * 0.04;
    // Only in patches, so most of the glass stays dark.
    float wash = smoothstep(0.55, 1.0, sin(phase * 4.2 + uTime * 0.3));
    wash *= smoothstep(0.35, 0.75, noise(p * 0.55 + R.xy * 1.5));
    color += spectrum(phase * 1.5) * wash * turned * (uRainbow * calm + uTilt * 0.7);

    // Pushed over by the mouse: broad beams of light with coloured fringes cross the glass.
    float beamPhase = p.x * 2.3 + p.y * 0.9 + R.x * 4.0 + R.y * 6.0;
    vec3 beam = vec3(
      smoothstep(0.4, 1.0, sin(beamPhase + 0.35)),
      smoothstep(0.4, 1.0, sin(beamPhase)),
      smoothstep(0.4, 1.0, sin(beamPhase - 0.35))
    );
    float where = smoothstep(0.15, 0.6, noise(p * 0.6 + R.xy * 2.0));
    color += beam * where * uTilt * 1.3;

    // Intro section: dark glass. Only what is really bright behind comes through, split into
    // colours, with the moulded strands and fine horizontal lines over everything.
    vec3 seen = behind * 7.0;
    vec3 dark = seen * seen * 1.7 + seen * 0.25;
    // A few broken patches of reflected light, drifting
    float patchPhase = (p.x - p.y * 0.9) * 1.5 + R.x * 3.5 + R.y * 2.0 + uTime * 0.3 + noise(p * 1.3) * 1.8;
    vec3 shine = vec3(
      smoothstep(0.5, 1.0, sin(patchPhase + 0.25)),
      smoothstep(0.5, 1.0, sin(patchPhase)),
      smoothstep(0.5, 1.0, sin(patchPhase - 0.25))
    );
    dark += mix(vec3(shine.g), shine, 0.6) * 0.24 * smoothstep(0.45, 0.8, noise(p * 0.7 + vec2(uTime * 0.1, 4.0)));
    dark *= 0.75 + 0.36 * strand * strand + comma * 0.28 - edge * 0.25;
    dark *= 1.0 - 0.2 * step(0.7, fract(pixel.y / 12.0));
    dark = mix(vec3(dot(dark, vec3(0.3, 0.5, 0.2))), dark, 0.6) * 0.75; // muted, deep blacks
    dark += vec3(0.0028) * (edge + step(0.9, strand));
    color = mix(color, dark, uStreak * 0.92);

    // Edges: a thin lit rim with a few coloured sparks
    float spark = pow(max(sin(p.x * 1.3 + p.y * 1.9 + uTime * 0.35), 0.0), 18.0);
    vec3 rim = vec3(0.03) + uTint * 0.08 + spectrum(p.x * 0.35 + p.y * 0.2) * spark * 0.65;
    // Behind the carousel: dark hammered glass soaked in the project's colour. The relief is
    // what shows: mottling, the pressed commas, and small glints along their outlines.
    float mottle = noise(p * 8.0 + hump * 1.5);
    float catchLight = smoothstep(0.3, 0.8, noise(p * 2.6 + R.xy * 3.0 + 7.0));
    float drop = smoothstep(0.62, 0.9, noise(p * vec2(24.0, 11.0) + R.xy * 4.0));
    vec3 gem = (uTint * 0.022 + 0.0025 + min(behind * 1.2, vec3(0.03))) * (0.6 + 0.8 * mottle);
    gem *= 1.0 + comma * 0.4 - edge * 0.3;
    // Each moulded cell is lit from one side, which is what reads as pressed glass.
    gem *= 1.0 + 0.45 * hump.x * (0.5 - abs(lens.y));
    gem += mix(uTint, vec3(0.75, 0.85, 0.9), 0.65) * (edge * catchLight * catchLight * 0.045 + drop * catchLight * 0.05);
    gem += vec3(0.004) * smoothstep(0.43, 0.5, max(abs(lens.x), abs(lens.y))); // cell borders
    gem += (strips * 0.015 + soft * 0.02) * turned; // faces turning past the studio lights
    color = mix(color, gem, uWorks);
    color += rim * bevel;

    gl_FragColor = vec4(color * uDim, 1.0);
    #include <colorspace_fragment>
  }
`;

export function createGlassMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uScene: { value: null },
      uText: { value: null },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTint: { value: new THREE.Color() },
      uTime: { value: 0 },
      uHero: { value: 1 },
      uRainbow: { value: 0 },
      uTilt: { value: 0 },
      uBody: { value: 0.4 },
      uDim: { value: 1 },
      uWorks: { value: 0 },
      uStreak: { value: 0 },
    },
  });
}
