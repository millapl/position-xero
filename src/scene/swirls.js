import * as THREE from 'three';

// Large diagonal bands of light on the inside of the drum, computed per pixel so they can
// keep sliding and reshaping without any texture. A dot matrix breaks them up.
const vertexShader = /* glsl */ `
  varying vec3 vPosition;

  void main() {
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uStrength;
  varying vec3 vPosition;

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

  void main() {
    // Unrolled cylinder, in world units
    vec2 p = vec2(atan(vPosition.x, vPosition.z) * length(vPosition.xz), vPosition.y);

    // Wide parallel bands running diagonally, bending slowly as they slide.
    vec2 axis = normalize(vec2(1.0, 0.85));
    float bend = sin(dot(p, vec2(-axis.y, axis.x)) * 0.22 + uTime * 0.25) * 1.3
               + noise(p * 0.12 + uTime * 0.04) * 2.0;
    float wave = sin((dot(p, axis) + bend) * 6.2831 / 3.4 + uTime * 0.5);
    float band = smoothstep(-0.12, 0.3, wave);
    float patches = smoothstep(0.2, 0.5, noise(p * 0.11 + 3.0 + uTime * 0.05));

    vec2 cell = fract(p * 9.0);
    float dots = 0.45 + 0.55 * step(0.28, cell.x) * step(0.28, cell.y);

    float fade = 1.0 - smoothstep(5.0, 11.0, abs(vPosition.y));
    gl_FragColor = vec4(uColor * band * patches * dots * fade * uStrength, 1.0);
    #include <colorspace_fragment>
  }
`;

export function createSwirls(geometry) {
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color() },
      uTime: { value: 0 },
      uStrength: { value: 0 },
    },
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 1;
  return mesh;
}
