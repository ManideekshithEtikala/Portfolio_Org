export const spaceVertex = `
varying vec2 vUv;
varying vec3 vPosition;

void main() {
  vUv = uv;
  vPosition = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const spaceFragment = `
// ============================================================
//  Deep Space Fragment Shader - Enterprise Cinematic Edition
//  Uniforms: uTime, uMouse, uResolution
// ============================================================

uniform float uTime;
uniform vec2  uMouse;
uniform vec2  uResolution;

varying vec2 vUv;
varying vec3 vPosition;

// ── Palette ──
const vec3 COL_BG        = vec3(0.002, 0.002, 0.012); // Deep rich space black
const vec3 COL_STAR_BLUE = vec3(0.2, 0.55, 1.0);
const vec3 COL_STAR_WHT  = vec3(0.95, 0.96, 1.0);
const vec3 COL_NEBULA_A  = vec3(0.02, 0.35, 0.45); // Sleek cyber teal gas
const vec3 COL_NEBULA_B  = vec3(0.03, 0.08, 0.28); // Deep space blue
const vec3 COL_NEBULA_C  = vec3(0.38, 0.08, 0.42); // Cosmic magenta/purple

float rand(vec2 co) {
  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = rand(i);
  float b = rand(i + vec2(1.0, 0.0));
  float c = rand(i + vec2(0.0, 1.0));
  float d = rand(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp   = 0.55;
  float freq  = 1.0;
  for (int i = 0; i < 5; i++) {
    value += amp * noise(p * freq);
    freq  *= 2.15;
    amp   *= 0.45;
  }
  return value;
}

float starLayer(vec2 uv, float scale, float threshold, float twinFreq) {
  vec2  cell = floor(uv * scale);
  vec2  local = fract(uv * scale) - 0.5;

  float r1 = rand(cell);
  float r2 = rand(cell + vec2(4.3, 9.1));
  float r3 = rand(cell + vec2(1.1, 7.3));

  if (r1 < threshold) return 0.0;

  vec2 offset = (vec2(r2, r3) - 0.5) * 0.7;
  float dist = length(local - offset);
  
  // Star size
  float radius = mix(0.015, 0.045, rand(cell + vec2(5.7, 2.3)));
  
  // Glowing stars (soft exponential decay)
  float star = exp(-dist / radius) * 0.65;
  
  // Twinkle
  float phase  = rand(cell + vec2(0.8, 0.2)) * 6.2831;
  float twinkle = 0.5 + 0.5 * sin(uTime * twinFreq + phase);

  return star * twinkle;
}

float shootingStar(vec2 uv, float t) {
  float period  = 8.0;
  float localT  = mod(t, period);
  float lifespan = 1.0;

  if (localT > lifespan) return 0.0;

  float progress = localT / lifespan;

  float period_id = floor(t / period);
  float sx = rand(vec2(period_id, 0.3)) * 0.7;
  float sy = rand(vec2(period_id, 0.6)) * 0.5 + 0.3; // upper section

  vec2 dir = normalize(vec2(1.0, -0.3));
  float len = 0.4;

  vec2 tail = vec2(sx, sy);
  vec2 head = tail + dir * len * progress;

  vec2 pa = uv - tail;
  vec2 ba = head - tail;
  float h  = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float d  = length(pa - ba * h);

  float streak = smoothstep(0.003, 0.0005, d);
  float fade = (1.0 - h) * (1.0 - progress);

  return streak * fade * 0.8;
}

void main() {
  vec2 uv = vUv;

  float aspect = uResolution.x / uResolution.y;
  vec2 uvAspect = vec2(uv.x * aspect, uv.y);

  // Smooth mouse parallax
  vec2 parallax = uMouse * vec2(0.015, 0.009);

  // 1. Core deep space background color
  vec3 color = COL_BG;

  // 2. High-end multi-layer Nebula Clouds
  // Layer 1 - Large cyan dust clouds
  vec2 nebUV1 = uvAspect * 0.95 + parallax * 0.4 + vec2(uTime * 0.003, 0.1);
  float neb1  = fbm(nebUV1 + 0.35 * fbm(nebUV1 + vec2(uTime * 0.001, -uTime * 0.002)));
  neb1 = smoothstep(0.35, 0.75, neb1) * 0.25;

  // Layer 2 - Dark deep space blue gas
  vec2 nebUV2 = uvAspect * 1.5 - parallax * 0.3 + vec2(0.2, uTime * 0.004);
  float neb2  = fbm(nebUV2 + 0.3 * fbm(nebUV2 - vec2(0.0, uTime * 0.001)));
  neb2 = smoothstep(0.4, 0.7, neb2) * 0.20;

  // Layer 3 - Cosmic magenta gas wisps
  vec2 nebUV3 = uvAspect * 1.8 + parallax * 0.2 + vec2(-uTime * 0.002, 0.5);
  float neb3  = fbm(nebUV3 + 0.25 * fbm(nebUV3 + vec2(uTime * 0.002, uTime * 0.001)));
  neb3 = smoothstep(0.45, 0.78, neb3) * 0.16;

  // Mix nebula colors
  vec3 nebulaColor = COL_NEBULA_A * neb1;
  nebulaColor = mix(nebulaColor, COL_NEBULA_B, neb2 * 0.6);
  nebulaColor += COL_NEBULA_C * neb3;

  color += nebulaColor;

  // 3. Glowing Stars (Multi-Layered)
  float stars = 0.0;
  stars += starLayer(uvAspect + parallax * 0.08, 4.0,  0.88, 0.7);
  stars += starLayer(uvAspect - parallax * 0.15, 8.0,  0.91, 1.2);
  stars += starLayer(uvAspect + parallax * 0.22, 14.0, 0.94, 1.8);

  color += vec3(stars) * mix(COL_STAR_BLUE, COL_STAR_WHT, stars);

  // 4. Shooting Stars
  float streak = shootingStar(uvAspect + parallax * 0.04, uTime);
  color += vec3(streak) * COL_STAR_WHT * 0.8;

  // 5. Cinematic Vignette
  float dist = length(uv - 0.5);
  color *= smoothstep(0.92, 0.25, dist);

  gl_FragColor = vec4(color, 1.0);
}
`;
