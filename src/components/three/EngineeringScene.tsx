import { Component, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MutableRefObject, PropsWithChildren } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { createEngineeringModel } from './engineeringModels';
import type { EngineeringModel } from './engineeringModels';

export interface EngineeringSceneProps {
  progress: MutableRefObject<number>;
  paused: boolean;
  quality: 'auto' | 'high' | 'low';
  onReady?: () => void;
  onError?: () => void;
}

type Quality = EngineeringSceneProps['quality'];
type Pointer = { x: number; y: number };

class SceneBoundary extends Component<PropsWithChildren<{ onError: () => void }>, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function pixelRatio(quality: Quality) {
  const device = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
  return quality === 'low' ? 1 : Math.max(1, Math.min(device, quality === 'high' ? 2 : 1.5));
}

function boundedProgress(value: number) {
  return Number.isFinite(value) ? THREE.MathUtils.clamp(value, 0, 1) : 0;
}

function Studio({ low }: { low: boolean }) {
  return (
    <>
      <ambientLight intensity={0.4} color="#d6e3db" />
      <hemisphereLight args={['#b9d8c9', '#151e19', 0.65]} />
      <directionalLight
        position={[-3.5, 7, 5]} intensity={3.2} color="#eef3eb" castShadow={!low}
        shadow-mapSize-width={1024} shadow-mapSize-height={1024}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={4} shadow-camera-bottom={-4}
        shadow-camera-near={0.5} shadow-camera-far={22} shadow-normalBias={0.023} shadow-bias={-0.0002}
      />
      <directionalLight position={[4, 4, -3]} intensity={1.65} color="#8fb6c8" />
      <directionalLight position={[-5, 1, -2]} intensity={0.65} color="#b3e8bd" />
      {/* A one-shot local studio capture, PMREM-filtered by Three. No remote HDR or fonts. */}
      <Environment resolution={low ? 128 : 256} frames={1} environmentIntensity={0.85}>
        <color attach="background" args={['#25302a']} />
        <Lightformer intensity={4} color="#f0f3ef" position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[7, 4, 1]} />
        <Lightformer intensity={2.8} color="#d6e4d8" position={[-5, 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[2, 5, 1]} />
        <Lightformer intensity={2.2} color="#8fb6c8" position={[5, 3, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[2, 4, 1]} />
        <Lightformer intensity={1.6} color="#ffffff" position={[0, 1, 6]} scale={[5, 0.7, 1]} />
      </Environment>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.485, 0]} receiveShadow>
        <planeGeometry args={[11, 9]} />
        <shadowMaterial transparent opacity={0.21} depthWrite={false} />
      </mesh>
    </>
  );
}

function Hardware({ progress, active, pointer, quality, onReady, onError }: {
  progress: MutableRefObject<number>; active: boolean; pointer: MutableRefObject<Pointer>;
  quality: Quality; onReady: () => void; onError: () => void;
}) {
  const anchor = useRef<THREE.Group>(null);
  const model = useRef<EngineeringModel | null>(null);
  const { gl, invalidate, setDpr } = useThree();
  const motion = useRef({ phase: boundedProgress(progress.current), time: 0, x: 0, y: 0, initialized: false });
  const packet = useRef(new THREE.Object3D());
  const point = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3());
  const alive = useRef(false);
  const readyQueued = useRef(false);
  const samples = useRef({ seconds: 0, frames: 0, goodSeconds: 0 });

  useLayoutEffect(() => {
    const owner = anchor.current;
    if (!owner) return;
    const object = createEngineeringModel();
    model.current = object;
    motion.current.initialized = false;
    owner.add(object.root);
    invalidate();
    return () => {
      model.current = null;
      owner.remove(object.root);
      object.dispose();
    };
  }, [invalidate]);

  useLayoutEffect(() => {
    alive.current = true;
    const lost = (event: Event) => {
      event.preventDefault();
      onError();
    };
    const previousShaderError = gl.debug.onShaderError;
    const shaderError: NonNullable<typeof previousShaderError> = () => onError();
    gl.debug.onShaderError = shaderError;
    gl.domElement.addEventListener('webglcontextlost', lost);
    if (gl.getContext().isContextLost()) onError();
    return () => {
      alive.current = false;
      gl.domElement.removeEventListener('webglcontextlost', lost);
      if (gl.debug.onShaderError === shaderError) gl.debug.onShaderError = previousShaderError;
    };
  }, [gl, onError]);

  useEffect(() => {
    setDpr(pixelRatio(quality));
    samples.current = { seconds: 0, frames: 0, goodSeconds: 0 };
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [gl, quality, setDpr, invalidate]);

  useEffect(() => {
    samples.current = { seconds: 0, frames: 0, goodSeconds: 0 };
    // Kick a demand loop on resume; paused quality/resize changes still get a static frame.
    invalidate();
  }, [active, invalidate]);

  useFrame((state, delta) => {
    const object = model.current;
    if (!object || gl.getContext().isContextLost()) return;
    const running = active && !document.hidden;
    const current = motion.current;
    const initial = !current.initialized;
    const dt = Math.min(Math.max(delta, 0), 0.05);
    if (initial) current.phase = boundedProgress(progress.current);
    if (running) {
      current.time += dt;
      current.phase = THREE.MathUtils.damp(current.phase, boundedProgress(progress.current), 6, dt);
      current.x = THREE.MathUtils.damp(current.x, pointer.current.x, 4, dt);
      current.y = THREE.MathUtils.damp(current.y, pointer.current.y, 4, dt);
    }
    if (running || initial) {
      object.modules.forEach((module, index) => {
        const proximity = 1 - Math.min(1, Math.abs(current.phase * 3 - index));
        const focus = proximity * proximity * (3 - 2 * proximity);
        module.group.position.y = 0.04 + focus * 0.28;
        module.group.scale.setScalar(1 + focus * 0.075);
        module.glow.emissiveIntensity = 0.2 + focus * 0.88;
        if (module.rotor) {
          module.rotor.rotation.y = current.time * 0.14;
          module.rotor.rotation.z = Math.sin(current.time * 0.27) * 0.055;
        }
      });
      const dummy = packet.current;
      dummy.scale.setScalar(0.031);
      object.paths.forEach((path, route) => {
        for (let i = 0; i < 3; i++) {
          path.getPointAt((current.time * 0.19 + i / 3 + route * 0.17) % 1, point.current);
          dummy.position.copy(point.current); dummy.position.y += 0.028;
          dummy.updateMatrix(); object.pulses.setMatrixAt(route * 3 + i, dummy.matrix);
        }
      });
      object.pulses.instanceMatrix.needsUpdate = true;
      current.initialized = true;
    }
    // Responsive perspective dolly: the entire circuit remains in frame, even at 350 × 350.
    const camera = state.camera as THREE.PerspectiveCamera;
    const aspect = Math.max(0.35, state.size.width / Math.max(1, state.size.height));
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const distance = Math.max(8.1 / (2 * Math.tan(halfFov) * aspect), 5.9 / (2 * Math.tan(halfFov))) * 1.23;
    const azimuth = 0.58 - current.phase * 0.26 + current.x * 0.025;
    const elevation = 0.55 + Math.sin(current.phase * Math.PI) * 0.065 - current.y * 0.015;
    const radius = distance - Math.sin(current.phase * Math.PI) * 0.45;
    look.current.set(0.05 + current.phase * 0.14, 0.15, 0);
    camera.position.set(
      look.current.x + Math.sin(azimuth) * Math.cos(elevation) * radius,
      look.current.y + Math.sin(elevation) * radius,
      Math.cos(azimuth) * Math.cos(elevation) * radius,
    );
    camera.lookAt(look.current);
    if (running && quality === 'auto' && delta > 0 && delta < 0.25) {
      const sample = samples.current;
      sample.seconds += delta; sample.frames++;
      if (sample.seconds >= 2) {
        const fps = sample.frames / sample.seconds;
        const dpr = state.viewport.dpr;
        if (fps < 43 && dpr > 1) {
          setDpr(Math.max(1, dpr - 0.25)); sample.goodSeconds = 0;
        } else if (fps > 57) {
          sample.goodSeconds += sample.seconds;
          if (sample.goodSeconds >= 10 && dpr < pixelRatio('auto')) {
            setDpr(Math.min(pixelRatio('auto'), dpr + 0.25)); sample.goodSeconds = 0;
          }
        } else sample.goodSeconds = 0;
        sample.frames = sample.seconds = 0;
      }
    }
    // Own the final render so readiness cannot precede an actual GPU submission.
    try {
      gl.render(state.scene, state.camera);
    } catch {
      onError();
      return;
    }
    if (!readyQueued.current) {
      readyQueued.current = true;
      queueMicrotask(() => { if (alive.current) onReady(); });
    }
    if (running) invalidate();
  }, 1);

  // Factory ownership avoids double-disposal by the reconciler during StrictMode replay.
  return <group ref={anchor} dispose={null} />;
}

/** Standalone scroll-driven miniature. The host supplies accessible chapter text and fallback UI. */
export default function EngineeringScene({ progress, paused, quality, onReady, onError }: EngineeringSceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const pointer = useRef<Pointer>({ x: 0, y: 0 });
  const callbacks = useRef({ onReady, onError });
  callbacks.current = { onReady, onError };
  const reported = useRef({ ready: false, error: false });
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false);
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  const active = visible && tabVisible && !paused && !failed;
  const ready = useCallback(() => {
    if (reported.current.ready || reported.current.error) return;
    reported.current.ready = true;
    callbacks.current.onReady?.();
  }, []);
  const fail = useCallback(() => {
    if (reported.current.error) return;
    reported.current.error = true;
    setFailed(true);
    callbacks.current.onError?.();
  }, []);

  useEffect(() => {
    const element = host.current;
    const visibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', visibility);
    visibility();
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      const intersects = entry.isIntersecting && entry.intersectionRatio > 0;
      setVisible(intersects);
      if (intersects) setEntered(true);
    }, { threshold: 0 });
    if (element && observer) observer.observe(element);
    else { setVisible(true); setEntered(true); }
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    const element = host.current;
    if (!element || !active) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.current.x = THREE.MathUtils.clamp((event.clientX - rect.left) / rect.width * 2 - 1, -1, 1);
      pointer.current.y = THREE.MathUtils.clamp((event.clientY - rect.top) / rect.height * 2 - 1, -1, 1);
    };
    const leave = () => { pointer.current.x = pointer.current.y = 0; };
    element.addEventListener('pointermove', move, { passive: true });
    element.addEventListener('pointerleave', leave);
    return () => {
      leave();
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerleave', leave);
    };
  }, [active]);

  return (
    <div ref={host} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {entered && !failed && (
        <SceneBoundary onError={fail}>
          <Suspense fallback={null}>
            <Canvas
              camera={{ fov: 38, near: 0.1, far: 50, position: [6, 7, 10] }}
              frameloop="demand" dpr={pixelRatio(quality)} shadows={quality !== 'low'}
              gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1 }}
              onCreated={({ gl }) => gl.setClearColor('#080d0a', 0)}
              style={{ position: 'absolute', inset: 0, background: 'transparent' }}
            >
              <Studio low={quality === 'low'} />
              <Hardware progress={progress} active={active} pointer={pointer} quality={quality} onReady={ready} onError={fail} />
            </Canvas>
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}
