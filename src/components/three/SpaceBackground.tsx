import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

// Highly optimized custom shaders for twinkling stars
const vertexShader = `
  uniform float uTime;
  uniform float uSize;
  attribute vec3 aColor;
  attribute float aPhase;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    // Twinkling cycle per-star using phase
    vTwinkle = 0.5 + 0.5 * sin(uTime * 2.2 + aPhase * 6.28);
    
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    // Size attenuation based on depth, scaled by individual twinkle
    gl_PointSize = uSize * (350.0 / -mvPosition.z) * (0.5 + 0.5 * vTwinkle);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  uniform sampler2D uTexture;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec4 texColor = texture2D(uTexture, gl_PointCoord);
    if (texColor.a < 0.01) discard;
    // Animate alpha based on star texture and twinkling factor
    float alpha = texColor.a * (0.3 + 0.7 * vTwinkle);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

interface StarLayerProps {
  count: number;
  size: number;
  speed: number;
  texture: THREE.Texture;
  mouseX: number;
  mouseY: number;
  scrollProgress: number;
}

// Twinkling points star layer
function StarLayer({
  count,
  size,
  speed,
  texture,
  mouseX,
  mouseY,
  scrollProgress,
}: StarLayerProps) {
  const pointsRef = useRef<THREE.Points>(null!);
  const materialRef = useRef<THREE.ShaderMaterial>(null!);

  const { positions, colors, aPhase } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const aPhase = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Distribute stars on a sphere shell between r = 55 and r = 90
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 55 + Math.random() * 35;

      positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      aPhase[i] = Math.random();

      // UI/UX designer selection: Blue, Pink, and White RGB dots
      const rand = Math.random();
      if (rand < 0.4) {
        // Neon Cyber Blue
        colors[i * 3]     = 0.0;
        colors[i * 3 + 1] = 0.65;
        colors[i * 3 + 2] = 1.0;
      } else if (rand < 0.75) {
        // Hot Pink / Magenta
        colors[i * 3]     = 1.0;
        colors[i * 3 + 1] = 0.15;
        colors[i * 3 + 2] = 0.65;
      } else {
        // Pure Bright White
        colors[i * 3]     = 1.0;
        colors[i * 3 + 1] = 1.0;
        colors[i * 3 + 2] = 1.0;
      }
    }
    return { positions, colors, aPhase };
  }, [count]);

  useFrame((state) => {
    if (pointsRef.current) {
      // Ambient rotational drift
      pointsRef.current.rotation.y += 0.0006 * speed;
      pointsRef.current.rotation.x += 0.0002 * speed;

      // Parallax offset matching mouse position and scroll progression
      const targetX = mouseX * speed * 4.0 - scrollProgress * speed * 6.0;
      const targetY = mouseY * speed * 4.0;
      pointsRef.current.position.x = THREE.MathUtils.lerp(pointsRef.current.position.x, targetX, 0.05);
      pointsRef.current.position.y = THREE.MathUtils.lerp(pointsRef.current.position.y, targetY, 0.05);

      // Update shader uniform time
      if (materialRef.current) {
        materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      }
    }
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uSize: { value: size },
    uTexture: { value: texture }
  }), [size, texture]);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aColor"    args={[colors, 3]} />
        <bufferAttribute attach="attributes-aPhase"   args={[aPhase, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

interface FlareInfo {
  pos: [number, number, number];
  size: number;
  color: string;
  speed: number;
  phase: number;
}

// Breathing star flares/cosmic cores
function CosmicFlares({
  texture,
  mouseX,
  mouseY,
  scrollProgress,
}: {
  texture: THREE.Texture;
  mouseX: number;
  mouseY: number;
  scrollProgress: number;
}) {
  const groupRef = useRef<THREE.Group>(null!);

  const flares = useMemo((): FlareInfo[] => [
    { pos: [-15, 8, -42], size: 2.5, color: '#00f3ff', speed: 1.2, phase: 0.0 },
    { pos: [14, 10, -48], size: 3.2, color: '#e61991', speed: 0.8, phase: 1.5 },
    { pos: [-8, -12, -38], size: 2.0, color: '#6e23d2', speed: 1.5, phase: 3.1 },
    { pos: [18, -6, -50], size: 2.8, color: '#3b82f6', speed: 1.0, phase: 4.5 },
    { pos: [-22, -4, -55], size: 3.5, color: '#00f3ff', speed: 0.7, phase: 2.0 },
    { pos: [5, 14, -35], size: 1.8, color: '#ffdca8', speed: 1.8, phase: 0.5 },
    { pos: [-14, 16, -52], size: 2.6, color: '#e61991', speed: 1.1, phase: 5.2 },
    { pos: [9, -15, -44], size: 2.2, color: '#6e23d2', speed: 1.4, phase: 2.7 },
  ], []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      // Parallax translation relative to screen
      const targetX = mouseX * 2.5 - scrollProgress * 5.5;
      const targetY = mouseY * 2.5;
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, 0.04);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.04);

      // Pulse scaling & rotation of individual flares
      groupRef.current.children.forEach((child, idx) => {
        const flare = flares[idx];
        if (flare && child instanceof THREE.Mesh) {
          const scale = 1.0 + 0.35 * Math.sin(t * flare.speed + flare.phase);
          child.scale.setScalar(scale);
          child.rotation.z = t * 0.05 * (idx % 2 === 0 ? 1 : -1);
        }
      });
    }
  });

  return (
    <group ref={groupRef}>
      {flares.map((flare, idx) => (
        <mesh key={idx} position={flare.pos}>
          <planeGeometry args={[flare.size, flare.size]} />
          <meshBasicMaterial
            map={texture}
            color={new THREE.Color(flare.color)}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            opacity={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function SpaceBackground() {
  const mouseX = useStore((s) => s.mouseX);
  const mouseY = useStore((s) => s.mouseY);
  const scrollProgress = useStore((s) => s.scrollProgress);

  const groupRef = useRef<THREE.Group>(null!);
  const neb1Ref = useRef<THREE.Mesh>(null!);
  const neb2Ref = useRef<THREE.Mesh>(null!);
  const neb3Ref = useRef<THREE.Mesh>(null!);

  // Generate circular glow sprite for twinkling stars
  const starTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;
    
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.7)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(canvas);
  }, []);

  // Large smooth nebula textures with high-end color grading
  const purpleNebulaTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(110, 35, 210, 0.13)');  // Cosmic violet
    gradient.addColorStop(0.55, 'rgba(75, 15, 140, 0.04)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);

  const cyanNebulaTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(0, 140, 255, 0.09)');   // Cyber cyan/blue
    gradient.addColorStop(0.6, 'rgba(5, 40, 120, 0.03)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);

  const magentaNebulaTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(230, 25, 145, 0.08)');  // Nebula pink/magenta
    gradient.addColorStop(0.5, 'rgba(115, 10, 75, 0.02)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);

  useFrame((state) => {
    const { camera } = state;
    
    // 1. Keep background group centered on camera to maintain infinite depth illusion
    if (groupRef.current) {
      groupRef.current.position.copy(camera.position);
    }

    const t = state.clock.getElapsedTime();

    // 2. Animate and parallax the nebula clouds
    if (neb1Ref.current) {
      neb1Ref.current.rotation.z = t * 0.015;
      const targetX = -7.0 + mouseX * 2.5 - scrollProgress * 5.0;
      const targetY = 3.5 + mouseY * 2.5;
      neb1Ref.current.position.x = THREE.MathUtils.lerp(neb1Ref.current.position.x, targetX, 0.04);
      neb1Ref.current.position.y = THREE.MathUtils.lerp(neb1Ref.current.position.y, targetY, 0.04);
    }
    
    if (neb2Ref.current) {
      neb2Ref.current.rotation.z = -t * 0.01;
      const targetX = 9.0 + mouseX * 2.0 - scrollProgress * 4.0;
      const targetY = -4.0 + mouseY * 2.0;
      neb2Ref.current.position.x = THREE.MathUtils.lerp(neb2Ref.current.position.x, targetX, 0.04);
      neb2Ref.current.position.y = THREE.MathUtils.lerp(neb2Ref.current.position.y, targetY, 0.04);
    }
    
    if (neb3Ref.current) {
      neb3Ref.current.rotation.z = t * 0.008;
      const targetX = -3.0 + mouseX * 3.0 - scrollProgress * 6.5;
      const targetY = -5.5 + mouseY * 3.0;
      neb3Ref.current.position.x = THREE.MathUtils.lerp(neb3Ref.current.position.x, targetX, 0.04);
      neb3Ref.current.position.y = THREE.MathUtils.lerp(neb3Ref.current.position.y, targetY, 0.04);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Layer 1: Background distant stars */}
      <StarLayer
        count={1800}
        size={0.07}
        speed={0.12}
        texture={starTexture}
        mouseX={mouseX}
        mouseY={mouseY}
        scrollProgress={scrollProgress}
      />
      
      {/* Layer 2: Midground stars */}
      <StarLayer
        count={700}
        size={0.11}
        speed={0.25}
        texture={starTexture}
        mouseX={mouseX}
        mouseY={mouseY}
        scrollProgress={scrollProgress}
      />
      
      {/* Layer 3: Foreground cyber stars */}
      <StarLayer
        count={250}
        size={0.16}
        speed={0.45}
        texture={starTexture}
        mouseX={mouseX}
        mouseY={mouseY}
        scrollProgress={scrollProgress}
      />

      {/* Layered Nebula Clouds centered on camera with relative offsets */}
      {/* Purple Nebula Cloud */}
      <mesh ref={neb1Ref} position={[-7.0, 3.5, -45.0]}>
        <planeGeometry args={[35, 35]} />
        <meshBasicMaterial
          map={purpleNebulaTex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      
      {/* Cyber Cyan Nebula Cloud */}
      <mesh ref={neb2Ref} position={[9.0, -4.0, -50.0]}>
        <planeGeometry args={[42, 42]} />
        <meshBasicMaterial
          map={cyanNebulaTex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Magenta Nebula Cloud */}
      <mesh ref={neb3Ref} position={[-3.0, -5.5, -55.0]}>
        <planeGeometry args={[38, 38]} />
        <meshBasicMaterial
          map={magentaNebulaTex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Breathing star flares / cosmic cores for extra spatial ambient depth */}
      <CosmicFlares
        texture={starTexture}
        mouseX={mouseX}
        mouseY={mouseY}
        scrollProgress={scrollProgress}
      />
    </group>
  );
}
