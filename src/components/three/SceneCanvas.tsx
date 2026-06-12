import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
// @ts-ignore
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';
import WorkstationScene from './WorkstationScene';
import ParticleField from './ParticleField';
import { useStore } from '../../store/useStore';

// R3F v8 compatibility polyfill for @react-three/postprocessing (Fixes children length TypeError)
if (typeof window !== 'undefined') {
  const r3fSymbol = Symbol('r3f');
  Object.defineProperty(THREE.Object3D.prototype, '__r3f', {
    get() {
      return this[r3fSymbol];
    },
    set(val) {
      if (val && !val.hasOwnProperty('children')) {
        Object.defineProperty(val, 'children', {
          get() {
            return this.objects;
          },
          configurable: true,
          enumerable: true
        });
      }
      this[r3fSymbol] = val;
    },
    configurable: true
  });
}

interface SceneCanvasProps {
  className?: string;
}

// ── Camera Rig to handle smooth scroll interpolation & mouse parallax ──
function CameraRig() {
  const scrollProgress = useStore((s) => s.scrollProgress);
  const mouseX = useStore((s) => s.mouseX);
  const mouseY = useStore((s) => s.mouseY);

  const currentLookAt = useRef(new THREE.Vector3(0, 1, 0));
  const currentFov = useRef(60);

  useFrame((state) => {
    const { width, height } = state.size;
    const aspect = width / height;

    const targetPos = new THREE.Vector3(0, 2, 8);
    const targetLook = new THREE.Vector3(0, 1, 0);
    let targetFov = 46;

    // Responsive camera offsets based on viewport aspect ratio
    // Wider desktop aspect ratio: ~1.77. Laptop: ~1.3 - 1.5. Mobile: < 0.8.
    const isMobile = aspect < 0.8;
    const isTabletOrLaptop = aspect >= 0.8 && aspect < 1.6;

    let zOffset = 0;
    let xOffset = 0;

    if (isMobile) {
      zOffset = 4.2;    // push camera back
      xOffset = -0.6;   // center slightly more to avoid clipping
      targetFov = 54;
    } else if (isTabletOrLaptop) {
      zOffset = 1.6;    // moderate push back for laptops
      xOffset = -0.25;  // center slightly more
      targetFov = 49;
    }
 
    // Calculate target camera position & lookAt based on scrollProgress
    if (scrollProgress <= 0.1) {
      // Hero: workstation framed nicely
      targetPos.set(0.2 + xOffset, 1.7, 6.8 + zOffset);
      targetLook.set(0.6, 1.1, 0);
    } else if (scrollProgress <= 0.28) {
      // Intro: camera pans closer to workstation
      const t = (scrollProgress - 0.1) / 0.18;
      targetPos.set(
        THREE.MathUtils.lerp(0.2, 0.6, t) + xOffset,
        THREE.MathUtils.lerp(1.7, 1.6, t),
        THREE.MathUtils.lerp(6.8, 5.8, t) + zOffset
      );
      targetLook.set(THREE.MathUtils.lerp(0.6, 0.8, t), 1.1, 0);
    } else if (scrollProgress <= 0.48) {
      // Experience: close detail shot of workstation (monitors, text card left)
      const t = (scrollProgress - 0.28) / 0.2;
      targetPos.x = THREE.MathUtils.lerp(0.6, 1.0, t) + xOffset;
      targetPos.y = THREE.MathUtils.lerp(1.6, 1.4, t);
      targetPos.z = THREE.MathUtils.lerp(5.8, 2.6, t) + zOffset;
 
      targetLook.x = THREE.MathUtils.lerp(0.8, 2.0, t);
      targetLook.y = THREE.MathUtils.lerp(1.1, 1.1, t);
      targetLook.z = 0;
    } else if (scrollProgress <= 0.68) {
      // Projects: dolly back showing wider view of workstation floating in star field
      const t = (scrollProgress - 0.48) / 0.2;
      targetPos.x = THREE.MathUtils.lerp(1.0, 0.8, t) + xOffset;
      targetPos.y = THREE.MathUtils.lerp(1.4, 2.0, t);
      targetPos.z = THREE.MathUtils.lerp(2.6, 5.8, t) + zOffset;
 
      targetLook.x = THREE.MathUtils.lerp(2.0, 0.8, t);
      targetLook.y = THREE.MathUtils.lerp(1.1, 1.1, t);
      targetLook.z = 0;
    } else if (scrollProgress <= 0.78) {
      // Farewell: angled perspective
      const t = (scrollProgress - 0.68) / 0.1;
      targetPos.x = THREE.MathUtils.lerp(0.8, -0.6, t) + xOffset;
      targetPos.y = THREE.MathUtils.lerp(2.0, 1.7, t);
      targetPos.z = THREE.MathUtils.lerp(5.8, 4.4, t) + zOffset;
 
      targetLook.x = THREE.MathUtils.lerp(0.8, 0.5, t);
      targetLook.y = THREE.MathUtils.lerp(1.1, 1.1, t);
      targetLook.z = 0;
    } else if (scrollProgress <= 0.90) {
      // Resume: centered view
      const t = (scrollProgress - 0.78) / 0.12;
      targetPos.x = THREE.MathUtils.lerp(-0.6, 0.0, t) + xOffset;
      targetPos.y = THREE.MathUtils.lerp(1.7, 1.8, t);
      targetPos.z = THREE.MathUtils.lerp(4.4, 6.0, t) + zOffset;
 
      targetLook.x = THREE.MathUtils.lerp(0.5, 0.0, t);
      targetLook.y = THREE.MathUtils.lerp(1.1, 1.1, t);
      targetLook.z = 0;
    } else {
      // Contact: framed left
      const t = (scrollProgress - 0.90) / 0.1;
      targetPos.x = THREE.MathUtils.lerp(0.0, -0.6, t) + xOffset;
      targetPos.y = THREE.MathUtils.lerp(1.8, 1.8, t);
      targetPos.z = THREE.MathUtils.lerp(6.0, 5.5, t) + zOffset;
 
      targetLook.x = THREE.MathUtils.lerp(0.0, -0.2, t);
      targetLook.y = THREE.MathUtils.lerp(1.1, 1.1, t);
      targetLook.z = 0;
    }
 
    // Add mouse parallax
    const parallaxFactor = 0.35;
    const finalPos = new THREE.Vector3(
      targetPos.x + mouseX * parallaxFactor,
      targetPos.y + mouseY * parallaxFactor,
      targetPos.z
    );
 
    // Smoothly interpolate camera position, lookAt, and FOV
    const lerpSpeed = 0.05;
    state.camera.position.lerp(finalPos, lerpSpeed);
    currentLookAt.current.lerp(targetLook, lerpSpeed);
    state.camera.lookAt(currentLookAt.current);
 
    currentFov.current = THREE.MathUtils.lerp(currentFov.current, targetFov, lerpSpeed);
    if ((state.camera as any).isPerspectiveCamera) {
      (state.camera as THREE.PerspectiveCamera).fov = currentFov.current;
      (state.camera as THREE.PerspectiveCamera).updateProjectionMatrix();
    }
  });

  return null;
}

function PostProcessingController({ chromaRef }: { chromaRef: React.RefObject<any> }) {
  const scrollProgress = useStore((s) => s.scrollProgress);

  useFrame(() => {
    let offsetVal = 0;
    if (scrollProgress > 0.28 && scrollProgress <= 0.38) {
      const t = (scrollProgress - 0.28) / 0.1;
      offsetVal = THREE.MathUtils.lerp(0, 0.002, t);
    } else if (scrollProgress > 0.38 && scrollProgress <= 0.68) {
      offsetVal = 0.002;
    } else if (scrollProgress > 0.68 && scrollProgress <= 0.78) {
      const t = (scrollProgress - 0.68) / 0.1;
      offsetVal = THREE.MathUtils.lerp(0.002, 0, t);
    }

    if (chromaRef.current) {
      chromaRef.current.offset.set(offsetVal, offsetVal);
    }
  });

  return null;
}

export function SceneCanvas({ className }: SceneCanvasProps) {
  const chromaRef = useRef<any>(null);

  return (
    <Canvas
      className={className}
      shadows
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.8 // Increased exposure for brighter, high-contrast details
      }}
      onCreated={(state) => {
        state.gl.setClearColor(0x000000, 0);
      }}
      dpr={[1, Math.min(window.devicePixelRatio, 2)]}
      style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', pointerEvents: 'none' }}
    >
      {/* Lights */}
      <ambientLight intensity={0.65} color="#ffffff" />
      <hemisphereLight intensity={0.5} color="#2bcc16" groundColor="#052e16" />
      <directionalLight
        castShadow
        position={[4, 7, 5]}
        intensity={1.8}
        color="#ffffff"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0005}
      />
      
      {/* Point Light directly above the desk to highlight the keyboard, mouse, and CPU case */}
      <pointLight
        position={[2.0, 3.2, 0.0]}
        intensity={2.2}
        distance={7}
        decay={1.0}
        color="#2bcc16"
      />

      {/* Front-left fill light to brighten up the 3D model and ensure it's not too dark */}
      <pointLight
        position={[-1.5, 2.8, 3.5]}
        intensity={2.5}
        distance={10}
        decay={1.0}
        color="#ffffff"
      />
      
      {/* Camera Controller */}
      <CameraRig />

      {/* Postprocessing Controller */}
      <PostProcessingController chromaRef={chromaRef} />

      {/* Clean space backdrop - Grid and floor reflection removed to keep background smooth and uniform */}

      {/* 3D Scene Components */}
      <Suspense fallback={null}>
        {/* Floating dust particles */}
        <ParticleField />
        
        {/* Programmer workstation */}
        <WorkstationScene />
      </Suspense>

      {/* Postprocessing effects for glowing cyber aesthetic (Fix 3) */}
      {/* @ts-ignore */}
      <EffectComposer disableNormalPass>
        <Bloom
          intensity={1.2} // Smooth, non-overpowering glow
          luminanceThreshold={0.35} // Glow only real emissive objects
          luminanceSmoothing={0.75}
        />
        <ChromaticAberration
          ref={chromaRef}
          offset={new THREE.Vector2(0, 0)}
          radialModulation={false}
          modulationOffset={0}
        />
      </EffectComposer>
    </Canvas>
  );
}
