import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import Lenis from 'lenis';
// @ts-ignore
import { EffectComposer, Bloom, ChromaticAberration, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import HackerRoom from './HackerRoom';
import ParticleField from './ParticleField';
import { useStore } from '../../store/useStore';

interface SceneCanvasProps {
  className?: string;
}

// ─────────────────────────────────────────────────────────────
// Camera keyframes — a one-take dolly shot drifting through the
// hacker room: push past the holo-terminal, weave between the
// server monoliths, then pull back for the exit shot.
// ─────────────────────────────────────────────────────────────
type CameraKey = {
  at: number; // scroll progress position
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
};

const CAMERA_KEYS: CameraKey[] = [
  // Hero: wide establishing shot of the whole room
  { at: 0.0, pos: [0.0, 1.8, 8.5], look: [0.0, 1.6, -3.0], fov: 50 },
  // Intro: push toward the holo-terminal
  { at: 0.2, pos: [0.4, 1.7, 5.5], look: [0.0, 1.7, -1.0], fov: 48 },
  // Experience: weave right between the server stacks
  { at: 0.39, pos: [1.6, 1.6, 2.2], look: [-1.2, 1.8, -4.0], fov: 52 },
  // Projects: sweep left and rise, looking back across the room
  { at: 0.61, pos: [-1.8, 2.4, 2.6], look: [1.4, 1.4, -4.5], fov: 54 },
  // Farewell: glide toward the matrix wall
  { at: 0.8, pos: [-0.6, 1.9, 3.4], look: [0.2, 2.2, -9.0], fov: 50 },
  // Contact: pull back and settle, calm exit shot
  { at: 1.0, pos: [0.0, 2.0, 7.2], look: [0.0, 1.7, -4.0], fov: 48 },
];

// Responsive offsets so the rig stays framed on small screens
function responsiveOffsets(aspect: number) {
  if (aspect < 0.8) {
    return { z: 3.4, x: 0, fovBonus: 9 }; // phones — pull back + widen
  }
  if (aspect < 1.6) {
    return { z: 1.4, x: 0, fovBonus: 4 }; // tablets / laptops
  }
  return { z: 0, x: 0, fovBonus: 0 };
}

function sampleCameraPath(progress: number) {
  const p = Math.min(Math.max(progress, 0), 1);

  let i = 0;
  while (i < CAMERA_KEYS.length - 2 && p > CAMERA_KEYS[i + 1].at) i++;

  const a = CAMERA_KEYS[i];
  const b = CAMERA_KEYS[i + 1];
  const span = Math.max(b.at - a.at, 1e-5);
  // Smoothstep between keys for eased motion instead of linear
  const raw = (p - a.at) / span;
  const t = raw * raw * (3 - 2 * raw);

  const pos = new THREE.Vector3(
    THREE.MathUtils.lerp(a.pos[0], b.pos[0], t),
    THREE.MathUtils.lerp(a.pos[1], b.pos[1], t),
    THREE.MathUtils.lerp(a.pos[2], b.pos[2], t)
  );
  const look = new THREE.Vector3(
    THREE.MathUtils.lerp(a.look[0], b.look[0], t),
    THREE.MathUtils.lerp(a.look[1], b.look[1], t),
    THREE.MathUtils.lerp(a.look[2], b.look[2], t)
  );
  const fov = THREE.MathUtils.lerp(a.fov, b.fov, t);

  return { pos, look, fov };
}

// ── Camera Rig: smooth scroll interpolation + velocity drift + mouse parallax ──
function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;

  const lookTarget = useRef(new THREE.Vector3(0, 1.6, -3));
  const currentFov = useRef(50);
  const lastScroll = useRef(0);
  const velocity = useRef(0);

  // Pursued state — the camera chases these instead of snapping
  const pos = useRef(new THREE.Vector3(0, 1.8, 8.5));
  const fov = useRef(50);

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.1);
    const { width, height } = state.size;
    const aspect = width / height;
    const offsets = responsiveOffsets(aspect);

    // Track scroll velocity (smoothed) so the camera leans while you scroll
    const p = useStore.getState().scrollProgress;
    const instantV = Math.abs(p - lastScroll.current) / Math.max(clampedDelta, 1e-4);
    lastScroll.current = p;
    velocity.current = THREE.MathUtils.lerp(velocity.current, Math.min(instantV, 2), 1 - Math.pow(0.5, clampedDelta / 0.1));

    const target = sampleCameraPath(p);

    // Scroll-velocity drift: camera pulls back slightly while moving fast
    target.pos.z += velocity.current * 0.3;
    target.pos.y += velocity.current * 0.06;

    // Mouse parallax (gentle, additive)
    const { mouseX, mouseY } = useStore.getState();
    target.pos.x += mouseX * 0.3;
    target.pos.y += mouseY * 0.16;
    target.look.x += mouseX * 0.14;
    target.look.y += mouseY * 0.08;

    // Apply responsive offsets
    target.pos.z += offsets.z;
    const targetFov = target.fov + offsets.fovBonus;

    // Frame-rate independent damping — half-life 0.35s for position
    // (slow, weighty pursuit — the core of the buttery feel) and
    // 0.22s for the look target so aim leads position slightly
    const posK = 1 - Math.pow(0.5, clampedDelta / 0.35);
    const lookK = 1 - Math.pow(0.5, clampedDelta / 0.22);
    pos.current.lerp(target.pos, posK);
    lookTarget.current.lerp(target.look, lookK);

    camera.position.copy(pos.current);
    camera.lookAt(lookTarget.current);

    // Subtle roll driven by horizontal mouse — feels alive without being seasick
    camera.rotation.z += mouseX * 0.012 * posK;

    currentFov.current = THREE.MathUtils.lerp(currentFov.current, targetFov, lookK);
    if (camera.isPerspectiveCamera) {
      camera.fov = currentFov.current;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

// ─────────────────────────────────────────────────────────────
// LenisLoop: drive the smooth-scroll from the canvas' single rAF
// loop. Multiple competing rAF loops = jank; one loop = butter.
// ─────────────────────────────────────────────────────────────
function LenisLoop({ onReady }: { onReady: (lenis: Lenis) => void }) {
  const lenis = useMemo(
    () =>
      new Lenis({
        duration: 1.6,
        // Heavy exponential ease-out — the longest, softest glide
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        gestureOrientation: 'vertical',
        touchMultiplier: 1.4,
        wheelMultiplier: 0.9,
        lerp: 0.09, // low lerp = dreamy catch-up smoothing
      }),
    []
  );

  useEffect(() => {
    (window as any).__lenis = lenis;
    onReady(lenis);
    return () => {
      delete (window as any).__lenis;
      lenis.destroy();
    };
  }, [lenis, onReady]);

  // Lenis advances inside R3F's frame loop — zero extra rAF loops
  useFrame((state) => {
    lenis.raf(state.clock.elapsedTime * 1000);
  });

  return null;
}

// ─────────────────────────────────────────────────────────────
// DownSpot: ceiling spotlight aimed straight down with real shadows
// ─────────────────────────────────────────────────────────────
function DownSpot({ position, color = '#cfffdd', intensity = 90, angle = 0.62 }: { position: [number, number, number]; color?: string; intensity?: number; angle?: number }) {
  const light = useRef<THREE.SpotLight>(null!);
  const target = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (light.current) light.current.target = target;
  }, [target]);

  return (
    <>
      <primitive object={target} position={[position[0], 0, position[2]]} />
      <spotLight
        ref={light}
        position={position}
        target={target}
        color={color}
        intensity={intensity}
        angle={angle}
        penumbra={0.9}
        distance={22}
        decay={2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
    </>
  );
}

function PostProcessingController({ chromaRef }: { chromaRef: React.RefObject<any> }) {
  useFrame(() => {
    const scrollProgress = useStore.getState().scrollProgress;
    let offsetVal = 0;
    if (scrollProgress > 0.28 && scrollProgress <= 0.4) {
      offsetVal = THREE.MathUtils.lerp(0, 0.0016, (scrollProgress - 0.28) / 0.12);
    } else if (scrollProgress > 0.4 && scrollProgress <= 0.7) {
      offsetVal = 0.0016;
    } else if (scrollProgress > 0.7 && scrollProgress <= 0.8) {
      offsetVal = THREE.MathUtils.lerp(0.0016, 0, (scrollProgress - 0.7) / 0.1);
    }

    if (chromaRef.current) {
      chromaRef.current.offset.set(offsetVal, offsetVal);
    }
  });

  return null;
}

export function SceneCanvas({ className }: SceneCanvasProps) {
  const chromaRef = useRef<any>(null);

  const handleLenisReady = useRef((lenis: Lenis) => {
    // Pause scroll while the loading screen is up
    if (useStore.getState().isLoading) lenis.stop();
  }).current;

  // Pause/resume Lenis when the loading overlay toggles
  useEffect(() => {
    const unsub = useStore.subscribe(
      (s) => s.isLoading,
      (isLoading) => {
        const lenis = (window as any).__lenis as Lenis | undefined;
        if (!lenis) return;
        if (isLoading) lenis.stop();
        else lenis.start();
      }
    );
    return unsub;
  }, []);

  return (
    <Canvas
      className={className}
      shadows
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      onCreated={(state) => {
        state.gl.setClearColor(0x000000, 0);
      }}
      dpr={[1, Math.min(window.devicePixelRatio, 2)]}
      style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', pointerEvents: 'none' }}
    >
      {/* Hacker atmosphere: exponential fog swallows the room edges into darkness */}
      <fogExp2 attach="fog" args={['#010302', 0.045]} />

      {/* Base lighting — dim ambient fill, the room is lit by its own fixtures */}
      <ambientLight intensity={0.18} color="#0a3312" />
      <hemisphereLight intensity={0.22} color="#2bcc16" groundColor="#02120a" />

      {/* Cold key spotlights from the ceiling fixtures (real shadows) */}
      <DownSpot position={[-2.2, 6.9, -1.2]} intensity={110} />
      <DownSpot position={[2.4, 6.9, -1.2]} intensity={90} />

      {/* Soft rim light from behind the camera so silhouettes read against the dark */}
      <spotLight position={[0, 4.5, 7]} color="#9fffc4" intensity={55} angle={0.9} penumbra={1} distance={26} decay={2} />

      {/* Rack-row accent washes */}
      <pointLight position={[-3.2, 2.6, -2.8]} intensity={6} distance={7} decay={2} color="#2bcc16" />
      <pointLight position={[3.4, 2.9, -3.3]} intensity={6} distance={7} decay={2} color="#39ff6a" />

      {/* Camera controller */}
      <CameraRig />

      {/* Smooth-scroll driver — runs inside this canvas' rAF loop */}
      <LenisLoop onReady={handleLenisReady} />

      {/* Postprocessing controller */}
      <PostProcessingController chromaRef={chromaRef} />

      {/* 3D Scene Components */}
      {/* Procedural dark-studio environment: gives metals real reflections */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#020503']} />
        <Lightformer intensity={2.2} color="#39ff6a" position={[0, 5, -9]} scale={[10, 3, 1]} />
        <Lightformer intensity={1.4} color="#eaffee" position={[0, 8, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 8, 1]} />
        <Lightformer intensity={0.9} color="#1d7a2f" position={[-8, 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[6, 3, 1]} />
        <Lightformer intensity={0.9} color="#1d7a2f" position={[8, 2, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 3, 1]} />
      </Environment>

      <Suspense fallback={null}>
        <ParticleField />
        <HackerRoom />
      </Suspense>

      {/* Postprocessing: bloom makes every green emissive bleed neon */}
      {/* @ts-ignore */}
      <EffectComposer disableNormalPass>
        <Bloom intensity={0.85} luminanceThreshold={0.55} luminanceSmoothing={0.65} radius={0.72} />
        <ChromaticAberration ref={chromaRef} offset={new THREE.Vector2(0, 0)} radialModulation={false} modulationOffset={0} />
        <Vignette offset={0.18} darkness={0.78} />
        <Noise opacity={0.05} premultiply />
      </EffectComposer>
    </Canvas>
  );
}
