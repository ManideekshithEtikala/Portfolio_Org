# PORTFOLIO CONTEXT MEMORY
# Manideekshith Etikala — AI Full-Stack Portfolio
# Last Updated: 2026-05-23 (v2 — Full 3D Parallax + Avatar upgrade)
# =====================================================

## Project Info
- **Name**: 3D Self-Evaluating HUD Portfolio
- **Owner**: Manideekshith Etikala
- **Location**: `/Users/manideekshith/Desktop/Manideekshith/MERN stack projects/3D-Portfolio`
- **Stack**: Vite + React + TypeScript + Three.js (R3F/Drei) + Tailwind + Framer Motion + Zustand

## Design System Tokens

### Colors
| Token | Hex | Use |
|-------|-----|-----|
| `--cyber-cyan` | `#00f3ff` | Primary accent, borders, glow |
| `--cyber-blue` | `#0066ff` | Secondary accent, buttons |
| `--cyber-red` | `#ff0055` | Warning, alerts |
| `--cyber-green` | `#00ff88` | Success, live status |
| `--cyber-yellow` | `#ffcc00` | Info, highlights |
| `--cyber-purple` | `#7700ff` | Tertiary accent |
| `--cyber-dark` | `#050a14` | Background |
| `--cyber-darker` | `#030710` | Deeper background |
| `--cyber-card` | `#0a1628` | Card backgrounds |

### Fonts
- **Display**: `Orbitron` — headings, titles, metric values
- **Body**: `Inter` — paragraph text, descriptions
- **Mono**: `JetBrains Mono` — code, labels, HUD data, tags

## Architecture Overview (v2)

```
src/
├── config/portfolioData.ts      ← ALL data lives here
├── store/usePortfolioStore.ts   ← Zustand: section, modal, telemetry, scrollProgress, mouseX/Y
├── hooks/
│   ├── useTypewriter.ts         ← Multi-line typewriter with delete
│   ├── useTelemetry.ts          ← 2s interval telemetry simulation
│   ├── useScrollProgress.ts     ← NEW: window.scrollY → 0-1 → Zustand
│   └── useMouseParallax.ts      ← NEW: mouse XY → -1..1 → Zustand
├── three/
│   ├── SceneCanvas.tsx          ← Root canvas, NO OrbitControls now
│   ├── CameraRig.tsx            ← NEW: Scroll-driven camera with 6 waypoints + lerp
│   ├── HolographicCore.tsx      ← Central animated sphere + rings
│   ├── ParticleField.tsx        ← 1800 floating particles
│   ├── NeonGrid.tsx             ← Ground grid
│   ├── DeveloperAvatar.tsx      ← NEW: Procedural cyberpunk dev at desk
│   ├── FloatingHardware.tsx     ← NEW: 24 parallax hardware pieces
│   └── DataHelix.tsx            ← NEW: Rotating DNA double helix
├── components/
│   ├── hud/
│   │   ├── ScanlineOverlay.tsx  ← CRT effect
│   │   └── TelemetryTicker.tsx  ← Top HUD bar
│   ├── ui/
│   │   ├── GlassPanel.tsx       ← Glassmorphic panel
│   │   ├── NeonButton.tsx       ← Glow button
│   │   ├── TerminalText.tsx     ← Typewriter terminal
│   │   ├── ProjectModal.tsx     ← Full modal
│   │   ├── TiltCard.tsx         ← NEW: Mouse-driven 3D tilt wrapper
│   │   └── FloatingOrbs.tsx     ← NEW: Ambient neon orb blobs
│   ├── sections/
│   │   ├── Hero.tsx
│   │   ├── Experience.tsx
│   │   ├── Projects.tsx         ← Uses TiltCard
│   │   ├── SkillsRadar.tsx      ← Uses TiltCard
│   │   └── ContactPing.tsx
│   └── layout/
│       ├── Navbar.tsx
│       └── Layout.tsx           ← Wires useScrollProgress + useMouseParallax
└── styles/globals.css
```

## Z-Index Stack (v2)
| Layer | Z | Component |
|-------|---|-----------|
| 3D Canvas | 0 | SceneCanvas (fixed, pointer-events:none) |
| Cyber Grid | 1 | CSS grid overlay (fixed) |
| Gradient | 2 | Readability overlays (fixed) |
| Floating Orbs | 3 | FloatingOrbs (fixed, pointer-events:none) |
| Scanlines | 5 | ScanlineOverlay (fixed) |
| HUD Ticker | 50 | TelemetryTicker (fixed top) |
| Navbar | 40 | Navbar (fixed) |
| Content | 20 | Main sections (pointer-events:auto) |
| Modal | 90-95 | ProjectModal |

## 3D Scene Contents (v2)
- **HolographicCore** — center, animated plasma sphere + 4 torus rings + icosahedron
- **ParticleField** — 1800 particles, slow orbital rotation
- **NeonGrid** — ground grid, slow forward drift
- **DataHelix** — position [-3.5, 0.2, 0.5], rotating DNA double helix (cyan+blue)
- **DeveloperAvatar** — position [3.0, -0.95, -0.5], cyberpunk humanoid at desk
  - Typing animation (fades on scroll)
  - Mouse-tracked head rotation with blinking eyes
  - Scroll-driven arm poses (analytical at 35-65%, open at 65%+)
- **FloatingHardware** — 24 pieces (chips/orbs/servers/cubes/nodes), Z-depth parallax
- **CameraRig** — 6 cinematic waypoints driven by scrollProgress + mouse offset

## Scroll → Camera Waypoints
| Scroll % | Camera Pos | Feel |
|----------|-----------|------|
| 0% | [0, 0.5, 8.5] | Wide hero view |
| 20% | [-1.5, 1.0, 7.5] | Drift left/up — Experience |
| 40% | [1.8, -0.5, 8.0] | Sweep right — Projects |
| 60% | [-0.5, 2.0, 6.5] | Arc up + close — Skills |
| 80% | [0, 0.2, 6.0] | Settle — Contact |
| 100% | [0, 0.0, 5.5] | Intimate close |

## Key Commands
```bash
npm run dev      # Start dev server (port 5173)
npm run build    # Production build (passes clean, 3.2s)
npm run preview  # Preview production build
```

## Performance Notes
- R3F Canvas: `dpr={[1, 1.5]}`, `pointer-events: none` on wrapper
- CameraRig lerp speed: `delta * 60 * 0.04` — frame-rate independent
- FloatingHardware: seeded-random positions, no React state in useFrame
- DeveloperAvatar: all animation via refs (no re-renders)
- TiltCard: CSS transform only, `will-change: transform`
- FloatingOrbs: Framer Motion, no WebGL cost

## Data Update Guide
- Edit `src/config/portfolioData.ts`
- `PERSONAL_INFO.github/linkedin/email/resumeUrl`
- `PROJECTS[n].github/demo`
