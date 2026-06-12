import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const PARTICLE_COUNT = 300; // slightly increased count for premium density
const SPREAD_X       = 60;
const SPREAD_Y       = 40;
const SPREAD_Z       = 30;
const DRIFT_SPEED    = 0.012;

interface ParticleState {
  x: number;
  y: number;
  z: number;
  vy: number;
  vx: number;
  phase: number;
  opacity: number;
}

function createParticle(): ParticleState {
  return {
    x      : (Math.random() - 0.5) * SPREAD_X,
    y      : (Math.random() - 0.5) * SPREAD_Y,
    z      : (Math.random() - 0.5) * SPREAD_Z,
    vy     : DRIFT_SPEED * (0.4 + Math.random() * 0.6),
    vx     : (Math.random() - 0.5) * 0.003,
    phase  : Math.random() * Math.PI * 2,
    opacity: 0.35 + Math.random() * 0.3,
  };
}

export default function ParticleField() {
  const pointsRef = useRef<THREE.Points>(null!);

  // Generate circular glow sprite texture procedurally to ensure perfect round dots
  const particleTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;
    
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.75)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(canvas);
  }, []);

  const { positions, colors, opacities, states } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors    = new Float32Array(PARTICLE_COUNT * 3);
    const opacities = new Float32Array(PARTICLE_COUNT);
    const states: ParticleState[] = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = createParticle();
      states.push(p);

      positions[i * 3]     = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;

      // Color scheme: Vibrant Neon Blue, Hot Pink, and Pure White RGB dots
      const rand = Math.random();
      if (rand < 0.4) {
        // Neon Blue
        colors[i * 3]     = 0.0;
        colors[i * 3 + 1] = 0.65;
        colors[i * 3 + 2] = 1.0;
      } else if (rand < 0.75) {
        // Hot Pink / Magenta
        colors[i * 3]     = 1.0;
        colors[i * 3 + 1] = 0.1;
        colors[i * 3 + 2] = 0.65;
      } else {
        // Bright White
        colors[i * 3]     = 1.0;
        colors[i * 3 + 1] = 1.0;
        colors[i * 3 + 2] = 1.0;
      }

      opacities[i] = p.opacity;
    }
    return { positions, colors, opacities, states };
  }, []);

  const posAttrRef = useRef<THREE.BufferAttribute>(null!);
  const opAttrRef  = useRef<THREE.BufferAttribute>(null!);

  useFrame(({ clock }) => {
    if (!posAttrRef.current || !opAttrRef.current) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = states[i];

      p.y += p.vy;
      p.x += p.vx + Math.sin(t * 0.4 + p.phase) * 0.0015;

      if (p.y > SPREAD_Y / 2) {
        p.y = -SPREAD_Y / 2;
        p.x = (Math.random() - 0.5) * SPREAD_X;
        p.z = (Math.random() - 0.5) * SPREAD_Z;
      }

      const osc = 0.18 * Math.sin(t * 1.0 + p.phase);
      const finalOp = Math.max(0.1, Math.min(0.75, p.opacity + osc));

      posAttrRef.current.setXYZ(i, p.x, p.y, p.z);
      opAttrRef.current.setX(i, finalOp);
    }

    posAttrRef.current.needsUpdate = true;
    opAttrRef.current.needsUpdate  = true;
  });

  return (
    <points ref={pointsRef} renderOrder={1}>
      <bufferGeometry>
        <bufferAttribute
          ref={posAttrRef}
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
        <bufferAttribute
          ref={opAttrRef}
          attach="attributes-opacity"
          args={[opacities, 1]}
        />
      </bufferGeometry>
      <pointsMaterial
        map={particleTexture}
        vertexColors
        size={0.42}
        sizeAttenuation
        transparent
        opacity={0.65}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
