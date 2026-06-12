// ============================================================
//  Deep Space Fragment Shader
//  Uniforms: uTime, uMouse, uResolution
// ============================================================

uniform float uTime;
uniform vec2  uMouse;
uniform vec2  uResolution;

varying vec2 vUv;
varying vec3 vPosition;

// ── Palette ──────────────────────────────────────────────────
const vec3 COL_BG        = vec3(0.000, 0.000, 0.031); // #000008
const vec3 COL_STAR_BLUE = vec3(0.231, 0.510, 0.965); // #3B82F6
const vec3 COL_STAR_WHT  = vec3(0.900, 0.920, 1.000);
const vec3 COL_NEBULA_A  = vec3(0.388, 0.396, 0.945); // #6366F1
const vec3 COL_NEBULA_B  = vec3(0.129, 0.220, 0.780); // deep blue
const vec3 COL_NEBULA_C  = vec3(0.580, 0.200, 0.820); // violet

// ── Hash / Noise ─────────────────────────────────────────────
float rand(vec2 co) {
  return fract(sin(dot(co, vec2(127.1, 311.7))) * 43758.5453123);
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
  float amp   = 0.5;
  float freq  = 1.0;
  for (int i = 0; i < 6; i++) {
    value += amp * noise(p * freq);
    freq  *= 2.013;
    amp   *= 0.49;
  }
  return value;
}

// ── Star Layer ────────────────────────────────────────────────
// Returns brightness [0,1] for a star grid at given scale/threshold.
// twinFreq controls per-star twinkle speed.
float starLayer(vec2 uv, float scale, float threshold, float twinFreq) {
  vec2  cell = floor(uv * scale);
  vec2  local = fract(uv * scale) - 0.5;

  // random seed per cell
  float r1 = rand(cell);
  float r2 = rand(cell + vec2(7.3, 2.9));
  float r3 = rand(cell + vec2(1.7, 8.5));

  // Only draw a star in cells above threshold
  if (r1 < threshold) return 0.0;

  // Offset star from cell center
  vec2 offset = (vec2(r2, r3) - 0.5) * 0.6;
  float dist = length(local - offset);

  // Star radius varies per cell
  float radius = mix(0.02, 0.06, rand(cell + vec2(3.3, 5.1)));

  // Soft disc
  float star = smoothstep(radius, 0.0, dist);

  // Twinkle
  float phase  = rand(cell + vec2(0.3, 0.7)) * 6.2832;
  float twinkle = 0.6 + 0.4 * sin(uTime * twinFreq + phase);

  return star * twinkle;
}

// ── Shooting Star ─────────────────────────────────────────────
// Returns a line streak contribution
float shootingStar(vec2 uv, float t) {
  // cycling period: every 10 s emit a streak
  float period  = 10.0;
  float localT  = mod(t, period);
  float lifespan = 1.2; // seconds visible

  if (localT > lifespan) return 0.0;

  float progress = localT / lifespan; // 0 → 1

  // Seed based on which period we're in
  float period_id = floor(t / period);
  float sx = rand(vec2(period_id, 0.1));
  float sy = rand(vec2(period_id, 0.9)) * 0.6 + 0.1; // upper 60 %

  // Direction: diagonal down-right
  vec2 dir = normalize(vec2(1.0, -0.4));
  float len = 0.35;

  vec2 tail = vec2(sx, sy);
  vec2 head = tail + dir * len * progress;

  // Signed distance to line segment
  vec2 pa = uv - tail;
  vec2 ba = head - tail;
  float h  = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float d  = length(pa - ba * h);

  float streak = smoothstep(0.004, 0.001, d);
  // Fade by head position (bright at head, dim at tail)
  float fade = (1.0 - h) * (1.0 - progress * progress);

  return streak * fade * 0.95;
}

// ── Main ──────────────────────────────────────────────────────
void main() {
  vec2 uv = vUv;

  // Aspect-correct UV
  float aspect = uResolution.x / uResolution.y;
  vec2 uvAspect = vec2(uv.x * aspect, uv.y);

  // Mouse parallax offset (subtle)
  vec2 parallax = uMouse * vec2(0.018, 0.012);

  // ── Background ──
  vec3 color = COL_BG;

  // ── Nebula ──
  // Layer 1 – large diffuse cloud
  vec2 nebUV1 = uvAspect * 1.4 + parallax * 0.6 + vec2(0.12, 0.35);
  float neb1  = fbm(nebUV1 + 0.3 * fbm(nebUV1 + uTime * 0.008));
  neb1 = smoothstep(0.40, 0.72, neb1) * 0.22;

  // Layer 2 – tighter violet wisps
  vec2 nebUV2 = uvAspect * 2.1 - parallax * 0.4 + vec2(0.65, 0.78);
  float neb2  = fbm(nebUV2 + 0.4 * fbm(nebUV2 - uTime * 0.005));
  neb2 = smoothstep(0.45, 0.75, neb2) * 0.15;

  // Layer 3 – blue accent
  vec2 nebUV3 = uvAspect * 1.8 + parallax * 0.3 + vec2(0.30, 0.60);
  float neb3  = fbm(nebUV3 + 0.25 * fbm(nebUV3 + uTime * 0.006));
  neb3 = smoothstep(0.50, 0.78, neb3) * 0.12;

  vec3 nebulaColor  = mix(COL_NEBULA_A, COL_NEBULA_C, neb1) * neb1;
       nebulaColor += COL_NEBULA_C * neb2;
       nebulaColor += COL_NEBULA_B * neb3;

  color += nebulaColor;

  // ── Stars – small (dense layer) ──
  vec2 uvS1 = uvAspect + parallax * 1.0;
  float s1  = starLayer(uvS1, 60.0, 0.965, 2.1);
  color += COL_STAR_WHT * s1 * 0.85;

  // ── Stars – medium ──
  vec2 uvS2 = uvAspect + parallax * 0.8;
  float s2  = starLayer(uvS2, 30.0, 0.940, 1.4);
  vec3 starMedColor = mix(COL_STAR_WHT, COL_STAR_BLUE, rand(floor(uvS2 * 30.0) + 0.5));
  color += starMedColor * s2 * 1.1;

  // ── Stars – large (sparse, bright) ──
  vec2 uvS3 = uvAspect + parallax * 0.5;
  float s3  = starLayer(uvS3, 12.0, 0.920, 0.8);
  // cross-lens flare for large stars
  float flare = s3 * 0.35;
  color += COL_STAR_WHT * s3 * 1.5;
  color += COL_STAR_BLUE * flare;

  // ── Shooting star ──
  float ss = shootingStar(uv, uTime);
  color += COL_STAR_WHT * ss * 1.2;

  // ── Vignette ──
  vec2 vigUV = uv - 0.5;
  float vignette = 1.0 - dot(vigUV, vigUV) * 2.2;
  vignette = clamp(vignette, 0.0, 1.0);
  color *= vignette;

  // ── Tone mapping (soft exposure) ──
  color = 1.0 - exp(-color * 1.6);

  gl_FragColor = vec4(color, 1.0);
}
