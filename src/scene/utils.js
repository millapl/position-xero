export const clamp01 = (v) => Math.min(1, Math.max(0, v));

/** Smoothstep of v between the edges a and b: 0 before a, 1 after b. */
export function ramp(v, a, b) {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export const CAMERA_Z = 13; // where the camera stands for every section except Services
export const CAMERA_FOV = 35;
