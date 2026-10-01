import { Component, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MutableRefObject, PropsWithChildren } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { createCoreObject } from './coreMaterials';
import type { CoreObject } from './coreMaterials';
import CoreSatellites from './CoreSatellites';

export interface ComputeCoreProps {
  paused: boolean;
  quality: 'auto' | 'high' | 'low';
  onReady?: () => void;
  onError?: () => void;
}

type Input = { x: number; y: number; scroll: number };
type Quality = ComputeCoreProps['quality'];

class CoreBoundary extends Component<PropsWithChildren<{ onError: () => void }>, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function pixelRatio(quality: Quality) {
  const device = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
  return quality === 'low' ? 1 : Math.max(1, Math.min(device, quality === 'high' ? 2 : 1.5));
}

function CoreModel({ active, input }: { active: boolean; input: MutableRefObject<Input> }) {
  const anchor = useRef<THREE.Group>(null);
  const model = useRef<CoreObject | null>(null);
  const elapsed = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    const owner = anchor.current;
    if (!owner) return;
    const object = createCoreObject();
    model.current = object;
    owner.add(object.root);
    invalidate();
    return () => {
      model.current = null;
      owner.remove(object.root);
      object.dispose();
    };
  }, [invalidate]);
  useFrame((_, delta) => {
    const object = model.current;
    if (!object || !active) return;
    // Integrating only active time avoids jumping after tab/viewport/pause changes.
    const dt = Math.min(delta, 0.05);
    elapsed.current += dt;
    const t = elapsed.current;
    const target = input.current;
    object.root.rotation.y = THREE.MathUtils.damp(
      object.root.rotation.y, Math.sin(t * 0.16) * 0.095 + target.x * 0.12 + target.scroll * 0.46, 3.5, dt,
    );
    object.root.rotation.x = THREE.MathUtils.damp(object.root.rotation.x, target.y * 0.045 + target.scroll * 0.065, 3.5, dt);
    object.floating.position.y = THREE.MathUtils.damp(object.floating.position.y, Math.sin(t * 0.7) * 0.065 + target.scroll * 0.5, 3.5, dt);
    object.floating.rotation.y = Math.sin(t * 0.21) * 0.018;
    object.mint.emissiveIntensity = 0.35 + Math.sin(t * 0.8) * 0.035;
  });
  // The factory owns all resources, including the InstancedMesh instance buffers.
  return <group ref={anchor} dispose={null} />;
}

function SceneLifecycle({ active, quality, onReady, onError }: {
  active: boolean; quality: Quality; onReady: () => void; onError: () => void;
}) {
  const { camera, size, gl, scene, setDpr, invalidate } = useThree();
  const samples = useRef({ seconds: 0, frames: 0, goodSeconds: 0 });
  useLayoutEffect(() => {
    const view = camera as THREE.OrthographicCamera;
    view.position.set(5, 4, 6);
    view.lookAt(0, -0.1, 0);
    view.zoom = Math.max(1, Math.min(size.width / 6.35, size.height / 4.95));
    view.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, invalidate]);
  useEffect(() => {
    setDpr(pixelRatio(quality));
    samples.current = { seconds: 0, frames: 0, goodSeconds: 0 };
  }, [quality, setDpr]);
  useEffect(() => {
    samples.current = { seconds: 0, frames: 0, goodSeconds: 0 };
  }, [active]);
  useLayoutEffect(() => {
    let mounted = true;
    let reported = false;
    const previous = scene.onAfterRender;
    // Report only after the main scene has actually rendered, including a paused first frame.
    const afterRender: THREE.Scene['onAfterRender'] = (...args) => {
      previous.apply(scene, args);
      if (!reported) {
        reported = true;
        queueMicrotask(() => { if (mounted) onReady(); });
      }
    };
    scene.onAfterRender = afterRender;
    const previousShaderError = gl.debug.onShaderError;
    const shaderError: NonNullable<typeof previousShaderError> = () => onError();
    gl.debug.onShaderError = shaderError;
    const lost = (event: Event) => {
      event.preventDefault();
      onError();
    };
    gl.domElement.addEventListener('webglcontextlost', lost);
    if (gl.getContext().isContextLost()) onError();
    return () => {
      mounted = false;
      if (scene.onAfterRender === afterRender) scene.onAfterRender = previous;
      if (gl.debug.onShaderError === shaderError) gl.debug.onShaderError = previousShaderError;
      gl.domElement.removeEventListener('webglcontextlost', lost);
    };
  }, [gl, scene, onReady, onError]);
  useFrame((state, delta) => {
    if (!active || quality !== 'auto' || delta <= 0 || delta > 0.25) return;
    const sample = samples.current;
    sample.seconds += delta;
    sample.frames++;
    if (sample.seconds < 2) return;
    const fps = sample.frames / sample.seconds;
    const current = state.viewport.dpr;
    const cap = pixelRatio('auto');
    if (fps < 43 && current > 1) {
      setDpr(Math.max(1, current - 0.25));
      sample.goodSeconds = 0;
    } else if (fps > 57) {
      sample.goodSeconds += sample.seconds;
      if (sample.goodSeconds >= 10 && current < cap) {
        setDpr(Math.min(cap, current + 0.25));
        sample.goodSeconds = 0;
      }
    } else {
      sample.goodSeconds = 0;
    }
    sample.seconds = sample.frames = 0;
  });
  return null;
}

function Studio({ low }: { low: boolean }) {
  return (
    <>
      <ambientLight intensity={0.35} color="#c7d5cc" />
      <directionalLight
        position={[-3, 7, 5]} intensity={3.1} color="#e7efe8" castShadow={!low}
        shadow-mapSize-width={1024} shadow-mapSize-height={1024}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4}
        shadow-camera-near={0.5} shadow-camera-far={20} shadow-normalBias={0.025} shadow-bias={-0.0002}
      />
      <directionalLight position={[4, 2, -4]} intensity={1.8} color="#b9d6cd" />
      <pointLight position={[0, 1.6, 0]} intensity={0.75} color="#a6e7b3" distance={3} decay={2} />
      {/* The local cube capture is PMREM-filtered by Three for physically based metal reflections. */}
      <Environment resolution={low ? 128 : 256} frames={1} environmentIntensity={0.9}>
        <color attach="background" args={['#202923']} />
        <Lightformer form="rect" intensity={4.2} color="#f1f4ef" position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[5, 4, 1]} />
        <Lightformer form="rect" intensity={3} color="#e0e8e1" position={[-4, 2, 1]} rotation={[0, Math.PI / 2, 0]} scale={[2, 5, 1]} />
        <Lightformer form="rect" intensity={2.1} color="#aecbbd" position={[4, 1, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[1, 4, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#ffffff" position={[0, 0, 5]} scale={[4, 0.5, 1]} />
      </Environment>
      {!low && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.523, 0]} receiveShadow>
          <planeGeometry args={[12, 12]} />
          <shadowMaterial transparent opacity={0.2} depthWrite={false} />
        </mesh>
      )}
    </>
  );
}

/** Standalone decorative hero canvas. Its parent owns loading/fallback UI and annotations. */
export default function ComputeCore({ paused, quality, onReady, onError }: ComputeCoreProps) {
  const host = useRef<HTMLDivElement>(null);
  const input = useRef<Input>({ x: 0, y: 0, scroll: 0 });
  const callbacks = useRef({ onReady, onError });
  callbacks.current = { onReady, onError };
  const reported = useRef({ ready: false, error: false });
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  const active = !paused && visible && tabVisible && !failed;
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
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio > 0), { threshold: 0 },
    );
    if (element) observer?.observe(element);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const element = host.current;
    if (!element || !active) return;
    const pointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      input.current.x = THREE.MathUtils.clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      input.current.y = THREE.MathUtils.clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    };
    const leave = () => { input.current.x = input.current.y = 0; };
    const scroll = () => { input.current.scroll = Math.min(2, Math.max(0, window.scrollY / Math.max(1, window.innerHeight))); };
    scroll();
    element.addEventListener('pointermove', pointer, { passive: true });
    element.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      leave();
      element.removeEventListener('pointermove', pointer);
      element.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', scroll);
    };
  }, [active]);

  return (
    <div ref={host} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {!failed && (
        <CoreBoundary onError={fail}>
          <Suspense fallback={null}>
            <Canvas
              orthographic camera={{ position: [5, 4, 6], near: 0.1, far: 40, zoom: 90 }}
              dpr={pixelRatio(quality)} frameloop={active ? 'always' : 'demand'} shadows={quality !== 'low'}
              gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
              onCreated={({ gl }) => gl.setClearColor('#080b0a', 0)}
              style={{ position: 'absolute', inset: 0, background: 'transparent' }}
            >
              <Studio low={quality === 'low'} />
              <CoreModel active={active} input={input} />
              <CoreSatellites active={active} />
              <SceneLifecycle active={active} quality={quality} onReady={ready} onError={fail} />
            </Canvas>
          </Suspense>
        </CoreBoundary>
      )}
    </div>
  );
}
