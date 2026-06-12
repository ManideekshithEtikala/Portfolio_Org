import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useFBX } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

export default function WorkstationScene() {
  const fansRef = useRef<THREE.Object3D[]>([]);
  const ledsRef = useRef<THREE.Mesh[]>([]);
  const scrollProgress = useStore((s) => s.scrollProgress);

  // 1. Load the gaming PC workstation model
  const fbx = useFBX('/gaming_desktop_pc.fbx');

  // 2. Create canvas for scrolling code text (matrix code effect)
  const { codeTexture, codeCanvas, codeCtx } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    
    ctx.fillStyle = '#05070f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return { codeTexture: texture, codeCanvas: canvas, codeCtx: ctx };
  }, []);

  const codeLines = useMemo(() => [
    'import { useState } from "react";',
    'const model = loadLLM("llama-3-8b");',
    'function generateAgent(prompt) {',
    '  const response = model.generate(prompt);',
    '  return new Agent(response);',
    '}',
    '// Calibrating neuro-matrix...',
    'const RAG = new VectorDB({ host: "ruflow" });',
    'await RAG.connect();',
    'const nodes = RAG.search("3D shaders");',
    'agent.updateMemory(nodes);',
    'console.log("System operational.");',
    '// Initializing 3D rendering engine...',
    'const canvas = document.getElementById("canvas");',
    'const gl = canvas.getContext("webgl");',
    'gl.clearColor(0, 0, 0.03, 1);',
    'gl.clear(gl.COLOR_BUFFER_BIT);',
    '// Swarm coordination active.',
    'const agents = spawnSwarm(8);',
    'agents.map(a => a.assignTask());',
    'await Promise.all(agents.map(a => a.wait()));'
  ], []);

  let textScrollY = 0;

  // Swap material for the screen mesh in the model
  const screenMat = useMemo(() => new THREE.MeshBasicMaterial({ map: codeTexture }), [codeTexture]);

  const targetWidth = 3.6;

  // Compute base offsets (scale, height, and centering offsets)
  const baseOffsets = useMemo(() => {
    const clone = fbx.clone();
    clone.rotation.y = -Math.PI / 2; // Orient model so screens face positive Z

    // Compute bounding box
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);

    // Target width = 3.6 units
    const scaleFactor = targetWidth / size.x;
    
    // Scale clone temporarily to compute correct heights
    clone.scale.setScalar(scaleFactor);
    
    // Find the screen mesh
    let screenMesh: THREE.Object3D | null = null;
    clone.traverse((child) => {
      if (child.name === 'MY_SCREEN') {
        screenMesh = child;
      }
    });

    const scaledBox = new THREE.Box3().setFromObject(clone);
    const newMinY = scaledBox.min.y;
    
    // Base Y offset to rest legs on floor at y = 0 (Fix 1)
    const posY = 0.0 - newMinY;

    // Centering offsets
    const center = new THREE.Vector3();
    scaledBox.getCenter(center);
    
    let baseX = -center.x;
    let baseZ = -center.z;

    // Align screen mesh to local (0, 0) of parent group (Fix 2 & 3)
    if (screenMesh) {
      const screenPos = (screenMesh as THREE.Object3D).position.clone().multiplyScalar(scaleFactor);
      screenPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2);
      baseX = -screenPos.x;
      baseZ = -screenPos.z;
    }
    
    return {
      scaleFactor,
      baseX,
      posY,
      baseZ
    };
  }, [fbx]);

  // Helper function to draw token-based code highlight lines on screen canvas (hacker green/white matrix theme)
  const drawSyntaxLine = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number) => {
    if (text.trim().startsWith('//')) {
      ctx.fillStyle = '#166534'; // deep dark forest green for comments
      ctx.fillText(text, x, y);
      return;
    }

    const tokens = text.split(/(\s+)/);
    let currentX = x;

    tokens.forEach((token) => {
      let color = '#2bcc16'; // Default: terminal hacker green

      if (/^(const|let|var|function|return|import|from|await|async|new|class)$/.test(token)) {
        color = '#ffffff'; // White for keywords
      } else if (token.startsWith('"') || token.startsWith("'")) {
        color = '#86efac'; // Light mint green for strings
      } else if (/^\d+$/.test(token)) {
        color = '#4ade80'; // Bright green for numbers
      } else if (/^[a-zA-Z_$][a-zA-Z0-9_$]*\(/.test(token) || /^[A-Z]/.test(token)) {
        color = '#ffffff'; // White for function/Class calls
      } else if (token.startsWith('//')) {
        color = '#166534'; // Deep dark forest green for comments
      }

      ctx.fillStyle = color;
      ctx.fillText(token, currentX, y);
      currentX += ctx.measureText(token).width;
    });
  };

  // Initialize scene object with materials and fans
  const sceneObject = useMemo(() => {
    const clone = fbx.clone();
    clone.rotation.y = -Math.PI / 2;
    clone.scale.setScalar(baseOffsets.scaleFactor);
    clone.position.set(baseOffsets.baseX, baseOffsets.posY, baseOffsets.baseZ);

    const fansList: THREE.Object3D[] = [];
    ledsRef.current = []; // Reset on material build

    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        const childName = child.name.toLowerCase();
        const matName = child.material && child.material.name ? child.material.name.toLowerCase() : '';

        const isRGB = childName.includes('led') || 
                      childName.includes('glow') || 
                      childName.includes('light') || 
                      childName.includes('strip') || 
                      childName.includes('logo') || 
                      matName.includes('led') || 
                      matName.includes('glow') || 
                      matName.includes('light') || 
                      matName.includes('strip');

        // Emissive RGB lights (LED strips, keyboard keys, mouse logo/wheel, fans, glow logo)
        if (isRGB) {
          const ledMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#ffffff'), // White core for realistic neon tubes
            emissive: new THREE.Color('#2bcc16'),
            emissiveIntensity: 8.5, // High intensity neon glow
            roughness: 0.1,
            metalness: 0.1
          });
          child.material = ledMat;
          ledsRef.current.push(child);
        }
        // Monitor screen with live scrolling canvas texture + emission (brightened screen)
        else if (childName.includes('screen') || childName.includes('monitor') || matName.includes('screen') || matName.includes('monitor')) {
          child.material = new THREE.MeshStandardMaterial({
            map: codeTexture,
            emissiveMap: codeTexture,
            emissive: new THREE.Color('#ffffff'),
            emissiveIntensity: 3.8, // Increased screen brightness!
            roughness: 0.2,
            metalness: 0.8
          });
        }
        // Glass panels (PC case side window)
        else if (childName.includes('glass') || childName.includes('window') || matName.includes('glass') || matName.includes('window')) {
          child.material = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#080d1a'),
            roughness: 0.1,
            metalness: 0.9,
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide
          });
        }
        // Metal parts (PC case structure, legs, stand) - Increase roughness to reduce shine
        else if (childName.includes('metal') || childName.includes('chassis') || childName.includes('frame') || childName.includes('steel') || childName.includes('aluminum') || matName.includes('metal') || matName.includes('chassis') || matName.includes('frame')) {
          child.material = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#111827'),
            roughness: 0.65, // Matte surface
            metalness: 0.35  // Lower reflection
          });
        }
        // Plastic components (Keyboard shell, mouse case, brackets)
        else if (childName.includes('plastic') || childName.includes('keyboard') || childName.includes('mouse') || matName.includes('plastic') || matName.includes('keyboard') || matName.includes('mouse')) {
          child.material = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#030712'),
            roughness: 0.6,
            metalness: 0.1
          });
        }
        // General upgrade - Increase roughness & decrease metalness for soft highlights
        else {
          if (child.material) {
            const oldMat = child.material as THREE.MeshStandardMaterial;
            child.material = new THREE.MeshStandardMaterial({
              color: oldMat.color || new THREE.Color('#080c16'),
              map: oldMat.map || null,
              roughness: 0.7, // Reduce shine
              metalness: 0.2  // Reduce metallic spots
            });
          }
        }
      }

      if (child.name.toLowerCase().includes('fan')) {
        fansList.push(child);
      }
    });

    fansRef.current = fansList;
    return clone;
  }, [fbx, baseOffsets, codeTexture]);

  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // 1. Case fans remain static to prevent off-center pivot orbit glitching

    // 2. Pulse RGB LED emissive color dynamically between deep forest green and bright hacker green
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    const ledColor = new THREE.Color();
    ledColor.lerpColors(new THREE.Color('#14532d'), new THREE.Color('#2bcc16'), pulse);

    ledsRef.current.forEach((led) => {
      if (led.material && 'emissive' in led.material) {
        (led.material as THREE.MeshStandardMaterial).emissive.copy(ledColor);
      }
    });

    // 3. Interpolate desk position and rotation for cinematic transition (continuous scroll parallax)
    let deskX = 2.5;
    let deskZ = 0;
    let deskRotY = 0;

    if (scrollProgress <= 0.1) {
      // Hero: centered slightly to the right, angled towards the viewer
      deskX = 1.9;
      deskZ = -0.4;
      deskRotY = -Math.PI / 8;
    } else if (scrollProgress <= 0.3) {
      // Intro: transition smoothly to standard workstation framing
      const t = (scrollProgress - 0.1) / 0.2;
      deskX = THREE.MathUtils.lerp(1.9, 2.5, t);
      deskZ = THREE.MathUtils.lerp(-0.4, 0, t);
      deskRotY = THREE.MathUtils.lerp(-Math.PI / 8, 0, t);
    } else if (scrollProgress <= 0.5) {
      // Experience: zoom closer and rotate left to focus on details
      const t = (scrollProgress - 0.3) / 0.2;
      deskX = THREE.MathUtils.lerp(2.5, 1.7, t);
      deskZ = THREE.MathUtils.lerp(0, 0.4, t);
      deskRotY = THREE.MathUtils.lerp(0, Math.PI / 10, t);
    } else if (scrollProgress <= 0.7) {
      // Projects: dolly back and rotate away to show floating space
      const t = (scrollProgress - 0.5) / 0.2;
      deskX = THREE.MathUtils.lerp(1.7, 2.7, t);
      deskZ = THREE.MathUtils.lerp(0.4, -1.0, t);
      deskRotY = THREE.MathUtils.lerp(Math.PI / 10, -Math.PI / 6, t);
    } else if (scrollProgress <= 0.8) {
      // Farewell: angled from left
      const t = (scrollProgress - 0.7) / 0.1;
      deskX = THREE.MathUtils.lerp(2.7, 1.3, t);
      deskZ = THREE.MathUtils.lerp(-1.0, 0.2, t);
      deskRotY = THREE.MathUtils.lerp(-Math.PI / 6, Math.PI / 12, t);
    } else if (scrollProgress <= 0.9) {
      // Resume: standard framing for reading
      const t = (scrollProgress - 0.8) / 0.1;
      deskX = THREE.MathUtils.lerp(1.3, 2.5, t);
      deskZ = THREE.MathUtils.lerp(0.2, 0, t);
      deskRotY = THREE.MathUtils.lerp(Math.PI / 12, 0, t);
    } else {
      // Contact: float away into distance for exit
      const t = (scrollProgress - 0.9) / 0.1;
      deskX = THREE.MathUtils.lerp(2.5, 3.8, t);
      deskZ = THREE.MathUtils.lerp(0, -0.8, t);
      deskRotY = THREE.MathUtils.lerp(0, -Math.PI / 4, t);
    }

    if (groupRef.current) {
      groupRef.current.position.set(deskX, 0, deskZ);
      groupRef.current.scale.setScalar(1.0);
      groupRef.current.visible = true;
      groupRef.current.rotation.y = deskRotY;
    }

    // 4. Scroll code on screen
    textScrollY += 0.45;
    if (textScrollY >= 20) {
      textScrollY = 0;
      const first = codeLines.shift()!;
      codeLines.push(first);
    }

    const ctx = codeCtx;
    const canvas = codeCanvas;
    
    ctx.fillStyle = '#020403'; // deep hacker-black
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw matrix binary code rain in the background
    ctx.font = '8px monospace';
    ctx.fillStyle = 'rgba(16, 185, 129, 0.08)'; // faint terminal green
    for (let col = 90; col < canvas.width; col += 24) {
      const colSpeed = ((col * 7) % 5 + 3) * 6;
      const yPos = (t * colSpeed) % (canvas.height + 40) - 20;
      ctx.fillText(Math.random() > 0.5 ? '1' : '0', col, yPos);
      ctx.fillText(Math.random() > 0.5 ? '0' : '1', col, yPos - 12);
      ctx.fillText(Math.random() > 0.5 ? '1' : '0', col, yPos - 24);
    }
    
    // File tree panel on the left
    ctx.fillStyle = '#030805'; // dark forest green
    ctx.fillRect(0, 0, 80, canvas.height);
    ctx.strokeStyle = '#052e16'; // dark green border
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(80, 0);
    ctx.lineTo(80, canvas.height);
    ctx.stroke();

    // Draw file tree directory layout in green/white hacker theme
    ctx.font = '9px JetBrains Mono, Courier New, monospace';
    ctx.fillStyle = '#166534'; // comment green
    ctx.fillText('▼ src', 8, 18);
    ctx.fillStyle = '#2bcc16'; // hacker green component folder
    ctx.fillText('  components', 10, 32);
    ctx.fillStyle = '#ffffff'; // white active file
    ctx.fillText('  App.tsx', 10, 46);
    ctx.fillStyle = '#166534';
    ctx.fillText('▼ public', 8, 62);
    ctx.fillStyle = '#2bcc16';
    ctx.fillText('  pc_model.fbx', 10, 76);
    
    // Scroll code in the main area (starts at x = 90)
    ctx.font = 'bold 12px JetBrains Mono, Courier New, monospace';
    for (let i = 0; i < 15; i++) {
      const lineIdx = i % codeLines.length;
      const lineText = codeLines[lineIdx];
      const y = i * 18 - textScrollY + 20;

      // Draw code lines with syntax coloring and glow shadow
      ctx.shadowColor = '#2bcc16';
      ctx.shadowBlur = 1;
      drawSyntaxLine(ctx, lineText, 90, y);
    }
    ctx.shadowBlur = 0;

    // Draw dynamic green scanline overlay
    const scanlineY = (t * 120) % canvas.height;
    const scanlineGrad = ctx.createLinearGradient(0, scanlineY - 10, 0, scanlineY + 10);
    scanlineGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
    scanlineGrad.addColorStop(0.5, 'rgba(16, 185, 129, 0.15)'); // scanline beam glow
    scanlineGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = scanlineGrad;
    ctx.fillRect(80, scanlineY - 10, canvas.width - 80, 20);

    // Draw CRT horizontal scanline grid pattern overlay over the entire screen
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    for (let y = 0; y < canvas.height; y += 2) {
      ctx.fillRect(0, y, canvas.width, 1);
    }
    
    codeTexture.needsUpdate = true;
  });

  return (
    <group ref={groupRef}>
      <primitive object={sceneObject} />
    </group>
  );
}

useFBX.preload('/gaming_desktop_pc.fbx');
